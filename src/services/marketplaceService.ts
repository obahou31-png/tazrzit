import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  CURATED_CATALOG_PRODUCTS,
  CURATED_CATEGORIES,
  CURATED_COLLECTIONS,
  CURATED_COUPONS,
} from '../data/catalogSeed';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import {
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
  UserAddress,
  UserProfile,
} from '../types/marketplace';
import { Locale } from '../types/sizing';

function cleanId(raw: string, fallbackPrefix = 'item'): string {
  const sanitized = raw.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 80);
  return sanitized.length >= 2 ? sanitized : `${fallbackPrefix}_${Date.now()}`;
}

export async function fetchCatalogData(): Promise<{
  products: MarketplaceProduct[];
  categories: CategoryRecord[];
  collections: CollectionRecord[];
  fromFirestore: boolean;
}> {
  try {
    const [prodSnap, catSnap, colSnap] = await Promise.all([
      getDocs(query(collection(db, 'products'), limit(80))),
      getDocs(query(collection(db, 'categories'), orderBy('sortOrder', 'asc'), limit(40))),
      getDocs(query(collection(db, 'collections'), orderBy('sortOrder', 'asc'), limit(40))),
    ]);

    const products = prodSnap.docs.map((d) => d.data() as MarketplaceProduct);
    const categories = catSnap.docs.map((d) => d.data() as CategoryRecord);
    const collections = colSnap.docs.map((d) => d.data() as CollectionRecord);

    if (products.length === 0) {
      return {
        products: CURATED_CATALOG_PRODUCTS,
        categories: categories.length > 0 ? categories : CURATED_CATEGORIES,
        collections: collections.length > 0 ? collections : CURATED_COLLECTIONS,
        fromFirestore: false,
      };
    }

    const hasAnyPdfProduct = products.some((p) => p.id.startsWith('pdf-'));
    const mergedProducts = hasAnyPdfProduct
      ? products
      : [
          ...products,
          ...CURATED_CATALOG_PRODUCTS.filter(
            (p) => p.id.startsWith('pdf-') && !products.some((existing) => existing.id === p.id)
          ),
        ];

    return {
      products: mergedProducts,
      categories: categories.length > 0 ? categories : CURATED_CATEGORIES,
      collections: collections.length > 0 ? collections : CURATED_COLLECTIONS,
      fromFirestore: true,
    };
  } catch (error) {
    console.warn('Using bundled catalog fallback while Firestore initializes:', error);
    return {
      products: CURATED_CATALOG_PRODUCTS,
      categories: CURATED_CATEGORIES,
      collections: CURATED_COLLECTIONS,
      fromFirestore: false,
    };
  }
}

export async function seedCuratedCatalogToFirestore(adminUid: string): Promise<void> {
  try {
    const batch = writeBatch(db);
    for (const cat of CURATED_CATEGORIES) {
      batch.set(doc(db, 'categories', cat.id), {
        ...cat,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const col of CURATED_COLLECTIONS) {
      batch.set(doc(db, 'collections', col.id), {
        ...col,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const coupon of CURATED_COUPONS) {
      batch.set(doc(db, 'coupons', coupon.code), {
        ...coupon,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const prod of CURATED_CATALOG_PRODUCTS) {
      batch.set(doc(db, 'products', prod.id), {
        ...prod,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    batch.set(doc(db, 'meta', 'catalog_seed'), {
      seeded: true,
      seededBy: adminUid.slice(0, 128),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'products/seed');
  }
}

export async function saveProductAdmin(
  product: MarketplaceProduct,
  isNew: boolean
): Promise<void> {
  const id = cleanId(product.id || product.slug, 'prod');
  const docRef = doc(db, 'products', id);
  const payload: Record<string, unknown> = {
    id,
    sku: product.sku.trim().slice(0, 40),
    slug: cleanId(product.slug || id, 'slug'),
    categorySlug: cleanId(product.categorySlug, 'rings'),
    collectionSlug: cleanId(product.collectionSlug, 'tiznit-sovereign'),
    sizingCategory: product.sizingCategory,
    title: {
      en: product.title.en.slice(0, 160),
      fr: (product.title.fr || product.title.en).slice(0, 160),
      ar: (product.title.ar || product.title.en).slice(0, 160),
    },
    subtitle: {
      en: product.subtitle.en.slice(0, 220),
      fr: (product.subtitle.fr || product.subtitle.en).slice(0, 220),
      ar: (product.subtitle.ar || product.subtitle.en).slice(0, 220),
    },
    description: {
      en: product.description.en.slice(0, 3000),
      fr: (product.description.fr || product.description.en).slice(0, 3000),
      ar: (product.description.ar || product.description.en).slice(0, 3000),
    },
    silverPurity: {
      en: product.silverPurity.en.slice(0, 120),
      fr: (product.silverPurity.fr || product.silverPurity.en).slice(0, 120),
      ar: (product.silverPurity.ar || product.silverPurity.en).slice(0, 120),
    },
    dimensionsSummary: {
      en: product.dimensionsSummary.en.slice(0, 200),
      fr: (product.dimensionsSummary.fr || product.dimensionsSummary.en).slice(0, 200),
      ar: (product.dimensionsSummary.ar || product.dimensionsSummary.en).slice(0, 200),
    },
    origin: {
      en: product.origin.en.slice(0, 120),
      fr: (product.origin.fr || product.origin.en).slice(0, 120),
      ar: (product.origin.ar || product.origin.en).slice(0, 120),
    },
    craftsmanshipNote: {
      en: product.craftsmanshipNote.en.slice(0, 1500),
      fr: (product.craftsmanshipNote.fr || product.craftsmanshipNote.en).slice(0, 1500),
      ar: (product.craftsmanshipNote.ar || product.craftsmanshipNote.en).slice(0, 1500),
    },
    priceMad: Math.max(1, Math.min(250000, Number(product.priceMad) || 1000)),
    stockQuantity: Math.max(0, Math.min(10000, Math.floor(Number(product.stockQuantity) || 0))),
    inStock: Boolean(product.inStock && Number(product.stockQuantity) > 0),
    featured: Boolean(product.featured),
    bestSeller: Boolean(product.bestSeller),
    newArrival: Boolean(product.newArrival),
    weightGrams: Math.max(0, Math.min(5000, Number(product.weightGrams) || 0)),
    ratingAvg: Math.max(0, Math.min(5, Number(product.ratingAvg) || 5)),
    reviewCount: Math.max(0, Math.min(100000, Math.floor(Number(product.reviewCount) || 0))),
    images: product.images.filter(Boolean).slice(0, 10).map((s) => s.slice(0, 500)),
    videoUrl: (product.videoUrl || '').trim().slice(0, 500),
    model3dUrl: (product.model3dUrl || '').trim().slice(0, 500),
    tags: product.tags.filter(Boolean).slice(0, 12).map((s) => s.slice(0, 40)),
    variants: product.variants.filter(Boolean).slice(0, 12).map((s) => s.slice(0, 80)),
    defaultWideBand: Boolean(product.defaultWideBand),
    seoTitle: (product.seoTitle || product.title.en).slice(0, 160),
    seoDescription: (product.seoDescription || product.subtitle.en).slice(0, 320),
    updatedAt: serverTimestamp(),
  };

  if (
    typeof product.salePriceMad === 'number' &&
    product.salePriceMad > 0 &&
    product.salePriceMad < (payload.priceMad as number)
  ) {
    payload.salePriceMad = product.salePriceMad;
  }

  try {
    if (isNew) {
      payload.createdAt = serverTimestamp();
      await setDoc(docRef, payload);
    } else {
      const existingSnap = await getDoc(docRef);
      if (existingSnap.exists()) {
        payload.createdAt = existingSnap.data().createdAt;
        await setDoc(docRef, payload);
      } else {
        payload.createdAt = serverTimestamp();
        await setDoc(docRef, payload);
      }
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, `products/${id}`);
  }
}

export async function deleteProductAdmin(productId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'products', cleanId(productId)));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
  }
}

export async function saveCategoryAdmin(cat: CategoryRecord): Promise<void> {
  const id = cleanId(cat.id || cat.slug, 'cat');
  const docRef = doc(db, 'categories', id);
  try {
    const snap = await getDoc(docRef);
    await setDoc(docRef, {
      id,
      slug: cleanId(cat.slug, 'cat'),
      name: {
        en: cat.name.en.slice(0, 120),
        fr: (cat.name.fr || cat.name.en).slice(0, 120),
        ar: (cat.name.ar || cat.name.en).slice(0, 120),
      },
      description: {
        en: cat.description.en.slice(0, 600),
        fr: (cat.description.fr || cat.description.en).slice(0, 600),
        ar: (cat.description.ar || cat.description.en).slice(0, 600),
      },
      imagePath: (cat.imagePath || '').slice(0, 500),
      sortOrder: Math.max(0, Math.min(1000, Number(cat.sortOrder) || 1)),
      createdAt: snap.exists() ? snap.data().createdAt : serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `categories/${id}`);
  }
}

export async function deleteCategoryAdmin(categoryId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'categories', cleanId(categoryId)));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `categories/${categoryId}`);
  }
}

export async function uploadAdminMedia(file: File): Promise<MediaUploadResponse> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Authentication required for media upload.');
  }
  const token = await user.getIdToken();
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch('/api/uploads', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const errBody = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(errBody.error || 'Upload rejected by server.');
  }
  return (await response.json()) as MediaUploadResponse;
}

export async function fetchProductReviews(productId: string): Promise<ProductReview[]> {
  try {
    const q = query(
      collection(db, 'reviews'),
      where('productId', '==', cleanId(productId)),
      where('status', '==', 'approved'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ProductReview);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'reviews');
  }
}

export async function submitProductReview(params: {
  productId: string;
  userId: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
}): Promise<ProductReview> {
  const reviewId = cleanId(`rev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`, 'rev');
  const payload = {
    id: reviewId,
    productId: cleanId(params.productId),
    userId: cleanId(params.userId),
    authorName: params.authorName.trim().slice(0, 100) || 'Collector',
    rating: Math.max(1, Math.min(5, Math.round(params.rating))),
    title: params.title.trim().slice(0, 160),
    comment: params.comment.trim().slice(0, 1500),
    status: 'approved' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'reviews', reviewId), payload);
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `reviews/${reviewId}`);
  }
}

export async function fetchAllReviewsAdmin(): Promise<ProductReview[]> {
  try {
    const snap = await getDocs(query(collection(db, 'reviews'), limit(100)));
    return snap.docs.map((d) => d.data() as ProductReview);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'reviews');
  }
}

export async function moderateReviewAdmin(
  reviewId: string,
  status: 'approved' | 'hidden'
): Promise<void> {
  try {
    await updateDoc(doc(db, 'reviews', cleanId(reviewId)), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reviews/${reviewId}`);
  }
}

export async function validateCouponCode(rawCode: string): Promise<CouponRecord | null> {
  const code = rawCode.trim().toUpperCase().replace(/[^A-Z0-9_\-]/g, '');
  if (code.length < 3 || code.length > 32) return null;

  try {
    const snap = await getDoc(doc(db, 'coupons', code));
    if (snap.exists()) {
      const data = snap.data() as CouponRecord;
      return data.active ? data : null;
    }
  } catch (error) {
    console.warn('Coupon Firestore lookup fallback:', error);
  }
  const bundled = CURATED_COUPONS.find((c) => c.code === code && c.active);
  return bundled ?? null;
}

export async function fetchCouponsAdmin(): Promise<CouponRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'coupons'), limit(50)));
    return snap.docs.map((d) => d.data() as CouponRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'coupons');
  }
}

export async function saveCouponAdmin(coupon: CouponRecord): Promise<void> {
  const code = coupon.code.trim().toUpperCase().replace(/[^A-Z0-9_\-]/g, '').slice(0, 32);
  try {
    const ref = doc(db, 'coupons', code);
    const snap = await getDoc(ref);
    await setDoc(ref, {
      code,
      discountType: coupon.discountType,
      discountValue: Math.max(1, Math.min(50000, Number(coupon.discountValue) || 10)),
      minOrderMad: Math.max(0, Math.min(500000, Number(coupon.minOrderMad) || 0)),
      active: Boolean(coupon.active),
      description: coupon.description.slice(0, 240),
      createdAt: snap.exists() ? snap.data().createdAt : serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `coupons/${code}`);
  }
}

export async function deleteCouponAdmin(code: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'coupons', code));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `coupons/${code}`);
  }
}

export async function createOrder(
  orderInput: Omit<OrderRecord, 'id' | 'orderNumber' | 'trackingCode' | 'adminNote' | 'createdAt' | 'updatedAt'>
): Promise<OrderRecord> {
  const id = cleanId(`ord_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`, 'ord');
  const orderNumber = `TZ-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
  const payload: OrderRecord = {
    ...orderInput,
    id,
    orderNumber,
    status: 'pending_confirmation',
    trackingCode: '',
    adminNote: '',
    customerName: orderInput.customerName.trim().slice(0, 120),
    customerEmail: orderInput.customerEmail.trim().slice(0, 160),
    customerPhone: orderInput.customerPhone.trim().slice(0, 40),
    city: orderInput.city.trim().slice(0, 80),
    addressLine: orderInput.addressLine.trim().slice(0, 240),
    deliveryInstructions: orderInput.deliveryInstructions.trim().slice(0, 400),
    couponCode: (orderInput.couponCode || '').trim().toUpperCase().slice(0, 32),
    carrierName: orderInput.carrierName.slice(0, 64),
    items: orderInput.items.slice(0, 25),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'orders', id), payload);
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `orders/${id}`);
  }
}

export async function fetchUserOrders(userId: string): Promise<OrderRecord[]> {
  try {
    const q = query(
      collection(db, 'orders'),
      where('userId', '==', cleanId(userId)),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as OrderRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders');
  }
}

export async function cancelOrderByOwner(orderId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'orders', cleanId(orderId)), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
  }
}

export async function fetchAllOrdersAdmin(): Promise<OrderRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'orders'), limit(100)));
    return snap.docs.map((d) => d.data() as OrderRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders');
  }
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
): Promise<void> {
  try {
    await updateDoc(doc(db, 'orders', cleanId(orderId)), {
      status: updates.status,
      paymentStatus: updates.paymentStatus,
      trackingCode: updates.trackingCode.trim().slice(0, 64),
      carrierName: updates.carrierName.trim().slice(0, 64),
      adminNote: updates.adminNote.trim().slice(0, 500),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
  }
}

export async function syncVerifiedUserProfile(params: {
  uid: string;
  email: string;
  fullName: string;
  locale: Locale;
}): Promise<UserProfile> {
  const uid = cleanId(params.uid);
  const ref = doc(db, 'users', uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }
    const created: UserProfile = {
      uid,
      email: params.email.slice(0, 160),
      fullName: (params.fullName || '').slice(0, 120),
      phone: '',
      preferredLocale: params.locale,
      newsletterOptIn: true,
      role: 'customer',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, created);
    return created;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
  }
}

export async function updateUserProfile(
  uid: string,
  data: {
    fullName: string;
    phone: string;
    preferredLocale: Locale;
    newsletterOptIn: boolean;
  }
): Promise<void> {
  const cleanUid = cleanId(uid);
  try {
    await updateDoc(doc(db, 'users', cleanUid), {
      fullName: data.fullName.trim().slice(0, 120),
      phone: data.phone.trim().slice(0, 40),
      preferredLocale: data.preferredLocale,
      newsletterOptIn: Boolean(data.newsletterOptIn),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${cleanUid}`);
  }
}

export async function fetchAllCustomersAdmin(): Promise<UserProfile[]> {
  try {
    const snap = await getDocs(query(collection(db, 'users'), limit(100)));
    return snap.docs.map((d) => d.data() as UserProfile);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

export async function checkUserAdminDoc(uid: string): Promise<boolean> {
  try {
    const snap = await getDoc(doc(db, 'admins', cleanId(uid)));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function fetchUserAddresses(uid: string): Promise<UserAddress[]> {
  const cleanUid = cleanId(uid);
  try {
    const snap = await getDocs(query(collection(db, 'users', cleanUid, 'addresses'), limit(20)));
    return snap.docs.map((d) => d.data() as UserAddress);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${cleanUid}/addresses`);
  }
}

export async function saveUserAddress(
  uid: string,
  address: Omit<UserAddress, 'createdAt' | 'updatedAt'>
): Promise<void> {
  const cleanUid = cleanId(uid);
  const addrId = cleanId(address.id || `addr_${Date.now()}`, 'addr');
  const ref = doc(db, 'users', cleanUid, 'addresses', addrId);
  try {
    const snap = await getDoc(ref);
    await setDoc(ref, {
      id: addrId,
      userId: cleanUid,
      label: address.label.trim().slice(0, 60),
      recipientName: address.recipientName.trim().slice(0, 120),
      phone: address.phone.trim().slice(0, 40),
      city: address.city.trim().slice(0, 80),
      addressLine: address.addressLine.trim().slice(0, 240),
      isDefault: Boolean(address.isDefault),
      createdAt: snap.exists() ? snap.data().createdAt : serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${cleanUid}/addresses/${addrId}`);
  }
}

export async function deleteUserAddress(uid: string, addressId: string): Promise<void> {
  const cleanUid = cleanId(uid);
  try {
    await deleteDoc(doc(db, 'users', cleanUid, 'addresses', cleanId(addressId)));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${cleanUid}/addresses/${addressId}`);
  }
}

export async function fetchUserWishlistIds(uid: string): Promise<string[]> {
  const cleanUid = cleanId(uid);
  try {
    const snap = await getDocs(query(collection(db, 'users', cleanUid, 'wishlist'), limit(50)));
    return snap.docs.map((d) => d.id);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${cleanUid}/wishlist`);
  }
}

export async function syncWishlistToggleFirestore(
  uid: string,
  productId: string,
  add: boolean
): Promise<void> {
  const cleanUid = cleanId(uid);
  const cleanProd = cleanId(productId);
  const ref = doc(db, 'users', cleanUid, 'wishlist', cleanProd);
  try {
    if (add) {
      await setDoc(ref, {
        productId: cleanProd,
        userId: cleanUid,
        createdAt: serverTimestamp(),
      });
    } else {
      await deleteDoc(ref);
    }
  } catch (error) {
    // Non-fatal if product wasn't seeded to Firestore yet
    console.warn('Wishlist sync notice:', error);
  }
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

export async function submitConciergeInquiry(params: {
  name: string;
  contact: string;
  topic: string;
  message: string;
}): Promise<void> {
  const user = auth.currentUser;
  if (user && user.emailVerified) {
    const inquiryId = cleanId(`inq_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, 'inq');
    try {
      await setDoc(doc(db, 'inquiries', inquiryId), {
        id: inquiryId,
        userId: cleanId(user.uid),
        name: params.name.trim().slice(0, 120),
        contact: params.contact.trim().slice(0, 160),
        topic: params.topic.trim().slice(0, 160),
        message: params.message.trim().slice(0, 2000),
        status: 'new',
        createdAt: serverTimestamp(),
      });
      return;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `inquiries/${inquiryId}`);
    }
  }

  const res = await fetch('/api/inquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error || 'Could not send inquiry.');
  }
}

export async function subscribeNewsletter(email: string, locale: Locale): Promise<void> {
  const res = await fetch('/api/newsletter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, locale }),
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error || 'Could not subscribe.');
  }
}
