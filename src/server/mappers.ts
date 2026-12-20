import type {
  CategoryRecord,
  CollectionRecord,
  CouponRecord,
  MarketplaceProduct,
  OrderItemSnapshot,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  ProductReview,
  ProductSizingCategory,
  ShippingMethod,
  UserAddress,
  UserProfile,
} from '../types/marketplace.ts';
import type { Locale } from '../types/sizing.ts';
import {
  resolveCategoryZgh,
  resolveCollectionZgh,
  resolveProductZgh,
} from '../data/tamazightCatalog.ts';

export interface ProductDbBundle {
  product: {
    id: number;
    externalId: string;
    sku: string;
    slug: string;
    categorySlug: string;
    collectionSlug: string;
    sizingCategory: string;
    titleEn: string;
    titleFr: string;
    titleAr: string;
    subtitleEn: string;
    subtitleFr: string;
    subtitleAr: string;
    descriptionEn: string;
    descriptionFr: string;
    descriptionAr: string;
    materialsEn: string;
    materialsFr: string;
    materialsAr: string;
    dimensionsEn: string;
    dimensionsFr: string;
    dimensionsAr: string;
    originEn: string;
    originFr: string;
    originAr: string;
    craftsmanshipNoteEn: string;
    craftsmanshipNoteFr: string;
    craftsmanshipNoteAr: string;
    priceMad: number;
    salePriceMad: number | null;
    weightGrams: number;
    status: string;
    featured: boolean;
    bestSeller: boolean;
    newArrival: boolean;
    defaultWideBand: boolean;
    ratingAvg: number;
    reviewCount: number;
    tags: string[];
    seoTitle: string;
    seoDescription: string;
    createdAt: Date;
    updatedAt: Date;
  };
  images: Array<{ url: string; sortOrder: number; isPrimary: boolean }>;
  videos: Array<{ url: string; isPrimary: boolean }>;
  models3d: Array<{ url: string; isPrimary: boolean }>;
  variants: Array<{ name: string; stockQuantity: number; isDefault: boolean }>;
  inventory: { stockQuantity: number; inStock: boolean } | null;
}

export function mapProductRowToMarketplace(bundle: ProductDbBundle): MarketplaceProduct & { status?: string } {
  const { product, images, videos, models3d, variants, inventory } = bundle;
  const sortedImages = [...images]
    .sort((a, b) => (a.isPrimary === b.isPrimary ? a.sortOrder - b.sortOrder : a.isPrimary ? -1 : 1))
    .map((img) => img.url);
  const primaryVideo = videos.find((v) => v.isPrimary)?.url || videos[0]?.url || '';
  const primary3d = models3d.find((m) => m.isPrimary)?.url || models3d[0]?.url || '';
  const stockQty = inventory ? inventory.stockQuantity : 0;
  const inStock = inventory ? Boolean(inventory.inStock && stockQty > 0) : false;

  const sizingCategory: ProductSizingCategory =
    product.sizingCategory === 'ring' || product.sizingCategory === 'bracelet'
      ? product.sizingCategory
      : 'none';

  const zgh = resolveProductZgh(product.externalId, {
    title: product.titleEn,
    subtitle: product.subtitleEn,
    description: product.descriptionEn,
    silverPurity: product.materialsEn,
    dimensionsSummary: product.dimensionsEn,
    origin: product.originEn,
    craftsmanshipNote: product.craftsmanshipNoteEn,
  });

  return {
    id: product.externalId,
    sku: product.sku,
    slug: product.slug,
    categorySlug: product.categorySlug,
    collectionSlug: product.collectionSlug,
    sizingCategory,
    title: {
      en: product.titleEn,
      fr: product.titleFr,
      ar: product.titleAr,
      zgh: zgh.title,
    },
    subtitle: {
      en: product.subtitleEn,
      fr: product.subtitleFr,
      ar: product.subtitleAr,
      zgh: zgh.subtitle,
    },
    description: {
      en: product.descriptionEn,
      fr: product.descriptionFr,
      ar: product.descriptionAr,
      zgh: zgh.description,
    },
    silverPurity: {
      en: product.materialsEn,
      fr: product.materialsFr,
      ar: product.materialsAr,
      zgh: zgh.silverPurity,
    },
    dimensionsSummary: {
      en: product.dimensionsEn,
      fr: product.dimensionsFr,
      ar: product.dimensionsAr,
      zgh: zgh.dimensionsSummary,
    },
    origin: {
      en: product.originEn,
      fr: product.originFr,
      ar: product.originAr,
      zgh: zgh.origin,
    },
    craftsmanshipNote: {
      en: product.craftsmanshipNoteEn,
      fr: product.craftsmanshipNoteFr,
      ar: product.craftsmanshipNoteAr,
      zgh: zgh.craftsmanshipNote,
    },
    priceMad: product.priceMad,
    salePriceMad: product.salePriceMad ?? undefined,
    stockQuantity: stockQty,
    inStock,
    featured: product.featured,
    bestSeller: product.bestSeller,
    newArrival: product.newArrival,
    weightGrams: product.weightGrams,
    ratingAvg: product.ratingAvg,
    reviewCount: product.reviewCount,
    images: sortedImages,
    videoUrl: primaryVideo,
    model3dUrl: primary3d,
    tags: Array.isArray(product.tags) ? product.tags : [],
    variants: variants.map((v) => v.name),
    defaultWideBand: product.defaultWideBand,
    seoTitle: product.seoTitle,
    seoDescription: product.seoDescription,
    status: product.status,
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
  };
}

export function mapCategoryRow(row: {
  externalId: string;
  slug: string;
  nameEn: string;
  nameFr: string;
  nameAr: string;
  descriptionEn: string;
  descriptionFr: string;
  descriptionAr: string;
  imagePath: string;
  sortOrder: number;
}): CategoryRecord {
  const zgh = resolveCategoryZgh(row.slug, row.nameEn, row.descriptionEn);
  return {
    id: row.externalId,
    slug: row.slug,
    name: { en: row.nameEn, fr: row.nameFr, ar: row.nameAr, zgh: zgh.name },
    description: { en: row.descriptionEn, fr: row.descriptionFr, ar: row.descriptionAr, zgh: zgh.description },
    imagePath: row.imagePath,
    sortOrder: row.sortOrder,
  };
}

export function mapCollectionRow(row: {
  externalId: string;
  slug: string;
  region: string;
  nameEn: string;
  nameFr: string;
  nameAr: string;
  descriptionEn: string;
  descriptionFr: string;
  descriptionAr: string;
  imagePath: string;
  sortOrder: number;
}): CollectionRecord {
  const zgh = resolveCollectionZgh(row.slug, row.nameEn, row.descriptionEn);
  return {
    id: row.externalId,
    slug: row.slug,
    region: row.region,
    name: { en: row.nameEn, fr: row.nameFr, ar: row.nameAr, zgh: zgh.name },
    description: { en: row.descriptionEn, fr: row.descriptionFr, ar: row.descriptionAr, zgh: zgh.description },
    imagePath: row.imagePath,
    sortOrder: row.sortOrder,
  };
}

export function mapUserRow(row: {
  id: number;
  uid: string;
  email: string;
  fullName: string;
  phone: string;
  preferredLocale: string;
  newsletterOptIn: boolean;
  role: string;
  status: string;
  emailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}): UserProfile & { dbId: number; accountStatus: string; emailVerified: boolean } {
  const locale: Locale =
    row.preferredLocale === 'fr' || row.preferredLocale === 'ar' || row.preferredLocale === 'zgh'
      ? row.preferredLocale
      : 'en';
  return {
    dbId: row.id,
    uid: row.uid,
    email: row.email,
    fullName: row.fullName,
    phone: row.phone,
    preferredLocale: locale,
    newsletterOptIn: row.newsletterOptIn,
    role: row.role === 'admin' ? 'admin' : 'customer',
    accountStatus: row.status,
    emailVerified: row.emailVerified,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function mapAddressRow(
  row: {
    externalId: string;
    label: string;
    recipientName: string;
    phone: string;
    city: string;
    addressLine: string;
    isDefault: boolean;
    createdAt: Date;
    updatedAt: Date;
  },
  userUid: string
): UserAddress {
  return {
    id: row.externalId,
    userId: userUid,
    label: row.label,
    recipientName: row.recipientName,
    phone: row.phone,
    city: row.city,
    addressLine: row.addressLine,
    isDefault: row.isDefault,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function mapCouponRow(row: {
  code: string;
  discountType: string;
  discountValue: number;
  minOrderMad: number;
  active: boolean;
  description: string;
}): CouponRecord {
  return {
    code: row.code,
    discountType: row.discountType === 'fixed_mad' ? 'fixed_mad' : 'percentage',
    discountValue: row.discountValue,
    minOrderMad: row.minOrderMad,
    active: row.active,
    description: row.description,
  };
}

export function mapReviewRow(
  row: {
    externalId: string;
    authorName: string;
    rating: number;
    title: string;
    comment: string;
    status: string;
    createdAt: Date;
    updatedAt: Date;
  },
  productExternalId: string,
  userUid: string
): ProductReview {
  return {
    id: row.externalId,
    productId: productExternalId,
    userId: userUid,
    authorName: row.authorName,
    rating: row.rating,
    title: row.title,
    comment: row.comment,
    status:
      row.status === 'hidden'
        ? 'hidden'
        : row.status === 'pending'
          ? 'pending'
          : 'approved',
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function normalizeOrderStatus(raw: string): OrderStatus {
  switch (raw) {
    case 'pending_confirmation':
    case 'pending':
      return 'pending_confirmation';
    case 'confirmed':
    case 'processing':
    case 'crafting':
      return 'crafting';
    case 'shipped':
      return 'shipped';
    case 'delivered':
      return 'delivered';
    case 'cancelled':
      return 'cancelled';
    case 'refunded':
      return 'refunded';
    default:
      return 'pending_confirmation';
  }
}

export function toDbOrderStatus(raw: string): string {
  switch (raw) {
    case 'pending_confirmation':
    case 'pending':
      return 'pending';
    case 'confirmed':
      return 'confirmed';
    case 'crafting':
    case 'processing':
      return 'processing';
    case 'shipped':
      return 'shipped';
    case 'delivered':
      return 'delivered';
    case 'cancelled':
      return 'cancelled';
    case 'refunded':
      return 'refunded';
    default:
      return 'pending';
  }
}

export function mapOrderRow(
  row: {
    externalId: string;
    orderNumber: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    city: string;
    addressLine: string;
    deliveryInstructions: string;
    shippingMethod: string;
    shippingCostMad: number;
    paymentMethod: string;
    paymentStatus: string;
    couponCode: string;
    discountMad: number;
    subtotalMad: number;
    totalMad: number;
    status: string;
    trackingCode: string;
    carrierName: string;
    adminNote: string;
    createdAt: Date;
    updatedAt: Date;
  },
  userUid: string,
  items: Array<{
    productExternalId: string;
    sku: string;
    titleSnapshot: { en: string; fr: string; ar: string; zgh?: string };
    unitPriceMad: number;
    quantity: number;
    sizeSummary: string;
    variant: string;
    imagePath: string;
  }>
): OrderRecord & { backendStatus: string } {
  const mappedItems: OrderItemSnapshot[] = items.map((it) => {
    const zghFallback = resolveProductZgh(it.productExternalId, {
      title: it.titleSnapshot.en,
      subtitle: '',
      description: '',
      silverPurity: '',
      dimensionsSummary: '',
      origin: '',
      craftsmanshipNote: '',
    });
    return {
      productId: it.productExternalId,
      sku: it.sku,
      title: {
        ...it.titleSnapshot,
        zgh: it.titleSnapshot.zgh || zghFallback.title,
      },
      unitPriceMad: it.unitPriceMad,
      quantity: it.quantity,
      sizeSummary: it.sizeSummary,
      variant: it.variant,
      imagePath: it.imagePath,
    };
  });

  return {
    id: row.externalId,
    orderNumber: row.orderNumber,
    userId: userUid,
    customerName: row.customerName,
    customerEmail: row.customerEmail,
    customerPhone: row.customerPhone,
    city: row.city,
    addressLine: row.addressLine,
    deliveryInstructions: row.deliveryInstructions,
    shippingMethod: row.shippingMethod as ShippingMethod,
    shippingCostMad: row.shippingCostMad,
    paymentMethod: row.paymentMethod as PaymentMethod,
    paymentStatus: row.paymentStatus as PaymentStatus,
    couponCode: row.couponCode,
    discountMad: row.discountMad,
    subtotalMad: row.subtotalMad,
    totalMad: row.totalMad,
    status: normalizeOrderStatus(row.status),
    backendStatus: row.status,
    trackingCode: row.trackingCode,
    carrierName: row.carrierName,
    adminNote: row.adminNote,
    items: mappedItems,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}
