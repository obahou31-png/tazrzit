import { relations, sql } from 'drizzle-orm';
import {
  boolean,
  check,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

// 1. Users
export const users = pgTable(
  'users',
  {
    id: serial('id').primaryKey(),
    uid: text('uid').notNull().unique(),
    email: text('email').notNull().unique(),
    fullName: text('full_name').notNull().default(''),
    phone: text('phone').notNull().default(''),
    passwordHash: text('password_hash'),
    role: text('role').notNull().default('customer'), // 'customer' | 'admin'
    status: text('status').notNull().default('active'), // 'active' | 'suspended' | 'pending'
    emailVerified: boolean('email_verified').notNull().default(false),
    emailVerificationTokenHash: text('email_verification_token_hash'),
    emailVerificationExpiresAt: timestamp('email_verification_expires_at'),
    passwordResetTokenHash: text('password_reset_token_hash'),
    passwordResetExpiresAt: timestamp('password_reset_expires_at'),
    preferredLocale: text('preferred_locale').notNull().default('en'),
    newsletterOptIn: boolean('newsletter_opt_in').notNull().default(true),
    lastLoginAt: timestamp('last_login_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('idx_users_email').on(table.email),
    index('idx_users_role_status').on(table.role, table.status),
  ]
);

// Revocable server sessions (supports Remember Me, logout & admin sessions)
export const userSessions = pgTable(
  'user_sessions',
  {
    id: serial('id').primaryKey(),
    sessionId: text('session_id').notNull().unique(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    tokenHash: text('token_hash').notNull(),
    isAdminSession: boolean('is_admin_session').notNull().default(false),
    rememberMe: boolean('remember_me').notNull().default(false),
    ipAddress: text('ip_address').notNull().default(''),
    userAgent: text('user_agent').notNull().default(''),
    expiresAt: timestamp('expires_at').notNull(),
    revokedAt: timestamp('revoked_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('idx_user_sessions_user_id').on(table.userId),
    index('idx_user_sessions_expires_at').on(table.expiresAt),
  ]
);

// 2. Admins
export const admins = pgTable('admins', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  email: text('email').notNull().unique(),
  accessLevel: text('access_level').notNull().default('super_admin'), // 'super_admin' | 'manager' | 'catalog_editor'
  isActive: boolean('is_active').notNull().default(true),
  lastAdminLoginAt: timestamp('last_admin_login_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 3. Categories
export const categories = pgTable(
  'categories',
  {
    id: serial('id').primaryKey(),
    externalId: text('external_id').notNull().unique(),
    slug: text('slug').notNull().unique(),
    nameEn: text('name_en').notNull(),
    nameFr: text('name_fr').notNull(),
    nameAr: text('name_ar').notNull(),
    descriptionEn: text('description_en').notNull().default(''),
    descriptionFr: text('description_fr').notNull().default(''),
    descriptionAr: text('description_ar').notNull().default(''),
    imagePath: text('image_path').notNull().default(''),
    sortOrder: integer('sort_order').notNull().default(1),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('idx_categories_sort').on(table.sortOrder)]
);

// 4. Collections
export const collections = pgTable(
  'collections',
  {
    id: serial('id').primaryKey(),
    externalId: text('external_id').notNull().unique(),
    slug: text('slug').notNull().unique(),
    region: text('region').notNull().default(''),
    nameEn: text('name_en').notNull(),
    nameFr: text('name_fr').notNull(),
    nameAr: text('name_ar').notNull(),
    descriptionEn: text('description_en').notNull().default(''),
    descriptionFr: text('description_fr').notNull().default(''),
    descriptionAr: text('description_ar').notNull().default(''),
    imagePath: text('image_path').notNull().default(''),
    sortOrder: integer('sort_order').notNull().default(1),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('idx_collections_sort').on(table.sortOrder)]
);

// 5. Products
export const products = pgTable(
  'products',
  {
    id: serial('id').primaryKey(),
    externalId: text('external_id').notNull().unique(),
    sku: text('sku').notNull().unique(),
    slug: text('slug').notNull().unique(),
    categoryId: integer('category_id').references(() => categories.id, {
      onDelete: 'set null',
    }),
    collectionId: integer('collection_id').references(() => collections.id, {
      onDelete: 'set null',
    }),
    categorySlug: text('category_slug').notNull().default('rings'),
    collectionSlug: text('collection_slug').notNull().default('tiznit-sovereign'),
    sizingCategory: text('sizing_category').notNull().default('none'), // 'ring' | 'bracelet' | 'none'
    titleEn: text('title_en').notNull(),
    titleFr: text('title_fr').notNull(),
    titleAr: text('title_ar').notNull(),
    subtitleEn: text('subtitle_en').notNull().default(''),
    subtitleFr: text('subtitle_fr').notNull().default(''),
    subtitleAr: text('subtitle_ar').notNull().default(''),
    descriptionEn: text('description_en').notNull().default(''),
    descriptionFr: text('description_fr').notNull().default(''),
    descriptionAr: text('description_ar').notNull().default(''),
    materialsEn: text('materials_en').notNull().default('925 Sterling Silver'),
    materialsFr: text('materials_fr').notNull().default('Argent Massif 925'),
    materialsAr: text('materials_ar').notNull().default('فضة خالصة 925'),
    dimensionsEn: text('dimensions_en').notNull().default('Atelier Standard'),
    dimensionsFr: text('dimensions_fr').notNull().default('Calibre Atelier'),
    dimensionsAr: text('dimensions_ar').notNull().default('قياس المحترف'),
    originEn: text('origin_en').notNull().default('Tiznit, Morocco'),
    originFr: text('origin_fr').notNull().default('Tiznit, Maroc'),
    originAr: text('origin_ar').notNull().default('تيزنيت، المغرب'),
    craftsmanshipNoteEn: text('craftsmanship_note_en').notNull().default(''),
    craftsmanshipNoteFr: text('craftsmanship_note_fr').notNull().default(''),
    craftsmanshipNoteAr: text('craftsmanship_note_ar').notNull().default(''),
    priceMad: integer('price_mad').notNull(),
    salePriceMad: integer('sale_price_mad'),
    weightGrams: doublePrecision('weight_grams').notNull().default(0),
    status: text('status').notNull().default('published'), // 'draft' | 'published' | 'archived'
    featured: boolean('featured').notNull().default(false),
    bestSeller: boolean('best_seller').notNull().default(false),
    newArrival: boolean('new_arrival').notNull().default(false),
    defaultWideBand: boolean('default_wide_band').notNull().default(false),
    ratingAvg: doublePrecision('rating_avg').notNull().default(5),
    reviewCount: integer('review_count').notNull().default(0),
    tags: jsonb('tags').$type<string[]>().notNull().default([]),
    seoTitle: text('seo_title').notNull().default(''),
    seoDescription: text('seo_description').notNull().default(''),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('idx_products_category_slug').on(table.categorySlug),
    index('idx_products_collection_slug').on(table.collectionSlug),
    index('idx_products_status').on(table.status),
    index('idx_products_price_mad').on(table.priceMad),
    check('chk_products_price_positive', sql`${table.priceMad} > 0`),
    check(
      'chk_products_sale_valid',
      sql`${table.salePriceMad} IS NULL OR (${table.salePriceMad} > 0 AND ${table.salePriceMad} < ${table.priceMad})`
    ),
  ]
);

// 6. Product Images
export const productImages = pgTable(
  'product_images',
  {
    id: serial('id').primaryKey(),
    productId: integer('product_id')
      .references(() => products.id, { onDelete: 'cascade' })
      .notNull(),
    url: text('url').notNull(),
    altText: text('alt_text').notNull().default(''),
    isPrimary: boolean('is_primary').notNull().default(false),
    sortOrder: integer('sort_order').notNull().default(0),
    mimeType: text('mime_type').notNull().default('image/jpeg'),
    sizeBytes: integer('size_bytes').notNull().default(0),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('idx_product_images_product').on(table.productId, table.sortOrder)]
);

// 7. Product Videos
export const productVideos = pgTable(
  'product_videos',
  {
    id: serial('id').primaryKey(),
    productId: integer('product_id')
      .references(() => products.id, { onDelete: 'cascade' })
      .notNull(),
    url: text('url').notNull(),
    title: text('title').notNull().default(''),
    mimeType: text('mime_type').notNull().default('video/mp4'),
    sizeBytes: integer('size_bytes').notNull().default(0),
    isPrimary: boolean('is_primary').notNull().default(true),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('idx_product_videos_product').on(table.productId)]
);

// 8. Product 3D Models (GLB / GLTF)
export const product3dModels = pgTable(
  'product_3d_models',
  {
    id: serial('id').primaryKey(),
    productId: integer('product_id')
      .references(() => products.id, { onDelete: 'cascade' })
      .notNull(),
    url: text('url').notNull(),
    format: text('format').notNull().default('glb'), // 'glb' | 'gltf'
    mimeType: text('mime_type').notNull().default('model/gltf-binary'),
    sizeBytes: integer('size_bytes').notNull().default(0),
    isPrimary: boolean('is_primary').notNull().default(true),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('idx_product_3d_models_product').on(table.productId)]
);

// 9. Product Variants
export const productVariants = pgTable(
  'product_variants',
  {
    id: serial('id').primaryKey(),
    productId: integer('product_id')
      .references(() => products.id, { onDelete: 'cascade' })
      .notNull(),
    name: text('name').notNull(),
    skuSuffix: text('sku_suffix').notNull().default(''),
    priceDeltaMad: integer('price_delta_mad').notNull().default(0),
    stockQuantity: integer('stock_quantity').notNull().default(0),
    isDefault: boolean('is_default').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('idx_product_variants_product').on(table.productId)]
);

// 10. Inventory
export const inventory = pgTable(
  'inventory',
  {
    id: serial('id').primaryKey(),
    productId: integer('product_id')
      .references(() => products.id, { onDelete: 'cascade' })
      .notNull()
      .unique(),
    stockQuantity: integer('stock_quantity').notNull().default(0),
    reservedQuantity: integer('reserved_quantity').notNull().default(0),
    lowStockThreshold: integer('low_stock_threshold').notNull().default(3),
    inStock: boolean('in_stock').notNull().default(true),
    allowBackorder: boolean('allow_backorder').notNull().default(false),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    check('chk_inventory_stock_nonneg', sql`${table.stockQuantity} >= 0`),
    check('chk_inventory_reserved_nonneg', sql`${table.reservedQuantity} >= 0`),
  ]
);

// 11. Addresses
export const addresses = pgTable(
  'addresses',
  {
    id: serial('id').primaryKey(),
    externalId: text('external_id').notNull().unique(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    label: text('label').notNull().default('Home'),
    recipientName: text('recipient_name').notNull(),
    phone: text('phone').notNull(),
    city: text('city').notNull(),
    country: text('country').notNull().default('Morocco'),
    addressLine: text('address_line').notNull(),
    postalCode: text('postal_code').notNull().default(''),
    isDefault: boolean('is_default').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('idx_addresses_user_id').on(table.userId)]
);

// 12. Coupons
export const coupons = pgTable(
  'coupons',
  {
    id: serial('id').primaryKey(),
    code: text('code').notNull().unique(),
    discountType: text('discount_type').notNull().default('percentage'), // 'percentage' | 'fixed_mad'
    discountValue: integer('discount_value').notNull(),
    minOrderMad: integer('min_order_mad').notNull().default(0),
    maxUses: integer('max_uses'),
    usedCount: integer('used_count').notNull().default(0),
    active: boolean('active').notNull().default(true),
    startsAt: timestamp('starts_at'),
    expiresAt: timestamp('expires_at'),
    description: text('description').notNull().default(''),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [check('chk_coupon_value_positive', sql`${table.discountValue} > 0`)]
);

// 13. Shopping Carts
export const shoppingCarts = pgTable(
  'shopping_carts',
  {
    id: serial('id').primaryKey(),
    cartToken: text('cart_token').notNull().unique(),
    userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }),
    couponCode: text('coupon_code').notNull().default(''),
    status: text('status').notNull().default('active'), // 'active' | 'converted' | 'abandoned'
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('idx_shopping_carts_user_id').on(table.userId)]
);

export const cartItems = pgTable(
  'cart_items',
  {
    id: serial('id').primaryKey(),
    cartId: integer('cart_id')
      .references(() => shoppingCarts.id, { onDelete: 'cascade' })
      .notNull(),
    productId: integer('product_id')
      .references(() => products.id, { onDelete: 'cascade' })
      .notNull(),
    variant: text('variant').notNull().default('Standard'),
    sizeSummary: text('size_summary').notNull().default(''),
    quantity: integer('quantity').notNull().default(1),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('idx_cart_items_cart_id').on(table.cartId),
    check('chk_cart_item_qty_positive', sql`${table.quantity} > 0`),
  ]
);

// 14. Configurable Shipping Methods + Per-Order Shipments
export const shippingMethods = pgTable('shipping_methods', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().unique(), // 'standard_morocco' | 'express_casablanca_rabat' | 'international_dhl'
  carrierName: text('carrier_name').notNull(),
  nameEn: text('name_en').notNull(),
  nameFr: text('name_fr').notNull(),
  nameAr: text('name_ar').notNull(),
  etaEn: text('eta_en').notNull(),
  etaFr: text('eta_fr').notNull(),
  etaAr: text('eta_ar').notNull(),
  costMad: integer('cost_mad').notNull(),
  freeThresholdMad: integer('free_threshold_mad'),
  supportedCities: jsonb('supported_cities').$type<string[]>().notNull().default([]),
  isActive: boolean('is_active').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(1),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 15. Orders
export const orders = pgTable(
  'orders',
  {
    id: serial('id').primaryKey(),
    externalId: text('external_id').notNull().unique(),
    orderNumber: text('order_number').notNull().unique(),
    idempotencyKey: text('idempotency_key').unique(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'restrict' })
      .notNull(),
    customerName: text('customer_name').notNull(),
    customerEmail: text('customer_email').notNull(),
    customerPhone: text('customer_phone').notNull(),
    city: text('city').notNull(),
    addressLine: text('address_line').notNull(),
    deliveryInstructions: text('delivery_instructions').notNull().default(''),
    shippingMethod: text('shipping_method').notNull(),
    shippingCostMad: integer('shipping_cost_mad').notNull().default(0),
    paymentMethod: text('payment_method').notNull(),
    paymentStatus: text('payment_status').notNull().default('cod_pending'),
    couponCode: text('coupon_code').notNull().default(''),
    discountMad: integer('discount_mad').notNull().default(0),
    subtotalMad: integer('subtotal_mad').notNull(),
    totalMad: integer('total_mad').notNull(),
    status: text('status').notNull().default('pending'), // 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded'
    trackingCode: text('tracking_code').notNull().default(''),
    carrierName: text('carrier_name').notNull().default(''),
    adminNote: text('admin_note').notNull().default(''),
    confirmedAt: timestamp('confirmed_at'),
    shippedAt: timestamp('shipped_at'),
    deliveredAt: timestamp('delivered_at'),
    cancelledAt: timestamp('cancelled_at'),
    refundedAt: timestamp('refunded_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('idx_orders_user_id').on(table.userId),
    index('idx_orders_status').on(table.status),
    index('idx_orders_created_at').on(table.createdAt),
    check('chk_orders_total_nonneg', sql`${table.totalMad} >= 0`),
  ]
);

// 16. Order Items
export const orderItems = pgTable(
  'order_items',
  {
    id: serial('id').primaryKey(),
    orderId: integer('order_id')
      .references(() => orders.id, { onDelete: 'cascade' })
      .notNull(),
    productId: integer('product_id')
      .references(() => products.id, { onDelete: 'restrict' })
      .notNull(),
    productExternalId: text('product_external_id').notNull(),
    sku: text('sku').notNull(),
    titleSnapshot: jsonb('title_snapshot').$type<{ en: string; fr: string; ar: string; zgh?: string }>().notNull(),
    unitPriceMad: integer('unit_price_mad').notNull(),
    quantity: integer('quantity').notNull(),
    lineTotalMad: integer('line_total_mad').notNull(),
    sizeSummary: text('size_summary').notNull().default(''),
    variant: text('variant').notNull().default('Standard'),
    imagePath: text('image_path').notNull().default(''),
  },
  (table) => [
    index('idx_order_items_order_id').on(table.orderId),
    check('chk_order_items_qty_positive', sql`${table.quantity} > 0`),
  ]
);

// 17. Payments
export const payments = pgTable(
  'payments',
  {
    id: serial('id').primaryKey(),
    orderId: integer('order_id')
      .references(() => orders.id, { onDelete: 'cascade' })
      .notNull(),
    provider: text('provider').notNull(), // 'cod' | 'stripe' | 'cmi' | 'bank_wire'
    method: text('method').notNull(),
    status: text('status').notNull().default('pending'), // 'pending' | 'requires_gateway_config' | 'authorized' | 'paid' | 'failed' | 'refunded'
    amountMad: integer('amount_mad').notNull(),
    currency: text('currency').notNull().default('MAD'),
    providerTransactionId: text('provider_transaction_id').notNull().default(''),
    providerMetadata: jsonb('provider_metadata').$type<Record<string, unknown>>().notNull().default({}),
    paidAt: timestamp('paid_at'),
    refundedAt: timestamp('refunded_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('idx_payments_order_id').on(table.orderId)]
);

// 18. Shipping (Shipments per Order)
export const shipping = pgTable(
  'shipping',
  {
    id: serial('id').primaryKey(),
    orderId: integer('order_id')
      .references(() => orders.id, { onDelete: 'cascade' })
      .notNull()
      .unique(),
    shippingMethodCode: text('shipping_method_code').notNull(),
    carrierName: text('carrier_name').notNull(),
    trackingNumber: text('tracking_number').notNull().default(''),
    destinationCity: text('destination_city').notNull(),
    shippingCostMad: integer('shipping_cost_mad').notNull().default(0),
    estimatedDelivery: text('estimated_delivery').notNull().default(''),
    status: text('status').notNull().default('pending'), // 'pending' | 'label_created' | 'in_transit' | 'delivered' | 'cancelled'
    shippedAt: timestamp('shipped_at'),
    deliveredAt: timestamp('delivered_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('idx_shipping_tracking').on(table.trackingNumber)]
);

// 19. Reviews
export const reviews = pgTable(
  'reviews',
  {
    id: serial('id').primaryKey(),
    externalId: text('external_id').notNull().unique(),
    productId: integer('product_id')
      .references(() => products.id, { onDelete: 'cascade' })
      .notNull(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    authorName: text('author_name').notNull(),
    rating: integer('rating').notNull(),
    title: text('title').notNull(),
    comment: text('comment').notNull(),
    status: text('status').notNull().default('approved'), // 'approved' | 'pending' | 'hidden'
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('idx_reviews_product_status').on(table.productId, table.status),
    check('chk_reviews_rating_range', sql`${table.rating} >= 1 AND ${table.rating} <= 5`),
  ]
);

// 20. Wishlists
export const wishlists = pgTable(
  'wishlists',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    productId: integer('product_id')
      .references(() => products.id, { onDelete: 'cascade' })
      .notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('uidx_wishlist_user_product').on(table.userId, table.productId)]
);

// 21. Notifications
export const notifications = pgTable(
  'notifications',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }),
    audience: text('audience').notNull().default('customer'), // 'customer' | 'admin'
    type: text('type').notNull(),
    title: text('title').notNull(),
    message: text('message').notNull(),
    isRead: boolean('is_read').notNull().default(false),
    metadata: jsonb('metadata').$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('idx_notifications_user_audience').on(table.userId, table.audience, table.isRead)]
);

// 22. Newsletter Subscribers
export const newsletterSubscribers = pgTable('newsletter_subscribers', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  locale: text('locale').notNull().default('en'),
  status: text('status').notNull().default('subscribed'), // 'subscribed' | 'unsubscribed'
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Concierge Inquiries
export const conciergeInquiries = pgTable('concierge_inquiries', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
  name: text('name').notNull(),
  contact: text('contact').notNull(),
  topic: text('topic').notNull(),
  message: text('message').notNull(),
  status: text('status').notNull().default('new'), // 'new' | 'responded' | 'closed'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 23. Admin Activity Logs
export const adminActivityLogs = pgTable(
  'admin_activity_logs',
  {
    id: serial('id').primaryKey(),
    adminUserId: integer('admin_user_id').references(() => users.id, { onDelete: 'set null' }),
    adminEmail: text('admin_email').notNull(),
    action: text('action').notNull(),
    targetType: text('target_type').notNull(),
    targetId: text('target_id').notNull().default(''),
    details: jsonb('details').$type<Record<string, unknown>>().notNull().default({}),
    ipAddress: text('ip_address').notNull().default(''),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('idx_admin_logs_created_at').on(table.createdAt)]
);

// 24. Website Settings
export const websiteSettings = pgTable('website_settings', {
  id: serial('id').primaryKey(),
  settingKey: text('setting_key').notNull().unique(),
  value: jsonb('value').$type<unknown>().notNull(),
  description: text('description').notNull().default(''),
  updatedByEmail: text('updated_by_email').notNull().default(''),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// --- Drizzle ORM Relationships ---
export const usersRelations = relations(users, ({ one, many }) => ({
  adminRecord: one(admins, {
    fields: [users.id],
    references: [admins.userId],
  }),
  sessions: many(userSessions),
  addresses: many(addresses),
  orders: many(orders),
  reviews: many(reviews),
  wishlists: many(wishlists),
  carts: many(shoppingCarts),
  notifications: many(notifications),
}));

export const adminsRelations = relations(admins, ({ one }) => ({
  user: one(users, {
    fields: [admins.userId],
    references: [users.id],
  }),
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));

export const collectionsRelations = relations(collections, ({ many }) => ({
  products: many(products),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
  collection: one(collections, {
    fields: [products.collectionId],
    references: [collections.id],
  }),
  inventory: one(inventory, {
    fields: [products.id],
    references: [inventory.productId],
  }),
  images: many(productImages),
  videos: many(productVideos),
  models3d: many(product3dModels),
  variants: many(productVariants),
  reviews: many(reviews),
}));

export const productImagesRelations = relations(productImages, ({ one }) => ({
  product: one(products, {
    fields: [productImages.productId],
    references: [products.id],
  }),
}));

export const productVideosRelations = relations(productVideos, ({ one }) => ({
  product: one(products, {
    fields: [productVideos.productId],
    references: [products.id],
  }),
}));

export const product3dModelsRelations = relations(product3dModels, ({ one }) => ({
  product: one(products, {
    fields: [product3dModels.productId],
    references: [products.id],
  }),
}));

export const productVariantsRelations = relations(productVariants, ({ one }) => ({
  product: one(products, {
    fields: [productVariants.productId],
    references: [products.id],
  }),
}));

export const inventoryRelations = relations(inventory, ({ one }) => ({
  product: one(products, {
    fields: [inventory.productId],
    references: [products.id],
  }),
}));

export const shoppingCartsRelations = relations(shoppingCarts, ({ one, many }) => ({
  user: one(users, {
    fields: [shoppingCarts.userId],
    references: [users.id],
  }),
  items: many(cartItems),
}));

export const cartItemsRelations = relations(cartItems, ({ one }) => ({
  cart: one(shoppingCarts, {
    fields: [cartItems.cartId],
    references: [shoppingCarts.id],
  }),
  product: one(products, {
    fields: [cartItems.productId],
    references: [products.id],
  }),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, {
    fields: [orders.userId],
    references: [users.id],
  }),
  items: many(orderItems),
  payments: many(payments),
  shipment: one(shipping, {
    fields: [orders.id],
    references: [shipping.orderId],
  }),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id],
  }),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  order: one(orders, {
    fields: [payments.orderId],
    references: [orders.id],
  }),
}));

export const shippingRelations = relations(shipping, ({ one }) => ({
  order: one(orders, {
    fields: [shipping.orderId],
    references: [orders.id],
  }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  product: one(products, {
    fields: [reviews.productId],
    references: [products.id],
  }),
  user: one(users, {
    fields: [reviews.userId],
    references: [users.id],
  }),
}));

export const wishlistsRelations = relations(wishlists, ({ one }) => ({
  user: one(users, {
    fields: [wishlists.userId],
    references: [users.id],
  }),
  product: one(products, {
    fields: [wishlists.productId],
    references: [products.id],
  }),
}));
