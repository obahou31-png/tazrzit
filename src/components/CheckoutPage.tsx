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
      <main className="mx-auto max-w-2xl px-4 py-14">
        <div className="border border-[#C9A661] bg-[#131518] p-8">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#DFC080]">
            <Check className="h-5 w-5" />
            <span>{mt.orderConfirmedTitle}</span>
          </div>
          <h1 className="font-display mt-3 text-3xl font-semibold text-[#F5F0E8]">
            {mt.orderNumberLabel}: <span className="font-data text-[#DFC080]">{confirmedOrder.orderNumber}</span>
          </h1>
          <p className="mt-2 text-sm text-[#D9C8AD]">{mt.orderConfirmedSubtitle}</p>

          <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-[#2D3138] pt-4 text-xs">
            <div>
              <dt className="text-[#8E95A0]">{mt.cityLabel}</dt>
              <dd className="mt-0.5 font-medium text-[#F5F0E8]">{confirmedOrder.city}</dd>
            </div>
            <div>
              <dt className="text-[#8E95A0]">{mt.totalLabel}</dt>
              <dd className="font-data mt-0.5 font-semibold text-[#DFC080]">
                {formatMad(confirmedOrder.totalMad, locale)}
              </dd>
            </div>
            <div>
              <dt className="text-[#8E95A0]">{mt.paymentMethodTitle}</dt>
              <dd className="mt-0.5 font-medium text-[#F5F0E8]">
                {mt.paymentMethods[confirmedOrder.paymentMethod].label}
              </dd>
            </div>
            <div>
              <dt className="text-[#8E95A0]">Status</dt>
              <dd className="mt-0.5 font-medium text-[#DFC080]">
                {mt.orderStatuses[confirmedOrder.status]}
              </dd>
            </div>
          </dl>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="cursor-pointer border border-[#C9A661] bg-[#C9A661] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[#0B0C0E] hover:bg-[#DFC080]"
            >
              {mt.trackOrderBtn}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('shop')}
              className="cursor-pointer border border-[#2D3138] bg-[#1B1D22] px-5 py-3 text-xs font-medium text-[#F5F0E8]"
            >
              {mt.returnToShop}
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="border border-[#2D3138] bg-[#131518] p-10">
          <h1 className="font-display text-3xl font-semibold text-[#F5F0E8]">
            {mt.emptyCartTitle}
          </h1>
          <p className="mt-2 text-sm text-[#C2C8D0]">{mt.emptyCartBody}</p>
          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className="mt-6 cursor-pointer border border-[#C9A661] bg-[#C9A661] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[#0B0C0E]"
          >
            {mt.returnToShop}
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <h1 className="font-display border-b border-[#2D3138] pb-4 text-3xl font-semibold text-[#F5F0E8] sm:text-4xl">
        {mt.checkoutTitle}
      </h1>

      {(!currentUser || !currentUser.emailVerified) && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border border-[#C9A661] bg-[#171615] p-5">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 text-[#DFC080]" />
            <div>
              <p className="text-sm font-semibold text-[#F5F0E8]">
                {!currentUser ? mt.signInTitle : mt.verifyEmailBannerTitle}
              </p>
              <p className="mt-1 text-xs text-[#D9C8AD]">{mt.verifyEmailBannerBody}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('auth')}
            className="cursor-pointer border border-[#C9A661] bg-[#C9A661] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#0B0C0E]"
          >
            {!currentUser ? mt.navSignIn : mt.refreshVerificationBtn}
          </button>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Shipping, Delivery & Payment */}
        <div className="space-y-6 lg:col-span-7">
          {/* Customer & Destination */}
          <div className="border border-[#2D3138] bg-[#131518] p-6">
            <h2 className="font-display text-2xl font-semibold text-[#F5F0E8]">
              {mt.shippingAddressTitle}
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs text-[#C2C8D0]">{mt.fullNameLabel}</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="mt-1 w-full border border-[#2D3138] bg-[#0B0C0E] px-3 py-2.5 text-sm text-[#F5F0E8]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#C2C8D0]">{mt.emailLabel}</label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="mt-1 w-full border border-[#2D3138] bg-[#0B0C0E] px-3 py-2.5 text-sm text-[#F5F0E8]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#C2C8D0]">{mt.phoneLabel}</label>
                <input
                  type="tel"
                  required
                  placeholder="+212 6..."
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="mt-1 w-full border border-[#2D3138] bg-[#0B0C0E] px-3 py-2.5 text-sm text-[#F5F0E8]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#C2C8D0]">{mt.cityLabel}</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1 w-full border border-[#2D3138] bg-[#0B0C0E] px-3 py-2.5 text-sm text-[#F5F0E8]"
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
              <label className="block text-xs text-[#C2C8D0]">{mt.addressLineLabel}</label>
              <input
                type="text"
                required
                value={addressLine}
                onChange={(e) => setAddressLine(e.target.value)}
                className="mt-1 w-full border border-[#2D3138] bg-[#0B0C0E] px-3 py-2.5 text-sm text-[#F5F0E8]"
              />
            </div>

            <div className="mt-4">
              <label className="block text-xs text-[#C2C8D0]">{mt.deliveryInstructionsLabel}</label>
              <input
                type="text"
                value={deliveryInstructions}
                onChange={(e) => setDeliveryInstructions(e.target.value)}
                className="mt-1 w-full border border-[#2D3138] bg-[#0B0C0E] px-3 py-2.5 text-sm text-[#F5F0E8]"
              />
            </div>
          </div>

          {/* Shipping Method */}
          <div className="border border-[#2D3138] bg-[#131518] p-6">
            <h2 className="font-display flex items-center gap-2 text-2xl font-semibold text-[#F5F0E8]">
              <Truck className="h-5 w-5 text-[#C9A661]" />
              <span>{mt.shippingMethodTitle}</span>
            </h2>

            <div className="mt-4 space-y-2.5">
              {(Object.keys(mt.shippingMethods) as ShippingMethod[]).map((key) => {
                const info = mt.shippingMethods[key];
                const isFree = key === 'standard_morocco' && subtotalMad >= 3000;
                return (
                  <label
                    key={key}
                    className={`flex cursor-pointer items-center justify-between gap-4 border p-4 ${
                      shippingMethod === key
                        ? 'border-[#C9A661] bg-[#1B1D22]'
                        : 'border-[#2D3138] bg-[#0B0C0E]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="shippingMethod"
                        checked={shippingMethod === key}
                        onChange={() => setShippingMethod(key)}
                        className="accent-[#C9A661]"
                      />
                      <div>
                        <p className="text-xs font-semibold text-[#F5F0E8]">{info.label}</p>
                        <p className="text-[11px] text-[#A7ADB7]">{info.eta}</p>
                      </div>
                    </div>
                    <span className="font-data text-xs font-semibold text-[#DFC080]">
                      {isFree ? 'FREE' : formatMad(info.costMad, locale)}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Payment Method */}
          <div className="border border-[#2D3138] bg-[#131518] p-6">
            <h2 className="font-display text-2xl font-semibold text-[#F5F0E8]">
              {mt.paymentMethodTitle}
            </h2>

            <div className="mt-4 space-y-2.5">
              {(Object.keys(mt.paymentMethods) as PaymentMethod[]).map((method) => {
                const info = mt.paymentMethods[method];
                return (
                  <label
                    key={method}
                    className={`flex cursor-pointer items-start gap-3 border p-4 ${
                      paymentMethod === method
                        ? 'border-[#C9A661] bg-[#1B1D22]'
                        : 'border-[#2D3138] bg-[#0B0C0E]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === method}
                      onChange={() => setPaymentMethod(method)}
                      className="mt-1 accent-[#C9A661]"
                    />
                    <div>
                      <p className="text-xs font-semibold text-[#F5F0E8]">{info.label}</p>
                      <p className="mt-0.5 text-[11px] text-[#A7ADB7]">{info.desc}</p>
                    </div>
                  </label>
                );
              })}
            </div>

            <div className="mt-4 border border-[#2D3138] bg-[#0B0C0E] p-3 text-xs text-[#D9C8AD]">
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
        <div className="lg:col-span-5">
          <div className="sticky top-28 border border-[#2D3138] bg-[#131518] p-6">
            <h2 className="font-display text-2xl font-semibold text-[#F5F0E8]">
              {mt.orderSummaryTitle}
            </h2>

            <div className="mt-4 max-h-80 space-y-3 overflow-y-auto pe-1">
              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.sizeSummary}`}
                  className="flex gap-3 border border-[#2D3138] bg-[#0B0C0E] p-3"
                >
                  <img
                    src={item.imagePath}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="h-16 w-16 shrink-0 border border-[#2D3138] object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-xs font-semibold text-[#F5F0E8]">
                        {item.title[locale]}
                      </p>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.productId, item.sizeSummary)}
                        className="cursor-pointer text-[#8E95A0] hover:text-[#F5F0E8]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="font-data mt-0.5 text-[11px] text-[#A7ADB7]">
                      {item.sizeSummary}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#2D3138]">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.productId, item.sizeSummary, -1)}
                          className="cursor-pointer p-1 text-[#C2C8D0]"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="font-data px-2 text-xs text-[#F5F0E8]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.productId, item.sizeSummary, 1)}
                          className="cursor-pointer p-1 text-[#C2C8D0]"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="font-data text-xs font-semibold text-[#DFC080]">
                        {formatMad(item.priceMad * item.quantity, locale)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Coupon */}
            <div className="mt-5 border-t border-[#2D3138] pt-4">
              <label className="block text-xs font-medium text-[#C2C8D0]">{mt.couponLabel}</label>
              <div className="mt-2 flex gap-2">
                <div className="relative flex-1">
                  <Tag className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#C9A661]" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder={mt.couponPlaceholder}
                    className="font-data w-full border border-[#2D3138] bg-[#0B0C0E] py-2 pe-3 ps-8 text-xs text-[#F5F0E8]"
                  />
                </div>
                {appliedCoupon ? (
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedCoupon(null);
                      setCouponInput('');
                    }}
                    className="cursor-pointer border border-[#2D3138] bg-[#1B1D22] px-3 py-2 text-xs text-[#F5F0E8]"
                  >
                    {mt.removeCouponBtn}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    className="cursor-pointer border border-[#C9A661] bg-[#1B1D22] px-4 py-2 text-xs font-semibold text-[#DFC080]"
                  >
                    {mt.applyCouponBtn}
                  </button>
                )}
              </div>
              {couponError && <p className="mt-1.5 text-xs text-[#E07A7A]">{couponError}</p>}
              {appliedCoupon && (
                <p className="mt-1.5 text-xs text-[#DFC080]">{appliedCoupon.description}</p>
              )}
            </div>

            {/* Totals */}
            <dl className="mt-5 space-y-2 border-t border-[#2D3138] pt-4 text-xs">
              <div className="flex justify-between">
                <dt className="text-[#A7ADB7]">{mt.subtotalLabel}</dt>
                <dd className="font-data text-[#F5F0E8]">{formatMad(subtotalMad, locale)}</dd>
              </div>
              {discountMad > 0 && (
                <div className="flex justify-between text-[#DFC080]">
                  <dt>{mt.discountLabel}</dt>
                  <dd className="font-data">-{formatMad(discountMad, locale)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-[#A7ADB7]">{mt.shippingLabel}</dt>
                <dd className="font-data text-[#F5F0E8]">
                  {shippingCostMad === 0 ? 'FREE' : formatMad(shippingCostMad, locale)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[#2D3138] pt-3 text-base font-semibold">
                <dt className="text-[#F5F0E8]">{mt.totalLabel}</dt>
                <dd className="font-data text-[#DFC080]">{formatMad(totalMad, locale)}</dd>
              </div>
            </dl>

            {orderError && (
              <div className="mt-4 flex items-start gap-2 border border-[#E07A7A]/50 bg-[#E07A7A]/10 p-3 text-xs text-[#F5C6C6]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{orderError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={placingOrder || !currentUser || !currentUser.emailVerified}
              className="mt-6 w-full cursor-pointer border border-[#C9A661] bg-[#C9A661] px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#0B0C0E] hover:bg-[#DFC080] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {placingOrder ? 'Processing...' : mt.placeOrderBtn}
            </button>
          </div>
        </div>
      </form>
    </main>
  );
};
