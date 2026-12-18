import {
  CURATED_CATALOG_PRODUCTS,
  CURATED_CATEGORIES,
  CURATED_COLLECTIONS,
} from '../data/catalogSeed';
import { auth } from '../firebase';
import {
  AdminDashboardData,
  AuthenticatedUser,
  CartBagItem,
  CategoryRecord,
  CollectionRecord,
  CouponRecord,
  MarketplaceProduct,
  MediaUploadResponse,
  OrderRecord,
  OrderStatus,
  PaymentGatewayConfig,
  PaymentStatus,
  ProductReview,
  ShippingMethod,
  UserAddress,
  UserProfile,
} from '../types/marketplace';
import { Locale } from '../types/sizing';

// Server auth Bearer token stored strictly in JavaScript module memory (never localStorage/sessionStorage).
let memoryAuthToken: string | null = null;
const CART_TOKEN_KEY = 'tazrzit_cart_token_v1';

export function setMemoryAuthToken(token: string | null): void {
  memoryAuthToken = token;
}

export function getMemoryAuthToken(): string | null {
  return memoryAuthToken;
}

export function getOrCreateCartToken(): string {
  try {
    const existing = window.localStorage.getItem(CART_TOKEN_KEY);
    if (existing && /^[a-zA-Z0-9_\-]{8,96}$/.test(existing)) {
      return existing;
    }
    const generated = `cart_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(CART_TOKEN_KEY, generated);
    return generated;
  } catch {
    return `cart_${Date.now().toString(36)}`;
  }
}

export function saveCartToken(token: string): void {
  if (!token) return;
  try {
    window.localStorage.setItem(CART_TOKEN_KEY, token);
  } catch {
    // ignore storage restriction
  }
}

async function resolveAuthHeader(): Promise<Record<string, string>> {
  if (memoryAuthToken) {
    return { Authorization: `Bearer ${memoryAuthToken}` };
  }
  const fbUser = auth.currentUser;
  if (fbUser) {
    const idToken = await fbUser.getIdToken();
    return { Authorization: `Bearer ${idToken}` };
  }
  return {};
}

async function apiFetch<T>(
  url: string,
  options: RequestInit & { includeCartToken?: boolean } = {}
): Promise<T> {
  const { includeCartToken, headers: customHeaders, ...rest } = options;
  const authHeaders = await resolveAuthHeader();
  const headers: Record<string, string> = {
    ...authHeaders,
    ...(includeCartToken ? { 'X-Cart-Token': getOrCreateCartToken() } : {}),
    ...(customHeaders as Record<string, string> | undefined),
  };

  if (rest.body && !(rest.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(url, {
    ...rest,
    headers,
    credentials: 'include',
  });

  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error || `Request failed (${res.status})`);
  }

  return (await res.json()) as T;
}

export function mapUserProfileToAuthUser(
  prof: UserProfile,
  authSource: 'session' | 'firebase' = 'session'
): AuthenticatedUser {
  return {
    uid: prof.uid,
    displayName: prof.fullName || null,
    email: prof.email,
    phone: prof.phone,
    emailVerified: Boolean(prof.emailVerified),
    role: prof.role,
    accountStatus: prof.accountStatus || 'active',
    preferredLocale: prof.preferredLocale,
    newsletterOptIn: prof.newsletterOptIn,
    authSource,
  };
}

// ---------- Catalog ----------

export async function fetchCatalogData(): Promise<{
  products: MarketplaceProduct[];
  categories: CategoryRecord[];
  collections: CollectionRecord[];
  fromFirestore: boolean;
}> {
  try {
    const data = await apiFetch<{
      products: MarketplaceProduct[];
      categories: CategoryRecord[];
      collections: CollectionRecord[];
    }>('/api/catalog');

    return {
      products: data.products.length > 0 ? data.products : CURATED_CATALOG_PRODUCTS,
      categories: data.categories.length > 0 ? data.categories : CURATED_CATEGORIES,
      collections: data.collections.length > 0 ? data.collections : CURATED_COLLECTIONS,
      fromFirestore: true,
    };
  } catch (error) {
    console.warn('Using bundled catalog fallback while backend catalog initializes:', error);
    return {
      products: CURATED_CATALOG_PRODUCTS,
      categories: CURATED_CATEGORIES,
      collections: CURATED_COLLECTIONS,
      fromFirestore: false,
    };
  }
}

export async function fetchProductDetailsBackend(idOrSlug: string): Promise<{
  product: MarketplaceProduct;
  reviews: ProductReview[];
  relatedProducts: MarketplaceProduct[];
}> {
  return apiFetch(`/api/products/${encodeURIComponent(idOrSlug)}`);
}

// ---------- Auth & User Session ----------

export async function signUpServer(params: {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  passwordConfirmation: string;
  preferredLocale: Locale;
  rememberMe: boolean;
}): Promise<{ user: AuthenticatedUser; isAdmin: boolean; verificationRequired: boolean }> {
  const res = await apiFetch<{
    token: string;
    user: UserProfile;
    isAdmin: boolean;
    verificationRequired: boolean;
  }>('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify(params),
  });
  setMemoryAuthToken(res.token);
  return {
    user: mapUserProfileToAuthUser(res.user, 'session'),
    isAdmin: res.isAdmin,
    verificationRequired: res.verificationRequired,
  };
}

export async function signInServer(params: {
  email: string;
  password: string;
  rememberMe: boolean;
}): Promise<{ user: AuthenticatedUser; isAdmin: boolean }> {
  const res = await apiFetch<{
    token: string;
    user: UserProfile;
    isAdmin: boolean;
  }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(params),
  });
  setMemoryAuthToken(res.token);
  return {
    user: mapUserProfileToAuthUser(res.user, 'session'),
    isAdmin: res.isAdmin,
  };
}

export async function syncFirebaseSession(): Promise<{
  user: AuthenticatedUser;
  isAdmin: boolean;
} | null> {
  if (!auth.currentUser) return null;
  const idToken = await auth.currentUser.getIdToken();
  const res = await fetch('/api/auth/session/firebase', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${idToken}`,
      'Content-Type': 'application/json',
    },
    credentials: 'include',
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { user: UserProfile; isAdmin: boolean };
  return {
    user: mapUserProfileToAuthUser(data.user, 'firebase'),
    isAdmin: data.isAdmin,
  };
}

export async function fetchCurrentSessionUser(): Promise<{
  user: AuthenticatedUser;
  isAdmin: boolean;
} | null> {
  try {
    const res = await fetch('/api/auth/me', {
      headers: await resolveAuthHeader(),
      credentials: 'include',
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      user: UserProfile;
      isAdmin: boolean;
      token?: string;
    };
    if (data.token) {
      setMemoryAuthToken(data.token);
    }
    return {
      user: mapUserProfileToAuthUser(data.user, auth.currentUser ? 'firebase' : 'session'),
      isAdmin: data.isAdmin,
    };
  } catch {
    return null;
  }
}

export async function logoutSession(): Promise<void> {
  try {
    await apiFetch('/api/auth/logout', { method: 'POST' });
  } catch {
    // non-fatal
  }
  setMemoryAuthToken(null);
}

export async function verifyEmailWithToken(token: string): Promise<AuthenticatedUser> {
  const res = await apiFetch<{ ok: boolean; user: UserProfile }>('/api/auth/verify-email', {
    method: 'POST',
    body: JSON.stringify({ token }),
  });
  return mapUserProfileToAuthUser(res.user, 'session');
}

export async function resendVerificationServer(): Promise<string> {
  const res = await apiFetch<{ ok: boolean; message: string }>('/api/auth/resend-verification', {
    method: 'POST',
  });
  return res.message;
}

export async function forgotPasswordServer(email: string): Promise<string> {
  const res = await apiFetch<{ ok: boolean; message: string }>('/api/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
  return res.message;
}

export async function resetPasswordServer(params: {
  token: string;
  newPassword: string;
  passwordConfirmation: string;
}): Promise<string> {
  const res = await apiFetch<{ ok: boolean; message: string }>('/api/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify(params),
  });
  return res.message;
}

export async function changePasswordServer(params: {
  currentPassword: string;
  newPassword: string;
  passwordConfirmation: string;
}): Promise<void> {
  await apiFetch('/api/users/me/change-password', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export async function checkUserAdminDoc(_uid: string): Promise<boolean> {
  try {
    const res = await apiFetch<{ isAdmin: boolean }>('/api/auth/admin-status');
    return Boolean(res.isAdmin);
  } catch {
    return false;
  }
}

// ---------- Profile, Addresses, Wishlist, Notifications ----------

export async function syncVerifiedUserProfile(_params: {
  uid: string;
  email: string;
  fullName: string;
  locale: Locale;
}): Promise<UserProfile> {
  const res = await apiFetch<{ user: UserProfile }>('/api/users/me');
  return res.user;
}

export async function updateUserProfile(
  _uid: string,
  data: {
    fullName: string;
    phone: string;
    preferredLocale: Locale;
    newsletterOptIn: boolean;
  }
): Promise<UserProfile> {
  const res = await apiFetch<{ user: UserProfile }>('/api/users/me', {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
  return res.user;
}

export async function fetchUserAddresses(_uid: string): Promise<UserAddress[]> {
  const res = await apiFetch<{ addresses: UserAddress[] }>('/api/users/me/addresses');
  return res.addresses;
}

export async function saveUserAddress(
  _uid: string,
  address: Omit<UserAddress, 'createdAt' | 'updatedAt'>
): Promise<UserAddress> {
  const res = await apiFetch<{ address: UserAddress }>('/api/users/me/addresses', {
    method: 'POST',
    body: JSON.stringify(address),
  });
  return res.address;
}

export async function deleteUserAddress(_uid: string, addressId: string): Promise<void> {
  await apiFetch(`/api/users/me/addresses/${encodeURIComponent(addressId)}`, {
    method: 'DELETE',
  });
}

export async function fetchUserWishlistIds(_uid: string): Promise<string[]> {
  const res = await apiFetch<{ productIds: string[] }>('/api/users/me/wishlist');
  return res.productIds;
}

export async function syncWishlistToggleFirestore(
  _uid: string,
  productId: string,
  add: boolean
): Promise<void> {
  try {
    await apiFetch(`/api/users/me/wishlist/${encodeURIComponent(productId)}`, {
      method: add ? 'POST' : 'DELETE',
    });
  } catch (err) {
    console.warn('Wishlist sync notice:', err);
  }
}

export async function fetchUserNotifications(): Promise<
  Array<{ id: number; type: string; title: string; message: string; isRead: boolean; createdAt: string }>
> {
  const res = await apiFetch<{
    notifications: Array<{
      id: number;
      type: string;
      title: string;
      message: string;
      isRead: boolean;
      createdAt: string;
    }>;
  }>('/api/users/me/notifications');
  return res.notifications;
}

// ---------- Server Shopping Cart & Coupons ----------

export interface ServerCartResponse {
  cartToken: string;
  items: CartBagItem[];
  itemCount: number;
  subtotalMad: number;
  discountMad: number;
  coupon: CouponRecord | null;
  totalAfterDiscountMad: number;
}

export async function fetchServerCart(): Promise<ServerCartResponse> {
  const data = await apiFetch<ServerCartResponse>('/api/cart', { includeCartToken: true });
  saveCartToken(data.cartToken);
  return data;
}

export async function addServerCartItem(params: {
  productId: string;
  variant: string;
  sizeSummary: string;
  quantity: number;
}): Promise<ServerCartResponse> {
  const data = await apiFetch<ServerCartResponse>('/api/cart/items', {
    method: 'POST',
    includeCartToken: true,
    body: JSON.stringify(params),
  });
  saveCartToken(data.cartToken);
  return data;
}

export async function updateServerCartItem(
  itemId: number,
  quantity: number
): Promise<ServerCartResponse> {
  const data = await apiFetch<ServerCartResponse>(`/api/cart/items/${itemId}`, {
    method: 'PATCH',
    includeCartToken: true,
    body: JSON.stringify({ quantity }),
  });
  saveCartToken(data.cartToken);
  return data;
}

export async function removeServerCartItem(itemId: number): Promise<ServerCartResponse> {
  const data = await apiFetch<ServerCartResponse>(`/api/cart/items/${itemId}`, {
    method: 'DELETE',
    includeCartToken: true,
  });
  saveCartToken(data.cartToken);
  return data;
}

export async function clearServerCart(): Promise<void> {
  await apiFetch('/api/cart', {
    method: 'DELETE',
    includeCartToken: true,
  });
}

export async function syncServerCart(items: CartBagItem[]): Promise<ServerCartResponse> {
  const data = await apiFetch<ServerCartResponse>('/api/cart/sync', {
    method: 'POST',
    includeCartToken: true,
    body: JSON.stringify({ items }),
  });
  saveCartToken(data.cartToken);
  return data;
}

export async function validateCouponCode(
  rawCode: string,
  subtotalMad = 0
): Promise<CouponRecord | null> {
  try {
    const res = await fetch('/api/coupons/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: rawCode, subtotalMad }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { valid?: boolean; coupon?: CouponRecord };
    return data.coupon || null;
  } catch {
    return null;
  }
}

// ---------- Shipping, Payments & Orders ----------

export async function quoteShippingServer(
  shippingMethod: ShippingMethod,
  subtotalMad: number
): Promise<{ shippingCostMad: number; freeShippingApplied: boolean; carrierName: string }> {
  return apiFetch('/api/shipping/quote', {
    method: 'POST',
    body: JSON.stringify({ shippingMethod, subtotalMad }),
  });
}

export async function fetchPaymentGatewayConfig(): Promise<PaymentGatewayConfig> {
  try {
    const res = await fetch('/api/payments/config');
    if (!res.ok) throw new Error('Payment config fetch failed');
    return (await res.json()) as PaymentGatewayConfig;
  } catch {
    return {
      codEnabled: true,
      wireEnabled: true,
      bankCardGatewayConfigured: false,
      gatewayProvider: null,
    };
  }
}

export async function createOrder(
  orderInput: Omit<
    OrderRecord,
    'id' | 'orderNumber' | 'trackingCode' | 'adminNote' | 'createdAt' | 'updatedAt'
  >,
  idempotencyKey?: string
): Promise<OrderRecord> {
  const res = await apiFetch<{ order: OrderRecord }>('/api/orders', {
    method: 'POST',
    headers: idempotencyKey ? { 'X-Idempotency-Key': idempotencyKey } : undefined,
    body: JSON.stringify({
      ...orderInput,
      idempotencyKey,
    }),
  });
  return res.order;
}

export async function fetchUserOrders(_userId: string): Promise<OrderRecord[]> {
  const res = await apiFetch<{ orders: OrderRecord[] }>('/api/orders');
  return res.orders;
}

export async function cancelOrderByOwner(orderId: string): Promise<void> {
  await apiFetch(`/api/orders/${encodeURIComponent(orderId)}/cancel`, {
    method: 'POST',
  });
}

export async function lookupOrderTracking(orderNumberOrId: string): Promise<OrderRecord> {
  const res = await apiFetch<{ order: OrderRecord }>(
    `/api/orders/${encodeURIComponent(orderNumberOrId)}`
  );
  return res.order;
}

// ---------- Reviews ----------

export async function fetchProductReviews(productId: string): Promise<ProductReview[]> {
  const res = await apiFetch<{ reviews: ProductReview[] }>(
    `/api/products/${encodeURIComponent(productId)}/reviews`
  );
  return res.reviews;
}

export async function submitProductReview(params: {
  productId: string;
  userId: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
}): Promise<ProductReview> {
  const res = await apiFetch<{ review: ProductReview }>(
    `/api/products/${encodeURIComponent(params.productId)}/reviews`,
    {
      method: 'POST',
      body: JSON.stringify({
        authorName: params.authorName,
        rating: params.rating,
        title: params.title,
        comment: params.comment,
      }),
    }
  );
  return res.review;
}

// ---------- Public Concierge & Newsletter ----------

export async function submitConciergeInquiry(params: {
  name: string;
  contact: string;
  topic: string;
  message: string;
}): Promise<void> {
  await apiFetch('/api/inquiries', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export async function subscribeNewsletter(email: string, locale: Locale): Promise<void> {
  await apiFetch('/api/newsletter', {
    method: 'POST',
    body: JSON.stringify({ email, locale }),
  });
}

// ---------- Administration API (/api/admin/*) ----------

export async function fetchAdminDashboard(): Promise<AdminDashboardData> {
  return apiFetch<AdminDashboardData>('/api/admin/dashboard');
}

export async function seedCuratedCatalogToFirestore(_adminUid: string): Promise<void> {
  await apiFetch('/api/admin/catalog/seed', { method: 'POST' });
}

export async function fetchAdminProducts(): Promise<MarketplaceProduct[]> {
  const res = await apiFetch<{ products: MarketplaceProduct[] }>('/api/admin/products');
  return res.products;
}

export async function saveProductAdmin(
  product: MarketplaceProduct,
  isNew: boolean
): Promise<MarketplaceProduct> {
  const path = isNew
    ? '/api/admin/products'
    : `/api/admin/products/${encodeURIComponent(product.id)}`;
  const res = await apiFetch<{ product: MarketplaceProduct }>(path, {
    method: isNew ? 'POST' : 'PUT',
    body: JSON.stringify(product),
  });
  return res.product;
}

export async function setProductStatusAdmin(
  productId: string,
  status: 'published' | 'draft' | 'archived'
): Promise<void> {
  await apiFetch(`/api/admin/products/${encodeURIComponent(productId)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export async function deleteProductAdmin(productId: string): Promise<void> {
  await apiFetch(`/api/admin/products/${encodeURIComponent(productId)}`, {
    method: 'DELETE',
  });
}

export async function updateInventoryAdmin(
  productId: string,
  stockQuantity: number
): Promise<void> {
  await apiFetch(`/api/admin/inventory/${encodeURIComponent(productId)}`, {
    method: 'PATCH',
    body: JSON.stringify({ stockQuantity }),
  });
}

export async function saveCategoryAdmin(cat: CategoryRecord): Promise<void> {
  await apiFetch('/api/admin/categories', {
    method: 'POST',
    body: JSON.stringify(cat),
  });
}

export async function deleteCategoryAdmin(categoryId: string): Promise<void> {
  await apiFetch(`/api/admin/categories/${encodeURIComponent(categoryId)}`, {
    method: 'DELETE',
  });
}

export async function uploadAdminMedia(file: File): Promise<MediaUploadResponse> {
  const formData = new FormData();
  formData.append('file', file);
  return apiFetch<MediaUploadResponse>('/api/admin/uploads', {
    method: 'POST',
    body: formData,
  });
}

export async function fetchAllOrdersAdmin(): Promise<OrderRecord[]> {
  const res = await apiFetch<{ orders: OrderRecord[] }>('/api/admin/orders');
  return res.orders;
}

export async function updateOrderAdmin(
  orderId: string,
  updates: {
    status: OrderStatus;
    paymentStatus: PaymentStatus;
    trackingCode: string;
    carrierName: string;
    adminNote: string;
  }
): Promise<OrderRecord> {
  const res = await apiFetch<{ order: OrderRecord }>(
    `/api/admin/orders/${encodeURIComponent(orderId)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(updates),
    }
  );
  return res.order;
}

export async function fetchAllCustomersAdmin(): Promise<UserProfile[]> {
  const res = await apiFetch<{ customers: UserProfile[] }>('/api/admin/customers');
  return res.customers;
}

export async function updateCustomerStatusAdmin(
  uid: string,
  status: 'active' | 'suspended'
): Promise<UserProfile> {
  const res = await apiFetch<{ customer: UserProfile }>(
    `/api/admin/customers/${encodeURIComponent(uid)}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }
  );
  return res.customer;
}

export async function fetchCouponsAdmin(): Promise<CouponRecord[]> {
  const res = await apiFetch<{ coupons: CouponRecord[] }>('/api/admin/coupons');
  return res.coupons;
}

export async function saveCouponAdmin(coupon: CouponRecord): Promise<CouponRecord> {
  const res = await apiFetch<{ coupon: CouponRecord }>('/api/admin/coupons', {
    method: 'POST',
    body: JSON.stringify(coupon),
  });
  return res.coupon;
}

export async function deleteCouponAdmin(code: string): Promise<void> {
  await apiFetch(`/api/admin/coupons/${encodeURIComponent(code)}`, {
    method: 'DELETE',
  });
}

export async function fetchAllReviewsAdmin(): Promise<ProductReview[]> {
  const res = await apiFetch<{ reviews: ProductReview[] }>('/api/admin/reviews');
  return res.reviews;
}

export async function moderateReviewAdmin(
  reviewId: string,
  status: 'approved' | 'hidden'
): Promise<void> {
  await apiFetch(`/api/admin/reviews/${encodeURIComponent(reviewId)}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export async function fetchAdminLogs(): Promise<
  Array<{ id: number; adminEmail: string; action: string; targetType: string; targetId: string; createdAt: string }>
> {
  const res = await apiFetch<{
    logs: Array<{
      id: number;
      adminEmail: string;
      action: string;
      targetType: string;
      targetId: string;
      createdAt: string;
    }>;
  }>('/api/admin/logs');
  return res.logs;
}
