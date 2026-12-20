import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  Minus,
  Plus,
  ShieldCheck,
  Tag,
  Trash2,
  Truck,
} from 'lucide-react';
import { MARKETPLACE_TRANSLATIONS, MOROCCAN_CITIES } from '../data/marketplaceTranslations';
import { formatMad } from '../data/sizingData';
import {
  createOrder,
  fetchPaymentGatewayConfig,
  fetchUserAddresses,
  quoteShippingServer,
  validateCouponCode,
} from '../services/marketplaceService';
import {
  CartBagItem,
  CouponRecord,
  OrderRecord,
  PageRoute,
  PaymentGatewayConfig,
  PaymentMethod,
  ShippingMethod,
} from '../types/marketplace';
import { Locale } from '../types/sizing';
import {
  LoopstackEditorialBar,
  LoopstackPillButton,
  LoopstackWordReveal,
} from './LoopstackPrimitives';

interface CheckoutPageProps {
  locale: Locale;
  items: CartBagItem[];
  currentUser: {
    uid: string;
    displayName: string | null;
    email: string | null;
    emailVerified: boolean;
  } | null;
  onUpdateQuantity: (productId: string, sizeSummary: string, delta: number) => void;
  onRemoveItem: (productId: string, sizeSummary: string) => void;
  onClearBag: () => void;
  onNavigate: (route: PageRoute) => void;
  onOrderCreated: (order: OrderRecord) => void;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({
  locale,
  items,
  currentUser,
  onUpdateQuantity,
  onRemoveItem,
  onClearBag,
  onNavigate,
  onOrderCreated,
}) => {
  const mt = MARKETPLACE_TRANSLATIONS[locale];

  const [customerName, setCustomerName] = useState(currentUser?.displayName || '');
  const [customerEmail, setCustomerEmail] = useState(currentUser?.email || '');
  const [customerPhone, setCustomerPhone] = useState('');
  const [city, setCity] = useState('Casablanca');
  const [addressLine, setAddressLine] = useState('');
  const [deliveryInstructions, setDeliveryInstructions] = useState('');

  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>('standard_morocco');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash_on_delivery');
  const [gatewayConfig, setGatewayConfig] = useState<PaymentGatewayConfig>({
    codEnabled: true,
    wireEnabled: true,
    bankCardGatewayConfigured: false,
    gatewayProvider: null,
  });

  const [shippingQuoteCostMad, setShippingQuoteCostMad] = useState<number | null>(null);
  const [idempotencyKey, setIdempotencyKey] = useState<string>(
    () => `idem_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
  );

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<CouponRecord | null>(null);
  const [couponError, setCouponError] = useState('');

  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    void fetchPaymentGatewayConfig().then(setGatewayConfig);
  }, []);

  useEffect(() => {
    if (currentUser?.uid && currentUser.emailVerified) {
      setCustomerName((prev) => prev || currentUser.displayName || '');
      setCustomerEmail((prev) => prev || currentUser.email || '');
      void fetchUserAddresses(currentUser.uid)
        .then((addrs) => {
          const def = addrs.find((a) => a.isDefault) || addrs[0];
          if (def) {
            setCustomerName((prev) => prev || def.recipientName);
            setCustomerPhone((prev) => prev || def.phone);
            setCity(def.city);
            setAddressLine((prev) => prev || def.addressLine);
          }
        })
        .catch(() => {});
    }
  }, [currentUser]);

  const subtotalMad = items.reduce((sum, item) => sum + item.priceMad * item.quantity, 0);

  useEffect(() => {
    let active = true;
    void quoteShippingServer(shippingMethod, subtotalMad)
      .then((q) => {
        if (active) setShippingQuoteCostMad(q.shippingCostMad);
      })
      .catch(() => {
        if (active) setShippingQuoteCostMad(null);
      });
    return () => {
      active = false;
    };
  }, [shippingMethod, subtotalMad]);

  let discountMad = 0;
  if (appliedCoupon && subtotalMad >= appliedCoupon.minOrderMad) {
    discountMad =
      appliedCoupon.discountType === 'percentage'
        ? Math.round((subtotalMad * appliedCoupon.discountValue) / 100)
        : Math.min(subtotalMad, appliedCoupon.discountValue);
  }

  const baseShippingCost = mt.shippingMethods[shippingMethod].costMad;
  const freeMoroccoShipping =
    shippingMethod === 'standard_morocco' && subtotalMad >= 3000;
  const shippingCostMad =
    shippingQuoteCostMad !== null
      ? shippingQuoteCostMad
      : freeMoroccoShipping
        ? 0
        : baseShippingCost;
  const totalMad = Math.max(0, subtotalMad - discountMad + shippingCostMad);

  const handleApplyCoupon = async () => {
    setCouponError('');
    const found = await validateCouponCode(couponInput, subtotalMad);
    if (!found) {
      setCouponError('Invalid or inactive coupon code.');
      return;
    }
    if (subtotalMad < found.minOrderMad) {
      setCouponError(`Minimum order ${formatMad(found.minOrderMad, locale)} required.`);
      return;
    }
    setAppliedCoupon(found);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !currentUser.emailVerified) {
      onNavigate('auth');
      return;
    }
    setPlacingOrder(true);
    setOrderError('');

    const paymentStatus =
      paymentMethod === 'cash_on_delivery'
        ? 'cod_pending'
        : 'gateway_unconfigured_pending';

    try {
      const created = await createOrder(
        {
          userId: currentUser.uid,
          customerName,
          customerEmail,
          customerPhone,
          city,
          addressLine,
          deliveryInstructions,
          shippingMethod,
          shippingCostMad,
          paymentMethod,
          paymentStatus,
          couponCode: appliedCoupon?.code || '',
          discountMad,
          subtotalMad,
          totalMad,
          status: 'pending_confirmation',
          carrierName:
            shippingMethod === 'international_dhl'
              ? 'DHL Express'
              : shippingMethod === 'express_casablanca_rabat'
                ? 'TAZRZIT Concierge Courier'
                : 'Amana Morocco',
          items: items.map((item) => ({
            productId: item.productId,
            sku: item.sku,
            title: item.title,
            unitPriceMad: item.priceMad,
            quantity: item.quantity,
            sizeSummary: item.sizeSummary,
            variant: item.variant,
            imagePath: item.imagePath,
          })),
        },
        idempotencyKey
      );
      setConfirmedOrder(created);
      onOrderCreated(created);
      onClearBag();
      setIdempotencyKey(`idem_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`);
    } catch (err) {
      setOrderError(err instanceof Error ? err.message : 'Unable to register order.');
    } finally {
      setPlacingOrder(false);
    }
  };

  if (confirmedOrder) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-16">
        <div className="rounded-2xl border border-white/20 bg-black/85 p-8">
          <div className="inline-flex items-center gap-2 font-ls-outfit text-sm font-medium text-[#39FF14]">
            <Check className="h-5 w-5" />
            <span>{mt.orderConfirmedTitle}</span>
          </div>
          <h1 className="font-ls-serif mt-3 text-3xl font-normal text-white">
            {mt.orderNumberLabel}: <span className="font-data text-[#39FF14]">{confirmedOrder.orderNumber}</span>
          </h1>
          <p className="mt-2 font-ls-outfit text-sm text-white/70">{mt.orderConfirmedSubtitle}</p>

          <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-white/15 pt-5 font-ls-outfit text-xs">
            <div>
              <dt className="text-white/45">{mt.cityLabel}</dt>
              <dd className="mt-0.5 font-medium text-white">{confirmedOrder.city}</dd>
            </div>
            <div>
              <dt className="text-white/45">{mt.totalLabel}</dt>
              <dd className="font-data mt-0.5 font-semibold text-white">
                {formatMad(confirmedOrder.totalMad, locale)}
              </dd>
            </div>
            <div>
              <dt className="text-white/45">{mt.paymentMethodTitle}</dt>
              <dd className="mt-0.5 font-medium text-white">
                {mt.paymentMethods[confirmedOrder.paymentMethod].label}
              </dd>
            </div>
            <div>
              <dt className="text-white/45">Status</dt>
              <dd className="mt-0.5 font-medium text-[#39FF14]">
                {mt.orderStatuses[confirmedOrder.status]}
              </dd>
            </div>
          </dl>

          <div className="mt-8 flex flex-wrap gap-3">
            <LoopstackPillButton
              type="button"
              compact
              onClick={() => onNavigate('dashboard')}
              label={mt.trackOrderBtn}
              showNeonDot
            />
            <LoopstackPillButton
              type="button"
              compact
              inverted
              onClick={() => onNavigate('shop')}
              label={mt.returnToShop}
            />
          </div>
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="rounded-2xl border border-white/18 bg-black/85 p-10">
          <LoopstackWordReveal
            as="h1"
            text={mt.emptyCartTitle}
            className="font-ls-serif text-3xl font-normal text-white"
          />
          <p className="mt-3 font-ls-outfit text-sm text-white/65">{mt.emptyCartBody}</p>
          <div className="mt-7 flex justify-center">
            <LoopstackPillButton
              type="button"
              onClick={() => onNavigate('shop')}
              label={mt.returnToShop}
              showNeonDot
            />
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <LoopstackWordReveal
          as="h1"
          text={mt.checkoutTitle}
          className="font-ls-serif text-4xl font-normal leading-[1.15] tracking-[-0.015em] text-white sm:text-5xl"
        />
        <LoopstackEditorialBar
          leftLabel={mt.orderSummaryTitle}
          rightLabel="Insured Atelier Dispatch"
          className="mt-8 text-start"
        />
      </div>

      {(!currentUser || !currentUser.emailVerified) && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#39FF14]/45 bg-black/90 p-5">
          <div className="flex items-start gap-3">
            <span className="apple-glass-squircle flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px]" aria-hidden="true">
              <ShieldCheck className="h-4 w-4 text-[#39FF14]" />
            </span>
            <div>
              <p className="font-ls-outfit text-sm font-medium text-white">
                {!currentUser ? mt.signInTitle : mt.verifyEmailBannerTitle}
              </p>
              <p className="mt-1 font-ls-outfit text-xs text-white/65">{mt.verifyEmailBannerBody}</p>
            </div>
          </div>
          <LoopstackPillButton
            type="button"
            compact
            onClick={() => onNavigate('auth')}
            label={!currentUser ? mt.navSignIn : mt.refreshVerificationBtn}
            showNeonDot
          />
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Shipping, Delivery & Payment */}
        <div className="space-y-6 lg:col-span-7 font-ls-outfit">
          {/* Customer & Destination */}
          <div className="rounded-2xl border border-white/18 bg-black/80 p-6">
            <h2 className="font-ls-serif text-2xl font-normal text-white">
              {mt.shippingAddressTitle}
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs text-white/65">{mt.fullNameLabel}</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/18 bg-black px-4 py-2.5 text-sm text-white focus:border-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-white/65">{mt.emailLabel}</label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/18 bg-black px-4 py-2.5 text-sm text-white focus:border-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-white/65">{mt.phoneLabel}</label>
                <input
                  type="tel"
                  required
                  placeholder="+212 6..."
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/18 bg-black px-4 py-2.5 text-sm text-white focus:border-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-white/65">{mt.cityLabel}</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/18 bg-black px-4 py-2.5 text-sm text-white focus:border-white focus:outline-none"
                >
                  {MOROCCAN_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-xs text-white/65">{mt.addressLineLabel}</label>
              <input
                type="text"
                required
                value={addressLine}
                onChange={(e) => setAddressLine(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/18 bg-black px-4 py-2.5 text-sm text-white focus:border-white focus:outline-none"
              />
            </div>

            <div className="mt-4">
              <label className="block text-xs text-white/65">{mt.deliveryInstructionsLabel}</label>
              <input
                type="text"
                value={deliveryInstructions}
                onChange={(e) => setDeliveryInstructions(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/18 bg-black px-4 py-2.5 text-sm text-white focus:border-white focus:outline-none"
              />
            </div>
          </div>

          {/* Shipping Method */}
          <div className="rounded-2xl border border-white/18 bg-black/80 p-6">
            <h2 className="font-ls-serif flex items-center gap-2.5 text-2xl font-normal text-white">
              <span className="apple-glass-squircle flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px]" aria-hidden="true">
                <Truck className="h-4 w-4 text-[#39FF14]" />
              </span>
              <span>{mt.shippingMethodTitle}</span>
            </h2>

            <div className="mt-4 space-y-2.5">
              {(Object.keys(mt.shippingMethods) as ShippingMethod[]).map((key) => {
                const info = mt.shippingMethods[key];
                const isFree = key === 'standard_morocco' && subtotalMad >= 3000;
                return (
                  <label
                    key={key}
                    className={`flex cursor-pointer items-center justify-between gap-4 rounded-xl border p-4 transition-colors ${
                      shippingMethod === key
                        ? 'border-white bg-white/5'
                        : 'border-white/15 bg-black hover:border-white/35'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="shippingMethod"
                        checked={shippingMethod === key}
                        onChange={() => setShippingMethod(key)}
                        className="accent-[#39FF14]"
                      />
                      <div>
                        <p className="text-xs font-medium text-white">{info.label}</p>
                        <p className="text-[11px] text-white/50">{info.eta}</p>
                      </div>
                    </div>
                    <span className="font-data text-xs font-semibold text-[#39FF14]">
                      {isFree ? 'FREE' : formatMad(info.costMad, locale)}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Payment Method */}
          <div className="rounded-2xl border border-white/18 bg-black/80 p-6">
            <h2 className="font-ls-serif text-2xl font-normal text-white">
              {mt.paymentMethodTitle}
            </h2>

            <div className="mt-4 space-y-2.5">
              {(Object.keys(mt.paymentMethods) as PaymentMethod[]).map((method) => {
                const info = mt.paymentMethods[method];
                return (
                  <label
                    key={method}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                      paymentMethod === method
                        ? 'border-white bg-white/5'
                        : 'border-white/15 bg-black hover:border-white/35'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === method}
                      onChange={() => setPaymentMethod(method)}
                      className="mt-1 accent-[#39FF14]"
                    />
                    <div>
                      <p className="text-xs font-medium text-white">{info.label}</p>
                      <p className="mt-0.5 text-[11px] text-white/50">{info.desc}</p>
                    </div>
                  </label>
                );
              })}
            </div>

            <div className="mt-4 rounded-xl border border-white/15 bg-black p-3.5 text-xs text-white/70">
              {paymentMethod === 'cash_on_delivery'
                ? mt.codNotice
                : paymentMethod === 'international_wire'
                  ? mt.wireNotice
                  : gatewayConfig.bankCardGatewayConfigured
                    ? `Connected gateway: ${gatewayConfig.gatewayProvider}`
                    : mt.gatewayUnconfiguredNotice}
            </div>
          </div>
        </div>

        {/* Right: Items, Coupon, Summary */}
        <div className="lg:col-span-5 font-ls-outfit">
          <div className="sticky top-28 rounded-2xl border border-white/18 bg-black/85 p-6">
            <h2 className="font-ls-serif text-2xl font-normal text-white">
              {mt.orderSummaryTitle}
            </h2>

            <div className="mt-4 max-h-80 space-y-3 overflow-y-auto pe-1">
              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.sizeSummary}`}
                  className="flex gap-3 rounded-xl border border-white/15 bg-black p-3"
                >
                  <img
                    src={item.imagePath}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="h-16 w-16 shrink-0 rounded-lg border border-white/15 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate font-ls-serif text-sm text-white">
                        {item.title[locale]}
                      </p>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.productId, item.sizeSummary)}
                        className="apple-glass-icon flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center text-white/70 hover:text-white"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="font-data mt-0.5 text-[11px] text-white/50">
                      {item.sizeSummary}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-white/18 p-0.5">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.productId, item.sizeSummary, -1)}
                          className="apple-glass-icon flex h-7 w-7 cursor-pointer items-center justify-center"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="font-data px-2.5 text-xs text-white">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.productId, item.sizeSummary, 1)}
                          className="apple-glass-icon flex h-7 w-7 cursor-pointer items-center justify-center"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="font-data text-xs font-semibold text-white">
                        {formatMad(item.priceMad * item.quantity, locale)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Coupon */}
            <div className="mt-5 border-t border-white/15 pt-4">
              <label className="block text-xs font-medium text-white/75">{mt.couponLabel}</label>
              <div className="mt-2 flex gap-2">
                <div className="relative flex-1">
                  <Tag className="pointer-events-none absolute start-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#39FF14]" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder={mt.couponPlaceholder}
                    className="font-data w-full rounded-full border border-white/18 bg-black py-2 pe-3 ps-9 text-xs text-white focus:border-white focus:outline-none"
                  />
                </div>
                {appliedCoupon ? (
                  <LoopstackPillButton
                    type="button"
                    compact
                    onClick={() => {
                      setAppliedCoupon(null);
                      setCouponInput('');
                    }}
                    label={mt.removeCouponBtn}
                  />
                ) : (
                  <LoopstackPillButton
                    type="button"
                    compact
                    onClick={handleApplyCoupon}
                    label={mt.applyCouponBtn}
                  />
                )}
              </div>
              {couponError && <p className="mt-1.5 text-xs text-[#E07A7A]">{couponError}</p>}
              {appliedCoupon && (
                <p className="mt-1.5 text-xs text-[#39FF14]">{appliedCoupon.description}</p>
              )}
            </div>

            {/* Totals */}
            <dl className="mt-5 space-y-2 border-t border-white/15 pt-4 text-xs">
              <div className="flex justify-between">
                <dt className="text-white/55">{mt.subtotalLabel}</dt>
                <dd className="font-data text-white">{formatMad(subtotalMad, locale)}</dd>
              </div>
              {discountMad > 0 && (
                <div className="flex justify-between text-[#39FF14]">
                  <dt>{mt.discountLabel}</dt>
                  <dd className="font-data">-{formatMad(discountMad, locale)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-white/55">{mt.shippingLabel}</dt>
                <dd className="font-data text-white">
                  {shippingCostMad === 0 ? 'FREE' : formatMad(shippingCostMad, locale)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-white/15 pt-3 text-base font-medium">
                <dt className="text-white">{mt.totalLabel}</dt>
                <dd className="font-ls-general text-lg text-white">{formatMad(totalMad, locale)}</dd>
              </div>
            </dl>

            {orderError && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#E07A7A]/50 bg-[#E07A7A]/10 p-3 text-xs text-[#F5C6C6]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{orderError}</span>
              </div>
            )}

            <LoopstackPillButton
              type="submit"
              disabled={placingOrder || !currentUser || !currentUser.emailVerified}
              label={placingOrder ? 'Processing...' : mt.placeOrderBtn}
              showNeonDot={Boolean(currentUser && currentUser.emailVerified)}
              className="mt-6 w-full"
            />
          </div>
        </div>
      </form>
    </main>
  );
};
