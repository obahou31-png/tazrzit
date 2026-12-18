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
        <div className="border border-[#2D3138] bg-[#131518] p-8">
          <h1 className="font-display text-2xl font-semibold text-[#F5F0E8]">{mt.signInTitle}</h1>
          <button
            type="button"
            onClick={() => onNavigate('auth')}
            className="mt-6 cursor-pointer border border-[#C9A661] bg-[#C9A661] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[#0B0C0E]"
          >
            {mt.navSignIn}
          </button>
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

  return (
    <main className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2D3138] pb-5">
        <div>
          <p className="font-data text-xs text-[#DFC080]">{currentUser.email}</p>
          <h1 className="font-display mt-1 text-3xl font-semibold text-[#F5F0E8] sm:text-4xl">
            {mt.dashboardTitle}
          </h1>
        </div>
        <button
          type="button"
          onClick={async () => {
            await onSignOut();
            onNavigate('shop');
          }}
          className="inline-flex cursor-pointer items-center gap-2 border border-[#2D3138] bg-[#131518] px-4 py-2 text-xs font-medium text-[#F5F0E8] hover:border-[#C9A661]"
        >
          <LogOut className="h-3.5 w-3.5 text-[#C9A661]" />
          <span>{mt.signOutBtn}</span>
        </button>
      </div>

      {!currentUser.emailVerified && (
        <div className="mt-6 border border-[#C9A661] bg-[#171615] p-5">
          <p className="text-sm font-semibold text-[#DFC080]">{mt.verifyEmailBannerTitle}</p>
          <p className="mt-1 text-xs text-[#D9C8AD]">{mt.verifyEmailBannerBody}</p>
          <button
            type="button"
            onClick={() => onNavigate('auth')}
            className="mt-3 cursor-pointer border border-[#C9A661] bg-[#C9A661] px-4 py-2 text-xs font-semibold text-[#0B0C0E]"
          >
            {mt.refreshVerificationBtn}
          </button>
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Sidebar Nav */}
        <aside className="lg:col-span-3 space-y-1">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex w-full cursor-pointer items-center gap-3 border px-4 py-3 text-start text-xs font-medium transition-colors ${
                tab === item.id
                  ? 'border-[#C9A661] bg-[#C9A661] text-[#0B0C0E] font-semibold'
                  : 'border-[#2D3138] bg-[#131518] text-[#C2C8D0] hover:border-[#C9A661]/60'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </aside>

        {/* Active Panel */}
        <section className="border border-[#2D3138] bg-[#131518] p-6 sm:p-8 lg:col-span-9">
          {tab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="max-w-lg space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#F5F0E8]">{mt.tabProfile}</h2>
              <div>
                <label className="block text-xs text-[#C2C8D0]">{mt.fullNameLabel}</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1 w-full border border-[#2D3138] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-[#F5F0E8]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#C2C8D0]">{mt.phoneLabel}</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 w-full border border-[#2D3138] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-[#F5F0E8]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#C2C8D0]">Role</label>
                <p className="font-data mt-1 text-xs text-[#DFC080]">
                  {profile?.role || 'customer'}
                </p>
              </div>
              <button
                type="submit"
                className="inline-flex cursor-pointer items-center gap-2 border border-[#C9A661] bg-[#C9A661] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#0B0C0E]"
              >
                <Check className="h-3.5 w-3.5" />
                <span>{profileSaved ? 'Saved' : mt.saveProfileBtn}</span>
              </button>
            </form>
          )}

          {tab === 'orders' && (
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#F5F0E8]">{mt.tabOrders}</h2>
              {orders.length === 0 ? (
                <p className="text-xs text-[#A7ADB7]">No orders placed yet.</p>
              ) : (
                orders.map((order) => (
                  <div key={order.id} className="border border-[#2D3138] bg-[#0B0C0E] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-data text-sm font-semibold text-[#DFC080]">
                          {order.orderNumber}
                        </span>
                        <span className="ms-3 text-xs text-[#A7ADB7]">
                          {order.city} · {mt.paymentMethods[order.paymentMethod].label}
                        </span>
                      </div>
                      <span className="border border-[#C9A661]/50 bg-[#131518] px-2.5 py-1 text-[11px] font-semibold text-[#DFC080]">
                        {mt.orderStatuses[order.status]}
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#2D3138] pt-3 text-xs">
                      <span className="font-data font-semibold text-[#F5F0E8]">
                        {formatMad(order.totalMad, locale)}
                      </span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setTrackedOrder(order);
                            setTab('tracking');
                          }}
                          className="cursor-pointer border border-[#2D3138] bg-[#131518] px-3 py-1.5 text-xs text-[#DFC080]"
                        >
                          {mt.tabTracking}
                        </button>
                        {order.status === 'pending_confirmation' && (
                          <button
                            type="button"
                            onClick={() => handleCancelOrder(order.id)}
                            className="cursor-pointer border border-[#E07A7A]/50 px-3 py-1.5 text-xs text-[#E07A7A]"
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
              <h2 className="font-display text-2xl font-semibold text-[#F5F0E8]">{mt.tabTracking}</h2>

              <form onSubmit={handleTrackLookup} className="flex gap-2">
                <input
                  type="text"
                  value={trackingQuery}
                  onChange={(e) => setTrackingQuery(e.target.value)}
                  placeholder={mt.trackingLookupPlaceholder}
                  className="font-data flex-1 border border-[#2D3138] bg-[#0B0C0E] px-3.5 py-2.5 text-xs text-[#F5F0E8]"
                />
                <button
                  type="submit"
                  className="cursor-pointer border border-[#C9A661] bg-[#C9A661] px-4 py-2.5 text-xs font-semibold text-[#0B0C0E]"
                >
                  {mt.trackingLookupBtn}
                </button>
              </form>
              {trackingErr && <p className="text-xs text-[#E07A7A]">{trackingErr}</p>}

              {trackedOrder ? (
                <div className="border border-[#2D3138] bg-[#0B0C0E] p-5">
                  <div className="flex flex-wrap justify-between gap-2">
                    <p className="font-data text-sm font-semibold text-[#DFC080]">
                      {trackedOrder.orderNumber}
                    </p>
                    <p className="font-data text-xs text-[#C2C8D0]">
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
                          className={`border p-3 text-center text-xs ${
                            completed
                              ? 'border-[#C9A661] bg-[#C9A661]/15 text-[#DFC080] font-semibold'
                              : 'border-[#2D3138] bg-[#131518] text-[#8E95A0]'
                          }`}
                        >
                          {mt.orderStatuses[step]}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[#A7ADB7]">Select an order or enter your order number above.</p>
              )}
            </div>
          )}

          {tab === 'wishlist' && (
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#F5F0E8]">{mt.tabWishlist}</h2>
              {wishlistProducts.length === 0 ? (
                <p className="mt-4 text-xs text-[#A7ADB7]">No saved pieces yet.</p>
              ) : (
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {wishlistProducts.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-3 border border-[#2D3138] bg-[#0B0C0E] p-3"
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
                          className="h-14 w-14 border border-[#2D3138] object-cover"
                        />
                        <div>
                          <p className="text-xs font-semibold text-[#F5F0E8]">{p.title[locale]}</p>
                          <p className="font-data text-xs text-[#DFC080]">
                            {formatMad(p.salePriceMad || p.priceMad, locale)}
                          </p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleWishlist(p.id)}
                        className="cursor-pointer p-2 text-[#8E95A0] hover:text-[#E07A7A]"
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
              <h2 className="font-display text-2xl font-semibold text-[#F5F0E8]">{mt.tabAddresses}</h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {addresses.map((addr) => (
                  <div key={addr.id} className="border border-[#2D3138] bg-[#0B0C0E] p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#DFC080]">{addr.label}</span>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteUserAddress(currentUser.uid, addr.id);
                          setAddresses((prev) => prev.filter((a) => a.id !== addr.id));
                        }}
                        className="cursor-pointer text-[#8E95A0] hover:text-[#E07A7A]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="mt-1 text-xs font-medium text-[#F5F0E8]">{addr.recipientName}</p>
                    <p className="text-xs text-[#C2C8D0]">{addr.addressLine}, {addr.city}</p>
                    <p className="font-data mt-1 text-[11px] text-[#A7ADB7]">{addr.phone}</p>
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddAddress} className="border-t border-[#2D3138] pt-5 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#DFC080]">
                  {mt.addAddressBtn}
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    placeholder="Label (e.g. Home, Atelier)"
                    value={addrLabel}
                    onChange={(e) => setAddrLabel(e.target.value)}
                    className="border border-[#2D3138] bg-[#0B0C0E] px-3 py-2 text-xs text-[#F5F0E8]"
                  />
                  <input
                    type="text"
                    required
                    placeholder={mt.fullNameLabel}
                    value={addrName}
                    onChange={(e) => setAddrName(e.target.value)}
                    className="border border-[#2D3138] bg-[#0B0C0E] px-3 py-2 text-xs text-[#F5F0E8]"
                  />
                  <input
                    type="tel"
                    required
                    placeholder={mt.phoneLabel}
                    value={addrPhone}
                    onChange={(e) => setAddrPhone(e.target.value)}
                    className="border border-[#2D3138] bg-[#0B0C0E] px-3 py-2 text-xs text-[#F5F0E8]"
                  />
                  <select
                    value={addrCity}
                    onChange={(e) => setAddrCity(e.target.value)}
                    className="border border-[#2D3138] bg-[#0B0C0E] px-3 py-2 text-xs text-[#F5F0E8]"
                  >
                    {MOROCCAN_CITIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <input
                  type="text"
                  required
                  placeholder={mt.addressLineLabel}
                  value={addrLine}
                  onChange={(e) => setAddrLine(e.target.value)}
                  className="w-full border border-[#2D3138] bg-[#0B0C0E] px-3 py-2 text-xs text-[#F5F0E8]"
                />
                <button
                  type="submit"
                  className="inline-flex cursor-pointer items-center gap-1.5 border border-[#C9A661] bg-[#C9A661] px-4 py-2 text-xs font-semibold text-[#0B0C0E]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{mt.addAddressBtn}</span>
                </button>
              </form>
            </div>
          )}

          {tab === 'settings' && (
            <div className="space-y-5 max-w-md">
              <h2 className="font-display text-2xl font-semibold text-[#F5F0E8]">{mt.tabSettings}</h2>
              <div>
                <p className="text-xs font-medium text-[#C2C8D0]">Preferred Language & RTL</p>
                <div className="mt-2 flex gap-2">
                  {(['en', 'fr', 'ar'] as Locale[]).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => onChangeLocale(code)}
                      className={`cursor-pointer border px-4 py-2 text-xs uppercase ${
                        locale === code
                          ? 'border-[#C9A661] bg-[#C9A661] text-[#0B0C0E] font-semibold'
                          : 'border-[#2D3138] bg-[#0B0C0E] text-[#F5F0E8]'
                      }`}
                    >
                      {code === 'ar' ? 'العربية' : code}
                    </button>
                  ))}
                </div>
              </div>
              <label className="flex cursor-pointer items-center gap-2 text-xs text-[#C2C8D0]">
                <input
                  type="checkbox"
                  checked={newsletterOptIn}
                  onChange={(e) => setNewsletterOptIn(e.target.checked)}
                  className="accent-[#C9A661]"
                />
                <span>Receive private TAZRZIT collection releases</span>
              </label>
              {notifications.length > 0 && (
                <div className="border-t border-[#2D3138] pt-4 space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#DFC080]">
                    Atelier Notifications
                  </p>
                  {notifications.slice(0, 5).map((n) => (
                    <div key={n.id} className="border border-[#2D3138] bg-[#0B0C0E] p-3 text-xs">
                      <p className="font-semibold text-[#F5F0E8]">{n.title}</p>
                      <p className="mt-0.5 text-[#A7ADB7]">{n.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'security' && (
            <div className="space-y-6 max-w-md">
              <h2 className="font-display text-2xl font-semibold text-[#F5F0E8]">{mt.tabSecurity}</h2>
              <div className="border border-[#2D3138] bg-[#0B0C0E] p-4 text-xs">
                <p className="text-[#C2C8D0]">
                  Email Verification:{' '}
                  <span className="font-semibold text-[#DFC080]">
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
                    className="mt-2 cursor-pointer text-[#DFC080] underline"
                  >
                    {mt.resendVerificationBtn}
                  </button>
                )}
              </div>

              <form onSubmit={handlePasswordChange} className="space-y-3">
                <label className="block text-xs text-[#C2C8D0]">Update Password</label>
                <input
                  type="password"
                  placeholder="Current password (if set)"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full border border-[#2D3138] bg-[#0B0C0E] px-3 py-2 text-xs text-[#F5F0E8]"
                />
                <input
                  type="password"
                  required
                  minLength={8}
                  placeholder="New password (min 8 chars)"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full border border-[#2D3138] bg-[#0B0C0E] px-3 py-2 text-xs text-[#F5F0E8]"
                />
                <input
                  type="password"
                  required
                  minLength={8}
                  placeholder={mt.confirmPasswordLabel}
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  className="w-full border border-[#2D3138] bg-[#0B0C0E] px-3 py-2 text-xs text-[#F5F0E8]"
                />
                {securityMsg && <p className="text-xs text-[#DFC080]">{securityMsg}</p>}
                {securityErr && <p className="text-xs text-[#E07A7A]">{securityErr}</p>}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="submit"
                    className="inline-flex cursor-pointer items-center gap-1.5 border border-[#C9A661] bg-[#C9A661] px-4 py-2 text-xs font-semibold text-[#0B0C0E]"
                  >
                    <KeyRound className="h-3.5 w-3.5" />
                    <span>Update Password</span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!currentUser.email) return;
                      const msg = await forgotPasswordServer(currentUser.email);
                      setSecurityMsg(msg || mt.resetEmailSent);
                    }}
                    className="cursor-pointer border border-[#2D3138] bg-[#1B1D22] px-4 py-2 text-xs text-[#F5F0E8]"
                  >
                    Send Reset Link
                  </button>
                </div>
              </form>
            </div>
          )}
        </section>
      </div>
    </main>
  );
};
