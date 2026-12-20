import { LocalizedText, Locale } from './sizing';

export type PageRoute =
  | 'shop'
  | 'home'
  | 'categories'
  | 'collections'
  | 'about'
  | 'contact'
  | 'product'
  | 'auth'
  | 'checkout'
  | 'dashboard'
  | 'admin'
  | 'not-found';

export type ProductSizingCategory = 'ring' | 'bracelet' | 'none';

export type SortOption =
  | 'featured'
  | 'price_asc'
  | 'price_desc'
  | 'rating_desc'
  | 'newest';

export interface MarketplaceProduct {
  id: string;
  sku: string;
  slug: string;
  categorySlug: string;
  collectionSlug: string;
  sizingCategory: ProductSizingCategory;
  title: LocalizedText;
  subtitle: LocalizedText;
  description: LocalizedText;
  silverPurity: LocalizedText;
  dimensionsSummary: LocalizedText;
  origin: LocalizedText;
  craftsmanshipNote: LocalizedText;
  priceMad: number;
  salePriceMad?: number;
  stockQuantity: number;
  inStock: boolean;
  featured: boolean;
  bestSeller: boolean;
  newArrival: boolean;
  weightGrams: number;
  ratingAvg: number;
  reviewCount: number;
  images: string[];
  videoUrl: string;
  model3dUrl: string;
  tags: string[];
  variants: string[];
  defaultWideBand: boolean;
  seoTitle: string;
  seoDescription: string;
  status?: 'published' | 'draft' | 'archived' | string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AuthenticatedUser {
  uid: string;
  displayName: string | null;
  email: string | null;
  phone?: string;
  emailVerified: boolean;
  role: 'customer' | 'admin';
  accountStatus?: 'active' | 'suspended' | string;
  preferredLocale?: Locale;
  newsletterOptIn?: boolean;
  authSource?: 'session' | 'firebase';
}

export interface CategoryRecord {
  id: string;
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
  imagePath: string;
  sortOrder: number;
}

export interface CollectionRecord {
  id: string;
  slug: string;
  region: string;
  name: LocalizedText;
  description: LocalizedText;
  imagePath: string;
  sortOrder: number;
}

export interface ProductReview {
  id: string;
  productId: string;
  userId: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  status: 'approved' | 'pending' | 'hidden';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CouponRecord {
  code: string;
  discountType: 'percentage' | 'fixed_mad';
  discountValue: number;
  minOrderMad: number;
  active: boolean;
  description: string;
}

export type ShippingMethod =
  | 'standard_morocco'
  | 'express_casablanca_rabat'
  | 'international_dhl';

export type PaymentMethod =
  | 'cash_on_delivery'
  | 'bank_card_gateway'
  | 'international_wire';

export type PaymentStatus =
  | 'cod_pending'
  | 'gateway_unconfigured_pending'
  | 'paid'
  | 'refunded';

export type OrderStatus =
  | 'pending_confirmation'
  | 'crafting'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'refunded';

export interface OrderItemSnapshot {
  productId: string;
  sku: string;
  title: LocalizedText;
  unitPriceMad: number;
  quantity: number;
  sizeSummary: string;
  variant: string;
  imagePath: string;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  city: string;
  addressLine: string;
  deliveryInstructions: string;
  shippingMethod: ShippingMethod;
  shippingCostMad: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  couponCode: string;
  discountMad: number;
  subtotalMad: number;
  totalMad: number;
  status: OrderStatus;
  backendStatus?: string;
  trackingCode: string;
  carrierName: string;
  adminNote: string;
  items: OrderItemSnapshot[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserProfile {
  uid: string;
  email: string;
  fullName: string;
  phone: string;
  preferredLocale: Locale;
  newsletterOptIn: boolean;
  role: 'customer' | 'admin';
  accountStatus?: string;
  emailVerified?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserAddress {
  id: string;
  userId: string;
  label: string;
  recipientName: string;
  phone: string;
  city: string;
  addressLine: string;
  isDefault: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CartBagItem {
  itemId?: number;
  productId: string;
  sku: string;
  title: LocalizedText;
  priceMad: number;
  imagePath: string;
  sizeSummary: string;
  variant: string;
  sizingCategory: ProductSizingCategory;
  quantity: number;
  availableStock?: number;
}

export interface PaymentGatewayConfig {
  codEnabled: boolean;
  wireEnabled: boolean;
  stripeEnabled?: boolean;
  cmiEnabled?: boolean;
  bankCardGatewayConfigured: boolean;
  gatewayProvider: string | null;
}

export interface MediaUploadResponse {
  url: string;
  mediaType: 'image' | 'video' | 'model3d';
  sizeBytes: number;
  originalName: string;
}

export interface AdminDashboardData {
  stats: {
    grossRevenueMad: number;
    paidRevenueMad: number;
    totalOrders: number;
    pendingOrders: number;
    statusCounts: Record<string, number>;
    totalCustomers: number;
    activeCustomers: number;
    totalProducts: number;
    publishedProducts: number;
    lowStockCount: number;
  };
  lowStockItems: Array<{
    externalId: string;
    sku: string;
    titleEn: string;
    stockQuantity: number;
    lowStockThreshold: number;
  }>;
  recentLogs: Array<{
    id: number;
    adminEmail: string;
    action: string;
    targetType: string;
    targetId: string;
    createdAt: string;
  }>;
  notifications: Array<{
    id: number;
    type: string;
    title: string;
    message: string;
    isRead: boolean;
    createdAt: string;
  }>;
}

