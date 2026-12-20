import React, { useEffect, useState } from 'react';
import { sendEmailVerification } from 'firebase/auth';
import {
  Check,
  Heart,
  KeyRound,
  LogOut,
  MapPin,
  Package,
  Plus,
  Settings,
  Shield,
  Trash2,
  Truck,
  User as UserIcon,
} from 'lucide-react';
import { MARKETPLACE_TRANSLATIONS, MOROCCAN_CITIES } from '../data/marketplaceTranslations';
import { formatMad } from '../data/sizingData';
import { auth } from '../firebase';
import {
  cancelOrderByOwner,
  changePasswordServer,
  deleteUserAddress,
  fetchUserAddresses,
  fetchUserNotifications,
  fetchUserOrders,
  forgotPasswordServer,
  lookupOrderTracking,
  resendVerificationServer,
  saveUserAddress,
  syncVerifiedUserProfile,
  updateUserProfile,
} from '../services/marketplaceService';
import {
  AuthenticatedUser,
  MarketplaceProduct,
  OrderRecord,
  OrderStatus,
  PageRoute,
  UserAddress,
  UserProfile,
} from '../types/marketplace';
import { Locale } from '../types/sizing';
import {
  LoopstackEditorialBar,
  LoopstackPillButton,
  LoopstackWordReveal,
} from './LoopstackPrimitives';

interface CustomerDashboardPageProps {
  locale: Locale;
  onChangeLocale: (locale: Locale) => void;
  currentUser: AuthenticatedUser | null;
  products: MarketplaceProduct[];
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  onViewProduct: (product: MarketplaceProduct) => void;
  onNavigate: (route: PageRoute) => void;
  onSignOut: () => Promise<void>;
  onUserUpdated?: (user: AuthenticatedUser) => void;
}

type DashboardTab =
  | 'profile'
  | 'orders'
  | 'tracking'
  | 'wishlist'
  | 'addresses'
  | 'settings'
  | 'security';

const TRACKING_STEPS: OrderStatus[] = [
  'pending_confirmation',
  'crafting',
  'shipped',
  'delivered',
];

const inputClass =
  'mt-1.5 w-full rounded-xl border border-white/18 bg-black px-3.5 py-2.5 font-ls-outfit text-sm text-white placeholder:text-white/35 focus:border-white/55 focus:outline-none';

export const CustomerDashboardPage: React.FC<CustomerDashboardPageProps> = ({
  locale,
  onChangeLocale,
  currentUser,
  products,
  wishlistIds,
  onToggleWishlist,
  onViewProduct,
  onNavigate,
  onSignOut,
  onUserUpdated,
}) => {
  const mt = MARKETPLACE_TRANSLATIONS[locale];
  const [tab, setTab] = useState<DashboardTab>('profile');
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [newsletterOptIn, setNewsletterOptIn] = useState(true);
  const [profileSaved, setProfileSaved] = useState(false);

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [trackingQuery, setTrackingQuery] = useState('');
  const [trackedOrder, setTrackedOrder] = useState<OrderRecord | null>(null);
  const [trackingErr, setTrackingErr] = useState('');

  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrName, setAddrName] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrCity, setAddrCity] = useState('Casablanca');
  const [addrLine, setAddrLine] = useState('');

  const [notifications, setNotifications] = useState<
    Array<{ id: number; type: string; title: string; message: string; isRead: boolean; createdAt: string }>
  >([]);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [securityMsg, setSecurityMsg] = useState('');
  const [securityErr, setSecurityErr] = useState('');

  useEffect(() => {
    if (!currentUser) return;
    let active = true;

    void syncVerifiedUserProfile({
      uid: currentUser.uid,
      email: currentUser.email || '',
      fullName: currentUser.displayName || '',
      locale,
    })
      .then((prof) => {
        if (!active) return;
        setProfile(prof);
        setFullName(prof.fullName);
        setPhone(prof.phone);
        setNewsletterOptIn(prof.newsletterOptIn);
      })
      .catch(() => {});

    void fetchUserOrders(currentUser.uid)
      .then((list) => {
        if (!active) return;
        setOrders(list);
        if (list.length > 0 && !trackedOrder) {
          setTrackedOrder(list[0]);
        }
      })
      .catch(() => {});

    void fetchUserAddresses(currentUser.uid)
      .then((list) => {
        if (active) setAddresses(list);
      })
      .catch(() => {});

    void fetchUserNotifications()
      .then((list) => {
        if (active) setNotifications(list);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [currentUser, locale]);

  if (!currentUser) {
    return (
      <main className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-2xl border border-white/18 bg-black/85 p-8">
          <LoopstackWordReveal
            text={mt.signInTitle}
            as="h1"
            className="font-ls-serif text-3xl font-normal text-white"
          />
          <div className="mt-6 flex justify-center">
            <LoopstackPillButton
              type="button"
              onClick={() => onNavigate('auth')}
              label={mt.navSignIn}
              showNeonDot
            />
          </div>
        </div>
      </main>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const updated = await updateUserProfile(currentUser.uid, {
      fullName,
      phone,
      preferredLocale: locale,
      newsletterOptIn,
    });
    setProfile(updated);
    onUserUpdated?.({
      ...currentUser,
      displayName: updated.fullName,
      phone: updated.phone,
      preferredLocale: updated.preferredLocale,
      newsletterOptIn: updated.newsletterOptIn,
    });
    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 2000);
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = `addr_${Date.now()}`;
    await saveUserAddress(currentUser.uid, {
      id,
      userId: currentUser.uid,
      label: addrLabel,
      recipientName: addrName,
      phone: addrPhone,
      city: addrCity,
      addressLine: addrLine,
      isDefault: addresses.length === 0,
    });
    const next = await fetchUserAddresses(currentUser.uid);
    setAddresses(next);
    setAddrName('');
    setAddrPhone('');
    setAddrLine('');
  };

  const handleCancelOrder = async (orderId: string) => {
    await cancelOrderByOwner(orderId);
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: 'cancelled' } : o))
    );
  };

  const handleTrackLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setTrackingErr('');
    const q = trackingQuery.trim();
    if (!q) return;
    const localMatch = orders.find(
      (o) => o.orderNumber.toUpperCase() === q.toUpperCase() || o.id.toUpperCase() === q.toUpperCase()
    );
    if (localMatch) {
      setTrackedOrder(localMatch);
      return;
    }
    try {
      const remoteOrder = await lookupOrderTracking(q);
      setTrackedOrder(remoteOrder);
    } catch (err) {
      setTrackingErr(err instanceof Error ? err.message : 'Order not found.');
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setSecurityMsg('');
    setSecurityErr('');
    if (newPassword !== confirmNewPassword) {
      setSecurityErr('New password and confirmation do not match.');
      return;
    }
    try {
      await changePasswordServer({
        currentPassword,
        newPassword,
        passwordConfirmation: confirmNewPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setSecurityMsg('Password updated successfully.');
    } catch (err) {
      setSecurityErr(
        err instanceof Error
          ? err.message
          : 'Unable to update password. You can also request a password reset link below.'
      );
    }
  };

  const wishlistProducts = products.filter((p) => wishlistIds.includes(p.id));

  const tabs: Array<{ id: DashboardTab; label: string; icon: React.ReactNode }> = [
    { id: 'profile', label: mt.tabProfile, icon: <UserIcon className="h-4 w-4" /> },
    { id: 'orders', label: mt.tabOrders, icon: <Package className="h-4 w-4" /> },
    { id: 'tracking', label: mt.tabTracking, icon: <Truck className="h-4 w-4" /> },
    { id: 'wishlist', label: mt.tabWishlist, icon: <Heart className="h-4 w-4" /> },
    { id: 'addresses', label: mt.tabAddresses, icon: <MapPin className="h-4 w-4" /> },
    { id: 'settings', label: mt.tabSettings, icon: <Settings className="h-4 w-4" /> },
    { id: 'security', label: mt.tabSecurity, icon: <Shield className="h-4 w-4" /> },
  ];

  const activeTabLabel = tabs.find((t) => t.id === tab)?.label || mt.tabProfile;

  return (
    <main className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
      <LoopstackEditorialBar
        leftLabel={currentUser.email || 'TAZRZIT Collector'}
        rightLabel={activeTabLabel}
      />

      <div className="flex flex-wrap items-center justify-between gap-4 pb-6">
        <div>
          <LoopstackWordReveal
            text={mt.dashboardTitle}
            as="h1"
            className="font-ls-serif text-3xl font-normal tracking-tight text-white sm:text-5xl"
          />
          <p className="font-data mt-2 inline-flex items-center gap-2 text-xs text-white/65">
            <span className="h-2 w-2 rounded-full bg-[#39FF14]" />
            <span>{currentUser.email}</span>
          </p>
        </div>
        <LoopstackPillButton
          type="button"
          compact
          onClick={async () => {
            await onSignOut();
            onNavigate('shop');
          }}
          icon={<LogOut className="h-3.5 w-3.5" />}
          label={mt.signOutBtn}
        />
      </div>

      {!currentUser.emailVerified && (
        <div className="mt-2 rounded-2xl border border-[#39FF14]/45 bg-black/85 p-5">
          <p className="font-ls-outfit text-sm font-semibold text-[#39FF14]">
            {mt.verifyEmailBannerTitle}
          </p>
          <p className="mt-1 font-ls-outfit text-xs text-white/75">{mt.verifyEmailBannerBody}</p>
          <div className="mt-4">
            <LoopstackPillButton
              type="button"
              compact
              onClick={() => onNavigate('auth')}
              label={mt.refreshVerificationBtn}
              showNeonDot
            />
          </div>
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Sidebar Nav */}
        <aside className="space-y-2.5 lg:col-span-3">
          {tabs.map((item) => {
            const isActive = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`${
                  isActive ? 'loopstack-pill-btn-inverted font-semibold' : 'loopstack-pill-btn'
                } flex w-full items-center justify-between gap-3 px-5 py-3 text-start font-ls-outfit text-xs`}
              >
                <span className="inline-flex items-center gap-3">
                  <span
                    className={`apple-glass-icon inline-flex h-7 w-7 shrink-0 items-center justify-center ${
                      isActive ? 'bg-black/80 text-white' : ''
                    }`}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </span>
                {isActive && <span className="h-2 w-2 rounded-full bg-[#39FF14]" />}
              </button>
            );
          })}
        </aside>

        {/* Active Panel */}
        <section className="rounded-2xl border border-white/18 bg-black/80 p-6 sm:p-8 lg:col-span-9">
          {tab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="max-w-lg space-y-5">
              <h2 className="font-ls-serif text-2xl font-normal text-white">{mt.tabProfile}</h2>
              <div>
                <label className="block font-ls-outfit text-xs text-white/65">{mt.fullNameLabel}</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block font-ls-outfit text-xs text-white/65">{mt.phoneLabel}</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block font-ls-outfit text-xs text-white/65">Role</label>
                <p className="font-data mt-1.5 inline-flex items-center gap-2 text-xs text-[#39FF14]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#39FF14]" />
                  <span>{profile?.role || 'customer'}</span>
                </p>
              </div>
              <LoopstackPillButton
                type="submit"
                compact
                icon={<Check className="h-3.5 w-3.5" />}
                label={profileSaved ? 'Saved' : mt.saveProfileBtn}
                showNeonDot
              />
            </form>
          )}

          {tab === 'orders' && (
            <div className="space-y-4">
              <h2 className="font-ls-serif text-2xl font-normal text-white">{mt.tabOrders}</h2>
              {orders.length === 0 ? (
                <p className="font-ls-outfit text-xs text-white/55">No orders placed yet.</p>
              ) : (
                orders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-xl border border-white/15 bg-black p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-data text-sm font-semibold text-white">
                          {order.orderNumber}
                        </span>
                        <span className="ms-3 font-ls-outfit text-xs text-white/60">
                          {order.city} · {mt.paymentMethods[order.paymentMethod].label}
                        </span>
                      </div>
                      <span
                        className={`rounded-full border px-3 py-1 font-ls-outfit text-[11px] font-medium ${
                          order.status === 'cancelled' || order.status === 'refunded'
                            ? 'border-[#E07A7A]/50 text-[#F5C6C6]'
                            : 'border-[#39FF14]/45 text-[#39FF14]'
                        }`}
                      >
                        {mt.orderStatuses[order.status]}
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-white/12 pt-3 text-xs">
                      <span className="font-data font-semibold text-white">
                        {formatMad(order.totalMad, locale)}
                      </span>
                      <div className="flex gap-2">
                        <LoopstackPillButton
                          type="button"
                          compact
                          onClick={() => {
                            setTrackedOrder(order);
                            setTab('tracking');
                          }}
                          label={mt.tabTracking}
                        />
                        {order.status === 'pending_confirmation' && (
                          <button
                            type="button"
                            onClick={() => handleCancelOrder(order.id)}
                            className="cursor-pointer rounded-full border border-[#E07A7A]/55 bg-black px-4 py-2 font-ls-outfit text-xs text-[#F5C6C6] transition-colors hover:border-[#E07A7A]"
                          >
                            {mt.cancelOrderBtn}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'tracking' && (
            <div className="space-y-6">
              <h2 className="font-ls-serif text-2xl font-normal text-white">{mt.tabTracking}</h2>

              <form onSubmit={handleTrackLookup} className="flex flex-wrap gap-3">
                <input
                  type="text"
                  value={trackingQuery}
                  onChange={(e) => setTrackingQuery(e.target.value)}
                  placeholder={mt.trackingLookupPlaceholder}
                  className="font-data min-w-[220px] flex-1 rounded-xl border border-white/18 bg-black px-3.5 py-2.5 text-xs text-white placeholder:text-white/35 focus:border-white/55 focus:outline-none"
                />
                <LoopstackPillButton
                  type="submit"
                  compact
                  label={mt.trackingLookupBtn}
                  showNeonDot
                />
              </form>
              {trackingErr && <p className="font-ls-outfit text-xs text-[#F5C6C6]">{trackingErr}</p>}

              {trackedOrder ? (
                <div className="rounded-xl border border-white/15 bg-black p-5">
                  <div className="flex flex-wrap justify-between gap-2">
                    <p className="font-data text-sm font-semibold text-[#39FF14]">
                      {trackedOrder.orderNumber}
                    </p>
                    <p className="font-data text-xs text-white/65">
                      {trackedOrder.carrierName}
                      {trackedOrder.trackingCode ? ` · ${trackedOrder.trackingCode}` : ''}
                    </p>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {TRACKING_STEPS.map((step, idx) => {
                      const activeIdx = TRACKING_STEPS.indexOf(trackedOrder.status);
                      const completed = activeIdx >= idx;
                      return (
                        <div
                          key={step}
                          className={`rounded-xl border p-3 text-center font-ls-outfit text-xs ${
                            completed
                              ? 'border-[#39FF14]/60 bg-[#39FF14]/10 font-semibold text-[#39FF14]'
                              : 'border-white/12 bg-black text-white/45'
                          }`}
                        >
                          {mt.orderStatuses[step]}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <p className="font-ls-outfit text-xs text-white/55">
                  Select an order or enter your order number above.
                </p>
              )}
            </div>
          )}

          {tab === 'wishlist' && (
            <div>
              <h2 className="font-ls-serif text-2xl font-normal text-white">{mt.tabWishlist}</h2>
              {wishlistProducts.length === 0 ? (
                <p className="mt-4 font-ls-outfit text-xs text-white/55">No saved pieces yet.</p>
              ) : (
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {wishlistProducts.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-white/15 bg-black p-3"
                    >
                      <button
                        type="button"
                        onClick={() => onViewProduct(p)}
                        className="flex cursor-pointer items-center gap-3 text-start"
                      >
                        <img
                          src={p.images[0]}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="h-14 w-14 rounded-lg border border-white/15 object-cover"
                        />
                        <div>
                          <p className="font-ls-serif text-sm text-white">{p.title[locale]}</p>
                          <p className="font-data text-xs text-[#39FF14]">
                            {formatMad(p.salePriceMad || p.priceMad, locale)}
                          </p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleWishlist(p.id)}
                        className="apple-glass-icon flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center text-white/75 hover:text-[#FF8A8A]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'addresses' && (
            <div className="space-y-6">
              <h2 className="font-ls-serif text-2xl font-normal text-white">{mt.tabAddresses}</h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="rounded-xl border border-white/15 bg-black p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 font-ls-outfit text-xs font-semibold text-[#39FF14]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#39FF14]" />
                        {addr.label}
                      </span>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteUserAddress(currentUser.uid, addr.id);
                          setAddresses((prev) => prev.filter((a) => a.id !== addr.id));
                        }}
                        className="apple-glass-icon flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center text-white/75 hover:text-[#FF8A8A]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="mt-2 font-ls-outfit text-xs font-medium text-white">
                      {addr.recipientName}
                    </p>
                    <p className="font-ls-outfit text-xs text-white/65">
                      {addr.addressLine}, {addr.city}
                    </p>
                    <p className="font-data mt-1 text-[11px] text-white/50">{addr.phone}</p>
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddAddress} className="space-y-3 border-t border-white/15 pt-5">
                <p className="font-ls-outfit text-xs font-semibold uppercase tracking-wider text-white/80">
                  {mt.addAddressBtn}
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    placeholder="Label (e.g. Home, Atelier)"
                    value={addrLabel}
                    onChange={(e) => setAddrLabel(e.target.value)}
                    className="rounded-xl border border-white/18 bg-black px-3.5 py-2.5 font-ls-outfit text-xs text-white placeholder:text-white/35 focus:border-white/55 focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    placeholder={mt.fullNameLabel}
                    value={addrName}
                    onChange={(e) => setAddrName(e.target.value)}
                    className="rounded-xl border border-white/18 bg-black px-3.5 py-2.5 font-ls-outfit text-xs text-white placeholder:text-white/35 focus:border-white/55 focus:outline-none"
                  />
                  <input
                    type="tel"
                    required
                    placeholder={mt.phoneLabel}
                    value={addrPhone}
                    onChange={(e) => setAddrPhone(e.target.value)}
                    className="rounded-xl border border-white/18 bg-black px-3.5 py-2.5 font-ls-outfit text-xs text-white placeholder:text-white/35 focus:border-white/55 focus:outline-none"
                  />
                  <select
                    value={addrCity}
                    onChange={(e) => setAddrCity(e.target.value)}
                    className="rounded-xl border border-white/18 bg-black px-3.5 py-2.5 font-ls-outfit text-xs text-white focus:border-white/55 focus:outline-none"
                  >
                    {MOROCCAN_CITIES.map((c) => (
                      <option key={c} value={c} className="bg-black text-white">
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  type="text"
                  required
                  placeholder={mt.addressLineLabel}
                  value={addrLine}
                  onChange={(e) => setAddrLine(e.target.value)}
                  className="w-full rounded-xl border border-white/18 bg-black px-3.5 py-2.5 font-ls-outfit text-xs text-white placeholder:text-white/35 focus:border-white/55 focus:outline-none"
                />
                <LoopstackPillButton
                  type="submit"
                  compact
                  icon={<Plus className="h-3.5 w-3.5" />}
                  label={mt.addAddressBtn}
                  showNeonDot
                />
              </form>
            </div>
          )}

          {tab === 'settings' && (
            <div className="max-w-md space-y-6">
              <h2 className="font-ls-serif text-2xl font-normal text-white">{mt.tabSettings}</h2>
              <div>
                <p className="font-ls-outfit text-xs font-medium text-white/70">
                  Preferred Language & RTL
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {(['en', 'fr', 'ar', 'zgh'] as Locale[]).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => onChangeLocale(code)}
                      className={`${
                        locale === code
                          ? 'loopstack-pill-btn-inverted font-semibold'
                          : 'loopstack-pill-btn'
                      } px-5 py-2 font-ls-outfit text-xs uppercase`}
                    >
                      {code === 'ar' ? 'العربية' : code === 'zgh' ? 'ⵜⴰⵎⴰⵣⵉⵖⵜ' : code}
                    </button>
                  ))}
                </div>
              </div>
              <label className="flex cursor-pointer items-center gap-2.5 font-ls-outfit text-xs text-white/75">
                <input
                  type="checkbox"
                  checked={newsletterOptIn}
                  onChange={(e) => setNewsletterOptIn(e.target.checked)}
                  className="accent-[#39FF14]"
                />
                <span>Receive private TAZRZIT collection releases</span>
              </label>
              {notifications.length > 0 && (
                <div className="space-y-2.5 border-t border-white/15 pt-5">
                  <p className="font-ls-outfit text-xs font-semibold uppercase tracking-wider text-[#39FF14]">
                    Atelier Notifications
                  </p>
                  {notifications.slice(0, 5).map((n) => (
                    <div
                      key={n.id}
                      className="rounded-xl border border-white/15 bg-black p-3.5 font-ls-outfit text-xs"
                    >
                      <p className="font-semibold text-white">{n.title}</p>
                      <p className="mt-0.5 text-white/60">{n.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'security' && (
            <div className="max-w-md space-y-6">
              <h2 className="font-ls-serif text-2xl font-normal text-white">{mt.tabSecurity}</h2>
              <div className="rounded-xl border border-white/15 bg-black p-4 font-ls-outfit text-xs">
                <p className="text-white/75">
                  Email Verification:{' '}
                  <span
                    className={`font-semibold ${
                      currentUser.emailVerified ? 'text-[#39FF14]' : 'text-white'
                    }`}
                  >
                    {currentUser.emailVerified ? 'Verified' : 'Pending Verification'}
                  </span>
                </p>
                {!currentUser.emailVerified && (
                  <button
                    type="button"
                    onClick={async () => {
                      if (auth.currentUser) {
                        await sendEmailVerification(auth.currentUser);
                      }
                      const msg = await resendVerificationServer();
                      setSecurityMsg(msg);
                    }}
                    className="mt-2 cursor-pointer text-[#39FF14] underline"
                  >
                    {mt.resendVerificationBtn}
                  </button>
                )}
              </div>

              <form onSubmit={handlePasswordChange} className="space-y-3">
                <label className="block font-ls-outfit text-xs text-white/70">Update Password</label>
                <input
                  type="password"
                  placeholder="Current password (if set)"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full rounded-xl border border-white/18 bg-black px-3.5 py-2.5 font-ls-outfit text-xs text-white placeholder:text-white/35 focus:border-white/55 focus:outline-none"
                />
                <input
                  type="password"
                  required
                  minLength={8}
                  placeholder="New password (min 8 chars)"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-xl border border-white/18 bg-black px-3.5 py-2.5 font-ls-outfit text-xs text-white placeholder:text-white/35 focus:border-white/55 focus:outline-none"
                />
                <input
                  type="password"
                  required
                  minLength={8}
                  placeholder={mt.confirmPasswordLabel}
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  className="w-full rounded-xl border border-white/18 bg-black px-3.5 py-2.5 font-ls-outfit text-xs text-white placeholder:text-white/35 focus:border-white/55 focus:outline-none"
                />
                {securityMsg && <p className="font-ls-outfit text-xs text-[#39FF14]">{securityMsg}</p>}
                {securityErr && <p className="font-ls-outfit text-xs text-[#F5C6C6]">{securityErr}</p>}
                <div className="flex flex-wrap gap-3 pt-1">
                  <LoopstackPillButton
                    type="submit"
                    compact
                    icon={<KeyRound className="h-3.5 w-3.5" />}
                    label="Update Password"
                    showNeonDot
                  />
                  <LoopstackPillButton
                    type="button"
                    compact
                    onClick={async () => {
                      if (!currentUser.email) return;
                      const msg = await forgotPasswordServer(currentUser.email);
                      setSecurityMsg(msg || mt.resetEmailSent);
                    }}
                    label="Send Reset Link"
                  />
                </div>
              </form>
            </div>
          )}
        </section>
      </div>
    </main>
  );
};
