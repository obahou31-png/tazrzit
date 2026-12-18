import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Box,
  Check,
  Database,
  Edit3,
  FolderTree,
  PackageCheck,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Upload,
  Users,
  Video,
} from 'lucide-react';
import { IMG_RING } from '../data/catalogSeed';
import { MARKETPLACE_TRANSLATIONS } from '../data/marketplaceTranslations';
import { formatMad } from '../data/sizingData';
import {
  deleteCategoryAdmin,
  deleteCouponAdmin,
  deleteProductAdmin,
  fetchAdminDashboard,
  fetchAdminProducts,
  fetchAllCustomersAdmin,
  fetchAllOrdersAdmin,
  fetchAllReviewsAdmin,
  fetchCouponsAdmin,
  moderateReviewAdmin,
  saveCategoryAdmin,
  saveCouponAdmin,
  saveProductAdmin,
  seedCuratedCatalogToFirestore,
  setProductStatusAdmin,
  updateCustomerStatusAdmin,
  updateInventoryAdmin,
  updateOrderAdmin,
  uploadAdminMedia,
} from '../services/marketplaceService';
import {
  AdminDashboardData,
  CategoryRecord,
  CollectionRecord,
  CouponRecord,
  MarketplaceProduct,
  OrderRecord,
  OrderStatus,
  PaymentStatus,
  ProductReview,
  ProductSizingCategory,
  UserProfile,
} from '../types/marketplace';
import { Locale } from '../types/sizing';
import { ModelViewer3D } from './ModelViewer3D';

interface AdminDashboardPageProps {
  locale: Locale;
  isAdmin: boolean;
  adminUid: string | null;
  products: MarketplaceProduct[];
  categories: CategoryRecord[];
  collections: CollectionRecord[];
  onRefreshCatalog: () => Promise<void>;
}

type AdminTab =
  | 'overview'
  | 'products'
  | 'categories'
  | 'inventory'
  | 'orders'
  | 'customers'
  | 'coupons';

function emptyProductTemplate(): MarketplaceProduct {
  const id = `prod_${Date.now()}`;
  return {
    id,
    sku: `TZ-NEW-${String(Date.now()).slice(-3)}`,
    slug: id,
    categorySlug: 'rings',
    collectionSlug: 'tiznit-sovereign',
    sizingCategory: 'ring',
    title: { en: '', fr: '', ar: '' },
    subtitle: { en: '', fr: '', ar: '' },
    description: { en: '', fr: '', ar: '' },
    silverPurity: { en: '925 Sterling Silver', fr: 'Argent Massif 925', ar: 'فضة خالصة 925' },
    dimensionsSummary: { en: 'Custom Atelier Gauge', fr: 'Calibre Atelier', ar: 'قياس المحترف' },
    origin: { en: 'Tiznit, Morocco', fr: 'Tiznit, Maroc', ar: 'تيزنيت، المغرب' },
    craftsmanshipNote: {
      en: 'Handcrafted in Tiznit.',
      fr: 'Façonné à la main à Tiznit.',
      ar: 'مصاغ يدوياً في تيزنيت.',
    },
    priceMad: 2500,
    stockQuantity: 10,
    inStock: true,
    featured: true,
    bestSeller: false,
    newArrival: true,
    weightGrams: 20,
    ratingAvg: 5,
    reviewCount: 0,
    images: [IMG_RING],
    videoUrl: '',
    model3dUrl: '',
    tags: ['amazigh', 'silver'],
    variants: ['925 Silver'],
    defaultWideBand: false,
    seoTitle: '',
    seoDescription: '',
  };
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  locale,
  isAdmin,
  adminUid,
  products,
  categories,
  collections,
  onRefreshCatalog,
}) => {
  const mt = MARKETPLACE_TRANSLATIONS[locale];
  const [tab, setTab] = useState<AdminTab>('overview');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [adminProducts, setAdminProducts] = useState<MarketplaceProduct[]>(products);
  const [dashboardData, setDashboardData] = useState<AdminDashboardData | null>(null);
  const [customers, setCustomers] = useState<UserProfile[]>([]);
  const [coupons, setCoupons] = useState<CouponRecord[]>([]);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [syncingSeed, setSyncingSeed] = useState(false);

  // Product editor state
  const [editingProduct, setEditingProduct] = useState<MarketplaceProduct>(emptyProductTemplate);
  const [isNewProduct, setIsNewProduct] = useState(true);
  const [uploadingMedia, setUploadingMedia] = useState<string | null>(null);

  // Category editor state
  const [catNameEn, setCatNameEn] = useState('');
  const [catSlug, setCatSlug] = useState('');
  const [catDescEn, setCatDescEn] = useState('');
  const [catImage, setCatImage] = useState(IMG_RING);

  // Coupon editor state
  const [couponCode, setCouponCode] = useState('');
  const [couponType, setCouponType] = useState<'percentage' | 'fixed_mad'>('percentage');
  const [couponVal, setCouponVal] = useState(10);
  const [couponMin, setCouponMin] = useState(1500);
  const [couponDesc, setCouponDesc] = useState('');

  useEffect(() => {
    setAdminProducts(products);
  }, [products]);

  const loadAdminRecords = async () => {
    try {
      const [dash, admProds, ord, cust, coup, rev] = await Promise.all([
        fetchAdminDashboard().catch(() => null),
        fetchAdminProducts().catch(() => products),
        fetchAllOrdersAdmin().catch(() => []),
        fetchAllCustomersAdmin().catch(() => []),
        fetchCouponsAdmin().catch(() => []),
        fetchAllReviewsAdmin().catch(() => []),
      ]);
      if (dash) setDashboardData(dash);
      setAdminProducts(admProds);
      setOrders(ord);
      setCustomers(cust);
      setCoupons(coup);
      setReviews(rev);
    } catch {
      // handled per call
    }
  };

  useEffect(() => {
    if (isAdmin) {
      void loadAdminRecords();
    }
  }, [isAdmin]);

  if (!isAdmin || !adminUid) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="border border-[#E07A7A]/50 bg-[#131518] p-8">
          <h1 className="font-display text-2xl font-semibold text-[#F5F0E8]">
            Administrator Access Required
          </h1>
          <p className="mt-2 text-xs text-[#C2C8D0]">
            Please sign in with an authorized verified administrator account.
          </p>
        </div>
      </main>
    );
  }

  const totalRevenueMad = orders
    .filter((o) => o.status !== 'cancelled' && o.status !== 'refunded')
    .reduce((sum, o) => sum + o.totalMad, 0);
  const pendingOrdersCount = orders.filter((o) => o.status === 'pending_confirmation').length;

  const handleSyncSeed = async () => {
    setSyncingSeed(true);
    setErrorMessage('');
    setStatusMessage('');
    try {
      await seedCuratedCatalogToFirestore(adminUid);
      await onRefreshCatalog();
      await loadAdminRecords();
      setStatusMessage('Curated TAZRZIT catalog published to PostgreSQL database.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Seed sync failed.');
    } finally {
      setSyncingSeed(false);
    }
  };

  const handleUploadFile = async (
    file: File,
    kind: 'image' | 'video' | 'model3d'
  ) => {
    setUploadingMedia(kind);
    setErrorMessage('');
    try {
      const uploaded = await uploadAdminMedia(file);
      if (kind === 'image') {
        setEditingProduct((prev) => ({
          ...prev,
          images: [uploaded.url, ...prev.images.filter((i) => i !== uploaded.url)].slice(0, 10),
        }));
      } else if (kind === 'video') {
        setEditingProduct((prev) => ({ ...prev, videoUrl: uploaded.url }));
      } else {
        setEditingProduct((prev) => ({ ...prev, model3dUrl: uploaded.url }));
      }
      setStatusMessage(`Uploaded ${uploaded.originalName}`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Media upload failed.');
    } finally {
      setUploadingMedia(null);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setStatusMessage('');
    try {
      await saveProductAdmin(editingProduct, isNewProduct);
      await onRefreshCatalog();
      await loadAdminRecords();
      setStatusMessage(`Saved product ${editingProduct.sku}`);
      setEditingProduct(emptyProductTemplate());
      setIsNewProduct(true);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to save product.');
    }
  };

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: mt.adminTabOverview, icon: <BarChart3 className="h-4 w-4" /> },
    { id: 'products', label: mt.adminTabProducts, icon: <Box className="h-4 w-4" /> },
    { id: 'categories', label: mt.adminTabCategories, icon: <FolderTree className="h-4 w-4" /> },
    { id: 'inventory', label: mt.adminTabInventory, icon: <PackageCheck className="h-4 w-4" /> },
    { id: 'orders', label: mt.adminTabOrders, icon: <ShoppingBag className="h-4 w-4" /> },
    { id: 'customers', label: mt.adminTabCustomers, icon: <Users className="h-4 w-4" /> },
    { id: 'coupons', label: mt.adminTabCouponsReviews, icon: <Tag className="h-4 w-4" /> },
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2D3138] pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#DFC080]">
            TAZRZIT RBAC Console
          </p>
          <h1 className="font-display mt-1 text-3xl font-semibold text-[#F5F0E8]">
            {mt.adminTitle}
          </h1>
        </div>
        <button
          type="button"
          disabled={syncingSeed}
          onClick={handleSyncSeed}
          className="inline-flex cursor-pointer items-center gap-2 border border-[#C9A661] bg-[#1B1D22] px-4 py-2.5 text-xs font-semibold text-[#DFC080] hover:bg-[#C9A661] hover:text-[#0B0C0E]"
        >
          <Database className="h-4 w-4" />
          <span>{syncingSeed ? 'Syncing...' : mt.adminSyncCatalogBtn}</span>
        </button>
      </div>

      {statusMessage && (
        <div className="mt-4 flex items-center gap-2 border border-[#C9A661] bg-[#C9A661]/10 px-4 py-2.5 text-xs text-[#DFC080]">
          <Check className="h-4 w-4" />
          <span>{statusMessage}</span>
        </div>
      )}
      {errorMessage && (
        <div className="mt-4 border border-[#E07A7A]/60 bg-[#E07A7A]/10 px-4 py-2.5 text-xs text-[#F5C6C6]">
          {errorMessage}
        </div>
      )}

      {/* Horizontal Admin Tab Bar */}
      <div className="mt-6 flex flex-wrap gap-2">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`inline-flex cursor-pointer items-center gap-2 border px-4 py-2.5 text-xs font-semibold ${
              tab === item.id
                ? 'border-[#C9A661] bg-[#C9A661] text-[#0B0C0E]'
                : 'border-[#2D3138] bg-[#131518] text-[#C2C8D0] hover:border-[#C9A661]/60'
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {/* Overview & Analytics */}
      {tab === 'overview' && (
        <section className="mt-8 space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="border border-[#2D3138] bg-[#131518] p-5">
              <p className="text-xs text-[#A7ADB7]">Gross Marketplace Revenue</p>
              <p className="font-data mt-2 text-2xl font-semibold text-[#DFC080]">
                {formatMad(dashboardData?.stats.grossRevenueMad ?? totalRevenueMad, locale)}
              </p>
            </div>
            <div className="border border-[#2D3138] bg-[#131518] p-5">
              <p className="text-xs text-[#A7ADB7]">Total Orders</p>
              <p className="font-data mt-2 text-2xl font-semibold text-[#F5F0E8]">
                {dashboardData?.stats.totalOrders ?? orders.length}
              </p>
            </div>
            <div className="border border-[#2D3138] bg-[#131518] p-5">
              <p className="text-xs text-[#A7ADB7]">Pending Confirmation</p>
              <p className="font-data mt-2 text-2xl font-semibold text-[#D9C8AD]">
                {dashboardData?.stats.pendingOrders ?? pendingOrdersCount}
              </p>
            </div>
            <div className="border border-[#2D3138] bg-[#131518] p-5">
              <p className="text-xs text-[#A7ADB7]">Published Pieces / Customers</p>
              <p className="font-data mt-2 text-2xl font-semibold text-[#F5F0E8]">
                {dashboardData?.stats.publishedProducts ?? adminProducts.length} /{' '}
                {dashboardData?.stats.totalCustomers ?? customers.length}
              </p>
            </div>
          </div>

          {dashboardData && dashboardData.recentLogs.length > 0 && (
            <div className="border border-[#2D3138] bg-[#131518] p-6">
              <h2 className="font-display text-xl font-semibold text-[#F5F0E8]">
                Recent Admin Audit Logs
              </h2>
              <div className="mt-4 space-y-2 text-xs">
                {dashboardData.recentLogs.slice(0, 10).map((log) => (
                  <div
                    key={log.id}
                    className="flex flex-wrap items-center justify-between gap-2 border border-[#2D3138] bg-[#0B0C0E] px-3 py-2"
                  >
                    <div>
                      <span className="font-data text-[#DFC080]">{log.action}</span>
                      <span className="ms-2 text-[#C2C8D0]">
                        {log.targetType} ({log.targetId})
                      </span>
                    </div>
                    <span className="font-data text-[#8E95A0]">{log.adminEmail}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Products & Real Image / Video / 3D GLB-GLTF Uploads */}
      {tab === 'products' && (
        <section className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Product Form */}
          <form
            onSubmit={handleSaveProduct}
            className="space-y-4 border border-[#2D3138] bg-[#131518] p-6 lg:col-span-6"
          >
            <div className="flex items-center justify-between border-b border-[#2D3138] pb-3">
              <h2 className="font-display text-2xl font-semibold text-[#F5F0E8]">
                {isNewProduct ? 'Add Marketplace Piece' : `Edit ${editingProduct.sku}`}
              </h2>
              {!isNewProduct && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingProduct(emptyProductTemplate());
                    setIsNewProduct(true);
                  }}
                  className="cursor-pointer text-xs text-[#DFC080] underline"
                >
                  New Piece
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs text-[#C2C8D0]">SKU</label>
                <input
                  type="text"
                  required
                  value={editingProduct.sku}
                  onChange={(e) => setEditingProduct((p) => ({ ...p, sku: e.target.value }))}
                  className="font-data mt-1 w-full border border-[#2D3138] bg-[#0B0C0E] px-3 py-2 text-xs text-[#F5F0E8]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#C2C8D0]">Slug / ID</label>
                <input
                  type="text"
                  required
                  disabled={!isNewProduct}
                  value={editingProduct.id}
                  onChange={(e) =>
                    setEditingProduct((p) => ({ ...p, id: e.target.value, slug: e.target.value }))
                  }
                  className="font-data mt-1 w-full border border-[#2D3138] bg-[#0B0C0E] px-3 py-2 text-xs text-[#F5F0E8] disabled:opacity-60"
                />
              </div>
              <div>
                <label className="block text-xs text-[#C2C8D0]">Title (EN)</label>
                <input
                  type="text"
                  required
                  value={editingProduct.title.en}
                  onChange={(e) =>
                    setEditingProduct((p) => ({ ...p, title: { ...p.title, en: e.target.value } }))
                  }
                  className="mt-1 w-full border border-[#2D3138] bg-[#0B0C0E] px-3 py-2 text-xs text-[#F5F0E8]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#C2C8D0]">Title (FR)</label>
                <input
                  type="text"
                  value={editingProduct.title.fr}
                  onChange={(e) =>
                    setEditingProduct((p) => ({ ...p, title: { ...p.title, fr: e.target.value } }))
                  }
                  className="mt-1 w-full border border-[#2D3138] bg-[#0B0C0E] px-3 py-2 text-xs text-[#F5F0E8]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#C2C8D0]">Title (AR)</label>
                <input
                  type="text"
                  dir="rtl"
                  value={editingProduct.title.ar}
                  onChange={(e) =>
                    setEditingProduct((p) => ({ ...p, title: { ...p.title, ar: e.target.value } }))
                  }
                  className="mt-1 w-full border border-[#2D3138] bg-[#0B0C0E] px-3 py-2 text-xs text-[#F5F0E8]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#C2C8D0]">Subtitle (EN)</label>
                <input
                  type="text"
                  required
                  value={editingProduct.subtitle.en}
                  onChange={(e) =>
                    setEditingProduct((p) => ({
                      ...p,
                      subtitle: { ...p.subtitle, en: e.target.value },
                    }))
                  }
                  className="mt-1 w-full border border-[#2D3138] bg-[#0B0C0E] px-3 py-2 text-xs text-[#F5F0E8]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#C2C8D0]">Description (EN)</label>
              <textarea
                rows={3}
                required
                value={editingProduct.description.en}
                onChange={(e) =>
                  setEditingProduct((p) => ({
                    ...p,
                    description: { ...p.description, en: e.target.value },
                  }))
                }
                className="mt-1 w-full border border-[#2D3138] bg-[#0B0C0E] px-3 py-2 text-xs text-[#F5F0E8]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-xs text-[#C2C8D0]">Category</label>
                <select
                  value={editingProduct.categorySlug}
                  onChange={(e) => setEditingProduct((p) => ({ ...p, categorySlug: e.target.value }))}
                  className="mt-1 w-full border border-[#2D3138] bg-[#0B0C0E] px-2 py-2 text-xs text-[#F5F0E8]"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.slug}>{c.name.en}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#C2C8D0]">Collection</label>
                <select
                  value={editingProduct.collectionSlug}
                  onChange={(e) =>
                    setEditingProduct((p) => ({ ...p, collectionSlug: e.target.value }))
                  }
                  className="mt-1 w-full border border-[#2D3138] bg-[#0B0C0E] px-2 py-2 text-xs text-[#F5F0E8]"
                >
                  {collections.map((c) => (
                    <option key={c.id} value={c.slug}>{c.name.en}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#C2C8D0]">Size Guide Type</label>
                <select
                  value={editingProduct.sizingCategory}
                  onChange={(e) =>
                    setEditingProduct((p) => ({
                      ...p,
                      sizingCategory: e.target.value as ProductSizingCategory,
                    }))
                  }
                  className="mt-1 w-full border border-[#2D3138] bg-[#0B0C0E] px-2 py-2 text-xs text-[#F5F0E8]"
                >
                  <option value="ring">Ring</option>
                  <option value="bracelet">Bracelet</option>
                  <option value="none">None</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#C2C8D0]">Price (MAD)</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={editingProduct.priceMad}
                  onChange={(e) =>
                    setEditingProduct((p) => ({ ...p, priceMad: Number(e.target.value) }))
                  }
                  className="font-data mt-1 w-full border border-[#2D3138] bg-[#0B0C0E] px-3 py-2 text-xs text-[#F5F0E8]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#C2C8D0]">Sale Price (Optional)</label>
                <input
                  type="number"
                  min={0}
                  value={editingProduct.salePriceMad || ''}
                  onChange={(e) =>
                    setEditingProduct((p) => ({
                      ...p,
                      salePriceMad: e.target.value ? Number(e.target.value) : undefined,
                    }))
                  }
                  className="font-data mt-1 w-full border border-[#2D3138] bg-[#0B0C0E] px-3 py-2 text-xs text-[#F5F0E8]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#C2C8D0]">Stock Qty</label>
                <input
                  type="number"
                  min={0}
                  value={editingProduct.stockQuantity}
                  onChange={(e) =>
                    setEditingProduct((p) => ({ ...p, stockQuantity: Number(e.target.value) }))
                  }
                  className="font-data mt-1 w-full border border-[#2D3138] bg-[#0B0C0E] px-3 py-2 text-xs text-[#F5F0E8]"
                />
              </div>
            </div>

            {/* Real Media Uploaders: Image, Video, GLB/GLTF */}
            <div className="space-y-3 border-t border-[#2D3138] pt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#DFC080]">
                Real Media Assets (Images, Video, 3D GLB/GLTF)
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <label className="flex cursor-pointer flex-col items-center justify-center border border-dashed border-[#C9A661]/60 bg-[#0B0C0E] p-3 text-center text-[11px] text-[#E8DCC8] hover:border-[#C9A661]">
                  <Upload className="mb-1 h-4 w-4 text-[#C9A661]" />
                  <span>{uploadingMedia === 'image' ? 'Uploading...' : 'Upload Image'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleUploadFile(f, 'image');
                    }}
                  />
                </label>

                <label className="flex cursor-pointer flex-col items-center justify-center border border-dashed border-[#C9A661]/60 bg-[#0B0C0E] p-3 text-center text-[11px] text-[#E8DCC8] hover:border-[#C9A661]">
                  <Video className="mb-1 h-4 w-4 text-[#C9A661]" />
                  <span>{uploadingMedia === 'video' ? 'Uploading...' : 'Upload MP4/WebM'}</span>
                  <input
                    type="file"
                    accept="video/mp4,video/webm"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleUploadFile(f, 'video');
                    }}
                  />
                </label>

                <label className="flex cursor-pointer flex-col items-center justify-center border border-dashed border-[#C9A661]/60 bg-[#0B0C0E] p-3 text-center text-[11px] text-[#E8DCC8] hover:border-[#C9A661]">
                  <Box className="mb-1 h-4 w-4 text-[#C9A661]" />
                  <span>{uploadingMedia === 'model3d' ? 'Uploading...' : 'Upload GLB / GLTF'}</span>
                  <input
                    type="file"
                    accept=".glb,.gltf,model/gltf-binary,model/gltf+json"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleUploadFile(f, 'model3d');
                    }}
                  />
                </label>
              </div>

              <div className="space-y-2 text-xs">
                <input
                  type="text"
                  placeholder="Primary Image URL / Path"
                  value={editingProduct.images[0] || ''}
                  onChange={(e) =>
                    setEditingProduct((p) => ({
                      ...p,
                      images: [e.target.value, ...p.images.slice(1)],
                    }))
                  }
                  className="font-data w-full border border-[#2D3138] bg-[#0B0C0E] px-3 py-2 text-[#F5F0E8]"
                />
                <input
                  type="text"
                  placeholder="Real Video URL (optional — leave empty to hide video tab)"
                  value={editingProduct.videoUrl}
                  onChange={(e) => setEditingProduct((p) => ({ ...p, videoUrl: e.target.value }))}
                  className="font-data w-full border border-[#2D3138] bg-[#0B0C0E] px-3 py-2 text-[#F5F0E8]"
                />
                <input
                  type="text"
                  placeholder="Real GLB/GLTF 3D Model URL (optional — leave empty to hide 3D viewer)"
                  value={editingProduct.model3dUrl}
                  onChange={(e) => setEditingProduct((p) => ({ ...p, model3dUrl: e.target.value }))}
                  className="font-data w-full border border-[#2D3138] bg-[#0B0C0E] px-3 py-2 text-[#F5F0E8]"
                />
              </div>

              {editingProduct.model3dUrl && (
                <div className="pt-2">
                  <p className="mb-2 text-[11px] font-semibold text-[#DFC080]">
                    Live 3D Model Preview
                  </p>
                  <ModelViewer3D
                    modelUrl={editingProduct.model3dUrl}
                    locale={locale}
                    title="Admin 3D Preview"
                  />
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-4 text-xs text-[#C2C8D0]">
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={editingProduct.featured}
                  onChange={(e) => setEditingProduct((p) => ({ ...p, featured: e.target.checked }))}
                  className="accent-[#C9A661]"
                />
                Featured
              </label>
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={editingProduct.bestSeller}
                  onChange={(e) => setEditingProduct((p) => ({ ...p, bestSeller: e.target.checked }))}
                  className="accent-[#C9A661]"
                />
                Best Seller
              </label>
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={editingProduct.newArrival}
                  onChange={(e) => setEditingProduct((p) => ({ ...p, newArrival: e.target.checked }))}
                  className="accent-[#C9A661]"
                />
                New Arrival
              </label>
            </div>

            <button
              type="submit"
              className="w-full cursor-pointer border border-[#C9A661] bg-[#C9A661] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[#0B0C0E] hover:bg-[#DFC080]"
            >
              {isNewProduct ? 'Create Product' : 'Update Product'}
            </button>
          </form>

          {/* Existing Product Catalog List */}
          <div className="space-y-3 lg:col-span-6">
            {adminProducts.map((prod) => {
              const isPublished = !prod.status || prod.status === 'published';
              return (
                <div
                  key={prod.id}
                  className="flex items-center justify-between gap-3 border border-[#2D3138] bg-[#131518] p-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={prod.images[0]}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-14 w-14 shrink-0 border border-[#2D3138] object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#F5F0E8]">
                        {prod.title[locale]}
                      </p>
                      <p className="font-data text-[11px] text-[#A7ADB7]">
                        {prod.sku} · {formatMad(prod.priceMad, locale)} · Stock {prod.stockQuantity} ·{' '}
                        <span className={isPublished ? 'text-[#DFC080]' : 'text-[#E07A7A]'}>
                          {prod.status || 'published'}
                        </span>
                        {prod.model3dUrl ? ' · 3D' : ''}
                        {prod.videoUrl ? ' · Video' : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        const nextStatus = isPublished ? 'draft' : 'published';
                        await setProductStatusAdmin(prod.id, nextStatus);
                        await onRefreshCatalog();
                        await loadAdminRecords();
                      }}
                      className="cursor-pointer border border-[#2D3138] bg-[#1B1D22] px-2 py-1 text-[11px] text-[#DFC080]"
                    >
                      {isPublished ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProduct(prod);
                        setIsNewProduct(false);
                      }}
                      className="cursor-pointer border border-[#2D3138] bg-[#1B1D22] p-2 text-[#DFC080]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteProductAdmin(prod.id);
                        await onRefreshCatalog();
                        await loadAdminRecords();
                      }}
                      className="cursor-pointer border border-[#2D3138] bg-[#1B1D22] p-2 text-[#E07A7A]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Categories Management */}
      {tab === 'categories' && (
        <section className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await saveCategoryAdmin({
                id: `cat_${catSlug.replace(/[^a-zA-Z0-9_\-]/g, '_')}`,
                slug: catSlug,
                name: { en: catNameEn, fr: catNameEn, ar: catNameEn },
                description: { en: catDescEn, fr: catDescEn, ar: catDescEn },
                imagePath: catImage,
                sortOrder: categories.length + 1,
              });
              setCatNameEn('');
              setCatSlug('');
              setCatDescEn('');
              await onRefreshCatalog();
            }}
            className="space-y-3 border border-[#2D3138] bg-[#131518] p-6 lg:col-span-5"
          >
            <h2 className="font-display text-2xl font-semibold text-[#F5F0E8]">Add Category</h2>
            <input
              type="text"
              required
              placeholder="Category Name"
              value={catNameEn}
              onChange={(e) => setCatNameEn(e.target.value)}
              className="w-full border border-[#2D3138] bg-[#0B0C0E] px-3 py-2 text-xs text-[#F5F0E8]"
            />
            <input
              type="text"
              required
              placeholder="Slug (e.g. anklets)"
              value={catSlug}
              onChange={(e) => setCatSlug(e.target.value)}
              className="font-data w-full border border-[#2D3138] bg-[#0B0C0E] px-3 py-2 text-xs text-[#F5F0E8]"
            />
            <textarea
              rows={2}
              required
              placeholder="Description"
              value={catDescEn}
              onChange={(e) => setCatDescEn(e.target.value)}
              className="w-full border border-[#2D3138] bg-[#0B0C0E] px-3 py-2 text-xs text-[#F5F0E8]"
            />
            <input
              type="text"
              placeholder="Image URL"
              value={catImage}
              onChange={(e) => setCatImage(e.target.value)}
              className="font-data w-full border border-[#2D3138] bg-[#0B0C0E] px-3 py-2 text-xs text-[#F5F0E8]"
            />
            <button
              type="submit"
              className="inline-flex cursor-pointer items-center gap-1.5 border border-[#C9A661] bg-[#C9A661] px-4 py-2 text-xs font-semibold text-[#0B0C0E]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Save Category</span>
            </button>
          </form>

          <div className="space-y-3 lg:col-span-7">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between border border-[#2D3138] bg-[#131518] p-4"
              >
                <div>
                  <p className="text-sm font-semibold text-[#F5F0E8]">{cat.name[locale]}</p>
                  <p className="font-data text-xs text-[#A7ADB7]">{cat.slug}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteCategoryAdmin(cat.id);
                    await onRefreshCatalog();
                  }}
                  className="cursor-pointer p-2 text-[#E07A7A]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Inventory Quick Management */}
      {tab === 'inventory' && (
        <section className="mt-8 border border-[#2D3138] bg-[#131518] p-6">
          <h2 className="font-display text-2xl font-semibold text-[#F5F0E8]">
            {mt.adminTabInventory}
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead>
                <tr className="border-b border-[#2D3138] text-[#A7ADB7]">
                  <th className="py-3 text-start">SKU</th>
                  <th className="py-3 text-start">Piece</th>
                  <th className="py-3 text-start">Stock Quantity</th>
                  <th className="py-3 text-start">Status</th>
                  <th className="py-3 text-end">Action</th>
                </tr>
              </thead>
              <tbody>
                {adminProducts.map((p) => (
                  <tr key={p.id} className="border-b border-[#2D3138]/60">
                    <td className="font-data py-3 text-[#DFC080]">{p.sku}</td>
                    <td className="py-3 text-[#F5F0E8]">{p.title[locale]}</td>
                    <td className="font-data py-3 text-[#F5F0E8]">{p.stockQuantity}</td>
                    <td className="py-3">{p.inStock ? 'In Stock' : 'Out'}</td>
                    <td className="py-3 text-end">
                      <button
                        type="button"
                        onClick={async () => {
                          await updateInventoryAdmin(p.id, p.stockQuantity + 5);
                          await onRefreshCatalog();
                          await loadAdminRecords();
                        }}
                        className="cursor-pointer border border-[#C9A661] px-2.5 py-1 text-[11px] text-[#DFC080]"
                      >
                        +5 Restock
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Orders Management */}
      {tab === 'orders' && (
        <section className="mt-8 space-y-4">
          {orders.length === 0 ? (
            <p className="text-xs text-[#A7ADB7]">No orders yet.</p>
          ) : (
            orders.map((order) => (
              <div key={order.id} className="border border-[#2D3138] bg-[#131518] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-data text-sm font-semibold text-[#DFC080]">
                      {order.orderNumber}
                    </span>
                    <span className="ms-3 text-xs text-[#F5F0E8]">
                      {order.customerName} · {order.city} ({order.customerPhone})
                    </span>
                  </div>
                  <span className="font-data text-sm font-semibold text-[#DFC080]">
                    {formatMad(order.totalMad, locale)}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-4">
                  <select
                    value={order.status}
                    onChange={async (e) => {
                      const next = e.target.value as OrderStatus;
                      await updateOrderAdmin(order.id, {
                        status: next,
                        paymentStatus: order.paymentStatus,
                        trackingCode: order.trackingCode,
                        carrierName: order.carrierName,
                        adminNote: order.adminNote,
                      });
                      setOrders((prev) =>
                        prev.map((o) => (o.id === order.id ? { ...o, status: next } : o))
                      );
                    }}
                    className="border border-[#2D3138] bg-[#0B0C0E] px-2.5 py-2 text-xs text-[#F5F0E8]"
                  >
                    {(Object.keys(mt.orderStatuses) as OrderStatus[]).map((stKey) => (
                      <option key={stKey} value={stKey}>{mt.orderStatuses[stKey]}</option>
                    ))}
                  </select>

                  <select
                    value={order.paymentStatus}
                    onChange={async (e) => {
                      const nextPay = e.target.value as PaymentStatus;
                      await updateOrderAdmin(order.id, {
                        status: order.status,
                        paymentStatus: nextPay,
                        trackingCode: order.trackingCode,
                        carrierName: order.carrierName,
                        adminNote: order.adminNote,
                      });
                      setOrders((prev) =>
                        prev.map((o) => (o.id === order.id ? { ...o, paymentStatus: nextPay } : o))
                      );
                    }}
                    className="border border-[#2D3138] bg-[#0B0C0E] px-2.5 py-2 text-xs text-[#F5F0E8]"
                  >
                    <option value="cod_pending">COD Pending</option>
                    <option value="gateway_unconfigured_pending">Gateway Pending</option>
                    <option value="paid">Paid</option>
                    <option value="refunded">Refunded</option>
                  </select>

                  <input
                    type="text"
                    placeholder="Tracking Code"
                    defaultValue={order.trackingCode}
                    onBlur={async (e) => {
                      const code = e.target.value;
                      if (code === order.trackingCode) return;
                      await updateOrderAdmin(order.id, {
                        status: order.status,
                        paymentStatus: order.paymentStatus,
                        trackingCode: code,
                        carrierName: order.carrierName,
                        adminNote: order.adminNote,
                      });
                    }}
                    className="font-data border border-[#2D3138] bg-[#0B0C0E] px-2.5 py-2 text-xs text-[#F5F0E8]"
                  />

                  <span className="self-center font-data text-xs text-[#A7ADB7]">
                    {order.items.length} item(s) · {order.carrierName}
                  </span>
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {/* Customers Directory */}
      {tab === 'customers' && (
        <section className="mt-8 border border-[#2D3138] bg-[#131518] p-6">
          <h2 className="font-display text-2xl font-semibold text-[#F5F0E8]">
            {mt.adminTabCustomers}
          </h2>
          <div className="mt-4 space-y-2">
            {customers.map((c) => {
              const isSuspended = c.accountStatus === 'suspended';
              return (
                <div
                  key={c.uid}
                  className="flex flex-wrap items-center justify-between gap-3 border border-[#2D3138] bg-[#0B0C0E] p-3 text-xs"
                >
                  <div>
                    <span className="font-semibold text-[#F5F0E8]">{c.fullName || 'Collector'}</span>
                    <span className="ms-3 font-data text-[#A7ADB7]">{c.email}</span>
                    <span className="ms-3 font-data text-[11px] text-[#8E95A0]">
                      {c.emailVerified ? 'Verified' : 'Unverified'} · {c.accountStatus || 'active'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-data text-[#DFC080]">{c.role}</span>
                    {c.uid !== adminUid && (
                      <button
                        type="button"
                        onClick={async () => {
                          const nextStatus = isSuspended ? 'active' : 'suspended';
                          const updated = await updateCustomerStatusAdmin(c.uid, nextStatus);
                          setCustomers((prev) =>
                            prev.map((row) => (row.uid === c.uid ? updated : row))
                          );
                        }}
                        className={`cursor-pointer border px-2.5 py-1 text-[11px] ${
                          isSuspended
                            ? 'border-[#C9A661] text-[#DFC080]'
                            : 'border-[#E07A7A]/60 text-[#E07A7A]'
                        }`}
                      >
                        {isSuspended ? 'Activate' : 'Suspend'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Coupons & Reviews Moderation */}
      {tab === 'coupons' && (
        <section className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 border border-[#2D3138] bg-[#131518] p-6 lg:col-span-6">
            <h2 className="font-display text-2xl font-semibold text-[#F5F0E8]">Discount Coupons</h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await saveCouponAdmin({
                  code: couponCode,
                  discountType: couponType,
                  discountValue: couponVal,
                  minOrderMad: couponMin,
                  active: true,
                  description: couponDesc || `${couponCode} Privilege`,
                });
                setCouponCode('');
                setCouponDesc('');
                setCoupons(await fetchCouponsAdmin());
              }}
              className="space-y-3"
            >
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  placeholder="CODE (e.g. TIZNIT15)"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  className="font-data border border-[#2D3138] bg-[#0B0C0E] px-3 py-2 text-xs text-[#F5F0E8]"
                />
                <select
                  value={couponType}
                  onChange={(e) => setCouponType(e.target.value as 'percentage' | 'fixed_mad')}
                  className="border border-[#2D3138] bg-[#0B0C0E] px-3 py-2 text-xs text-[#F5F0E8]"
                >
                  <option value="percentage">Percentage %</option>
                  <option value="fixed_mad">Fixed MAD</option>
                </select>
                <input
                  type="number"
                  required
                  value={couponVal}
                  onChange={(e) => setCouponVal(Number(e.target.value))}
                  placeholder="Value"
                  className="font-data border border-[#2D3138] bg-[#0B0C0E] px-3 py-2 text-xs text-[#F5F0E8]"
                />
                <input
                  type="number"
                  required
                  value={couponMin}
                  onChange={(e) => setCouponMin(Number(e.target.value))}
                  placeholder="Min MAD"
                  className="font-data border border-[#2D3138] bg-[#0B0C0E] px-3 py-2 text-xs text-[#F5F0E8]"
                />
              </div>
              <input
                type="text"
                placeholder="Description"
                value={couponDesc}
                onChange={(e) => setCouponDesc(e.target.value)}
                className="w-full border border-[#2D3138] bg-[#0B0C0E] px-3 py-2 text-xs text-[#F5F0E8]"
              />
              <button
                type="submit"
                className="cursor-pointer border border-[#C9A661] bg-[#C9A661] px-4 py-2 text-xs font-semibold text-[#0B0C0E]"
              >
                Save Coupon
              </button>
            </form>

            <div className="space-y-2 pt-3 border-t border-[#2D3138]">
              {coupons.map((c) => (
                <div key={c.code} className="flex items-center justify-between border border-[#2D3138] bg-[#0B0C0E] p-3 text-xs">
                  <div>
                    <span className="font-data font-semibold text-[#DFC080]">{c.code}</span>
                    <span className="ms-2 text-[#C2C8D0]">{c.description}</span>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteCouponAdmin(c.code);
                      setCoupons((prev) => prev.filter((x) => x.code !== c.code));
                    }}
                    className="cursor-pointer text-[#E07A7A]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3 border border-[#2D3138] bg-[#131518] p-6 lg:col-span-6">
            <h2 className="font-display text-2xl font-semibold text-[#F5F0E8]">Reviews Moderation</h2>
            {reviews.map((rev) => (
              <div key={rev.id} className="border border-[#2D3138] bg-[#0B0C0E] p-3 text-xs">
                <div className="flex justify-between">
                  <span className="font-semibold text-[#F5F0E8]">{rev.authorName} · {rev.rating}/5</span>
                  <span className="font-data text-[#DFC080]">{rev.status}</span>
                </div>
                <p className="mt-1 text-[#C2C8D0]">{rev.comment}</p>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await moderateReviewAdmin(rev.id, 'approved');
                      setReviews((prev) =>
                        prev.map((r) => (r.id === rev.id ? { ...r, status: 'approved' } : r))
                      );
                    }}
                    className="cursor-pointer border border-[#C9A661] px-2 py-1 text-[11px] text-[#DFC080]"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await moderateReviewAdmin(rev.id, 'hidden');
                      setReviews((prev) =>
                        prev.map((r) => (r.id === rev.id ? { ...r, status: 'hidden' } : r))
                      );
                    }}
                    className="cursor-pointer border border-[#2D3138] px-2 py-1 text-[11px] text-[#A7ADB7]"
                  >
                    Hide
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
};
