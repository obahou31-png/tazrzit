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
import {
  LoopstackEditorialBar,
  LoopstackPillButton,
  LoopstackWordReveal,
} from './LoopstackPrimitives';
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
    title: { en: '', fr: '', ar: '', zgh: '' },
    subtitle: { en: '', fr: '', ar: '', zgh: '' },
    description: { en: '', fr: '', ar: '', zgh: '' },
    silverPurity: { en: '925 Sterling Silver', fr: 'Argent Massif 925', ar: 'فضة خالصة 925', zgh: 'ⴰⵥⵕⴼ 925' },
    dimensionsSummary: { en: 'Custom Atelier Gauge', fr: 'Calibre Atelier', ar: 'قياس المحترف', zgh: 'ⴰⴽⵜⵓ ⵏ ⵓⵙⴰⵢⵔⴰⵔ' },
    origin: { en: 'Tiznit, Morocco', fr: 'Tiznit, Maroc', ar: 'تيزنيت، المغرب', zgh: 'ⵜⵉⵣⵏⵉⵜ, ⵍⵎⵖⵔⵉⴱ' },
    craftsmanshipNote: {
      en: 'Handcrafted in Tiznit.',
      fr: 'Façonné à la main à Tiznit.',
      ar: 'مصاغ يدوياً في تيزنيت.',
      zgh: 'ⵉⵜⵜⵓⵙⴽⴰⵔ ⵙ ⵓⴼⵓⵙ ⴳ ⵜⵉⵣⵏⵉⵜ.',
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

const fieldInputClass =
  'mt-1 w-full rounded-xl border border-white/18 bg-black px-3 py-2 font-ls-outfit text-xs text-white placeholder:text-white/35 focus:border-white/55 focus:outline-none';

const monoInputClass =
  'font-data mt-1 w-full rounded-xl border border-white/18 bg-black px-3 py-2 text-xs text-white placeholder:text-white/35 focus:border-white/55 focus:outline-none';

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
        <div className="rounded-2xl border border-[#E07A7A]/50 bg-black/85 p-8">
          <LoopstackWordReveal
            text="Administrator Access Required"
            as="h1"
            className="font-ls-serif text-3xl font-normal text-white"
          />
          <p className="mt-3 font-ls-outfit text-xs text-white/70">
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

  const activeTabLabel = tabs.find((t) => t.id === tab)?.label || mt.adminTabOverview;

  return (
    <main className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
      <LoopstackEditorialBar leftLabel="TAZRZIT RBAC Console" rightLabel={activeTabLabel} />

      <div className="flex flex-wrap items-center justify-between gap-4 pb-6">
        <div>
          <p className="font-ls-outfit inline-flex items-center gap-2 text-xs uppercase tracking-widest text-white/65">
            <span className="h-2 w-2 rounded-full bg-[#39FF14]" />
            <span>Authorized Atelier Management</span>
          </p>
          <LoopstackWordReveal
            text={mt.adminTitle}
            as="h1"
            className="font-ls-serif mt-2 text-3xl font-normal tracking-tight text-white sm:text-5xl"
          />
        </div>
        <LoopstackPillButton
          type="button"
          compact
          disabled={syncingSeed}
          onClick={handleSyncSeed}
          icon={<Database className="h-4 w-4" />}
          label={syncingSeed ? 'Syncing...' : mt.adminSyncCatalogBtn}
          showNeonDot
        />
      </div>

      {statusMessage && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#39FF14]/45 bg-[#39FF14]/10 px-4 py-2.5 font-ls-outfit text-xs text-[#39FF14]">
          <Check className="h-4 w-4 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}
      {errorMessage && (
        <div className="mt-4 rounded-xl border border-[#E07A7A]/60 bg-[#E07A7A]/10 px-4 py-2.5 font-ls-outfit text-xs text-[#F5C6C6]">
          {errorMessage}
        </div>
      )}

      {/* Horizontal Admin Pill Tab Bar */}
      <div className="mt-6 flex flex-wrap gap-2.5">
        {tabs.map((item) => {
          const isActive = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`${
                isActive ? 'loopstack-pill-btn-inverted font-semibold' : 'loopstack-pill-btn'
              } inline-flex items-center gap-2.5 px-4 py-2 font-ls-outfit text-xs`}
            >
              <span
                className={`apple-glass-icon inline-flex h-6 w-6 shrink-0 items-center justify-center ${
                  isActive ? 'bg-black/80 text-white' : ''
                }`}
                aria-hidden="true"
              >
                {item.icon}
              </span>
              <span>{item.label}</span>
              {isActive && <span className="h-2 w-2 rounded-full bg-[#39FF14]" />}
            </button>
          );
        })}
      </div>

      {/* Overview & Analytics */}
      {tab === 'overview' && (
        <section className="mt-8 space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-white/18 bg-black/80 p-5">
              <p className="font-ls-outfit text-xs text-white/55">Gross Marketplace Revenue</p>
              <p className="font-data mt-2 text-2xl font-semibold text-[#39FF14]">
                {formatMad(dashboardData?.stats.grossRevenueMad ?? totalRevenueMad, locale)}
              </p>
            </div>
            <div className="rounded-2xl border border-white/18 bg-black/80 p-5">
              <p className="font-ls-outfit text-xs text-white/55">Total Orders</p>
              <p className="font-data mt-2 text-2xl font-semibold text-white">
                {dashboardData?.stats.totalOrders ?? orders.length}
              </p>
            </div>
            <div className="rounded-2xl border border-white/18 bg-black/80 p-5">
              <p className="font-ls-outfit text-xs text-white/55">Pending Confirmation</p>
              <p className="font-data mt-2 text-2xl font-semibold text-white">
                {dashboardData?.stats.pendingOrders ?? pendingOrdersCount}
              </p>
            </div>
            <div className="rounded-2xl border border-white/18 bg-black/80 p-5">
              <p className="font-ls-outfit text-xs text-white/55">Published Pieces / Customers</p>
              <p className="font-data mt-2 text-2xl font-semibold text-white">
                {dashboardData?.stats.publishedProducts ?? adminProducts.length} /{' '}
                {dashboardData?.stats.totalCustomers ?? customers.length}
              </p>
            </div>
          </div>

          {dashboardData && dashboardData.recentLogs.length > 0 && (
            <div className="rounded-2xl border border-white/18 bg-black/80 p-6">
              <h2 className="font-ls-serif text-xl font-normal text-white">
                Recent Admin Audit Logs
              </h2>
              <div className="mt-4 space-y-2 text-xs">
                {dashboardData.recentLogs.slice(0, 10).map((log) => (
                  <div
                    key={log.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/12 bg-black px-3.5 py-2.5"
                  >
                    <div>
                      <span className="font-data text-[#39FF14]">{log.action}</span>
                      <span className="ms-2 font-ls-outfit text-white/75">
                        {log.targetType} ({log.targetId})
                      </span>
                    </div>
                    <span className="font-data text-white/45">{log.adminEmail}</span>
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
            className="space-y-4 rounded-2xl border border-white/18 bg-black/80 p-6 lg:col-span-6"
          >
            <div className="flex items-center justify-between border-b border-white/15 pb-3">
              <h2 className="font-ls-serif text-2xl font-normal text-white">
                {isNewProduct ? 'Add Marketplace Piece' : `Edit ${editingProduct.sku}`}
              </h2>
              {!isNewProduct && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingProduct(emptyProductTemplate());
                    setIsNewProduct(true);
                  }}
                  className="cursor-pointer font-ls-outfit text-xs text-[#39FF14] underline"
                >
                  New Piece
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block font-ls-outfit text-xs text-white/65">SKU</label>
                <input
                  type="text"
                  required
                  value={editingProduct.sku}
                  onChange={(e) => setEditingProduct((p) => ({ ...p, sku: e.target.value }))}
                  className={monoInputClass}
                />
              </div>
              <div>
                <label className="block font-ls-outfit text-xs text-white/65">Slug / ID</label>
                <input
                  type="text"
                  required
                  disabled={!isNewProduct}
                  value={editingProduct.id}
                  onChange={(e) =>
                    setEditingProduct((p) => ({ ...p, id: e.target.value, slug: e.target.value }))
                  }
                  className={`${monoInputClass} disabled:opacity-55`}
                />
              </div>
              <div>
                <label className="block font-ls-outfit text-xs text-white/65">Title (EN)</label>
                <input
                  type="text"
                  required
                  value={editingProduct.title.en}
                  onChange={(e) =>
                    setEditingProduct((p) => ({ ...p, title: { ...p.title, en: e.target.value } }))
                  }
                  className={fieldInputClass}
                />
              </div>
              <div>
                <label className="block font-ls-outfit text-xs text-white/65">Title (FR)</label>
                <input
                  type="text"
                  value={editingProduct.title.fr}
                  onChange={(e) =>
                    setEditingProduct((p) => ({ ...p, title: { ...p.title, fr: e.target.value } }))
                  }
                  className={fieldInputClass}
                />
              </div>
              <div>
                <label className="block font-ls-outfit text-xs text-white/65">Title (AR)</label>
                <input
                  type="text"
                  dir="rtl"
                  value={editingProduct.title.ar}
                  onChange={(e) =>
                    setEditingProduct((p) => ({ ...p, title: { ...p.title, ar: e.target.value } }))
                  }
                  className={fieldInputClass}
                />
              </div>
              <div>
                <label className="block font-ls-outfit text-xs text-white/65">Title (ⵜⴰⵎⴰⵣⵉⵖⵜ)</label>
                <input
                  type="text"
                  value={editingProduct.title.zgh}
                  onChange={(e) =>
                    setEditingProduct((p) => ({ ...p, title: { ...p.title, zgh: e.target.value } }))
                  }
                  className={fieldInputClass}
                />
              </div>
              <div>
                <label className="block font-ls-outfit text-xs text-white/65">Subtitle (EN)</label>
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
                  className={fieldInputClass}
                />
              </div>
            </div>

            <div>
              <label className="block font-ls-outfit text-xs text-white/65">Description (EN)</label>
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
                className={fieldInputClass}
              />
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div>
                <label className="block font-ls-outfit text-xs text-white/65">Category</label>
                <select
                  value={editingProduct.categorySlug}
                  onChange={(e) => setEditingProduct((p) => ({ ...p, categorySlug: e.target.value }))}
                  className={fieldInputClass}
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.slug} className="bg-black text-white">
                      {c.name.en}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-ls-outfit text-xs text-white/65">Collection</label>
                <select
                  value={editingProduct.collectionSlug}
                  onChange={(e) =>
                    setEditingProduct((p) => ({ ...p, collectionSlug: e.target.value }))
                  }
                  className={fieldInputClass}
                >
                  {collections.map((c) => (
                    <option key={c.id} value={c.slug} className="bg-black text-white">
                      {c.name.en}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-ls-outfit text-xs text-white/65">Size Guide Type</label>
                <select
                  value={editingProduct.sizingCategory}
                  onChange={(e) =>
                    setEditingProduct((p) => ({
                      ...p,
                      sizingCategory: e.target.value as ProductSizingCategory,
                    }))
                  }
                  className={fieldInputClass}
                >
                  <option value="ring" className="bg-black text-white">Ring</option>
                  <option value="bracelet" className="bg-black text-white">Bracelet</option>
                  <option value="none" className="bg-black text-white">None</option>
                </select>
              </div>
              <div>
                <label className="block font-ls-outfit text-xs text-white/65">Price (MAD)</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={editingProduct.priceMad}
                  onChange={(e) =>
                    setEditingProduct((p) => ({ ...p, priceMad: Number(e.target.value) }))
                  }
                  className={monoInputClass}
                />
              </div>
              <div>
                <label className="block font-ls-outfit text-xs text-white/65">Sale Price (Optional)</label>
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
                  className={monoInputClass}
                />
              </div>
              <div>
                <label className="block font-ls-outfit text-xs text-white/65">Stock Qty</label>
                <input
                  type="number"
                  min={0}
                  value={editingProduct.stockQuantity}
                  onChange={(e) =>
                    setEditingProduct((p) => ({ ...p, stockQuantity: Number(e.target.value) }))
                  }
                  className={monoInputClass}
                />
              </div>
            </div>

            {/* Real Media Uploaders: Image, Video, GLB/GLTF */}
            <div className="space-y-3 border-t border-white/15 pt-4">
              <p className="font-ls-outfit text-xs font-semibold uppercase tracking-wider text-white/80">
                Real Media Assets (Images, Video, 3D GLB/GLTF)
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-white/30 bg-black p-3 text-center font-ls-outfit text-[11px] text-white/80 transition-colors hover:border-[#39FF14]">
                  <span className="apple-glass-squircle mb-2 flex h-10 w-10 items-center justify-center" aria-hidden="true">
                    <Upload className="h-4 w-4 text-[#39FF14]" />
                  </span>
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

                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-white/30 bg-black p-3 text-center font-ls-outfit text-[11px] text-white/80 transition-colors hover:border-[#39FF14]">
                  <span className="apple-glass-squircle mb-2 flex h-10 w-10 items-center justify-center" aria-hidden="true">
                    <Video className="h-4 w-4 text-[#39FF14]" />
                  </span>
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

                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-white/30 bg-black p-3 text-center font-ls-outfit text-[11px] text-white/80 transition-colors hover:border-[#39FF14]">
                  <span className="apple-glass-squircle mb-2 flex h-10 w-10 items-center justify-center" aria-hidden="true">
                    <Box className="h-4 w-4 text-[#39FF14]" />
                  </span>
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
                  className="font-data w-full rounded-xl border border-white/18 bg-black px-3 py-2 text-white placeholder:text-white/35 focus:border-white/55 focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Real Video URL (optional — leave empty to hide video tab)"
                  value={editingProduct.videoUrl}
                  onChange={(e) => setEditingProduct((p) => ({ ...p, videoUrl: e.target.value }))}
                  className="font-data w-full rounded-xl border border-white/18 bg-black px-3 py-2 text-white placeholder:text-white/35 focus:border-white/55 focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Real GLB/GLTF 3D Model URL (optional — leave empty to hide 3D viewer)"
                  value={editingProduct.model3dUrl}
                  onChange={(e) => setEditingProduct((p) => ({ ...p, model3dUrl: e.target.value }))}
                  className="font-data w-full rounded-xl border border-white/18 bg-black px-3 py-2 text-white placeholder:text-white/35 focus:border-white/55 focus:outline-none"
                />
              </div>

              {editingProduct.model3dUrl && (
                <div className="rounded-xl border border-white/15 bg-black p-3 pt-2">
                  <p className="mb-2 font-ls-outfit text-[11px] font-semibold text-[#39FF14]">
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

            <div className="flex flex-wrap gap-4 font-ls-outfit text-xs text-white/75">
              <label className="flex cursor-pointer items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={editingProduct.featured}
                  onChange={(e) => setEditingProduct((p) => ({ ...p, featured: e.target.checked }))}
                  className="accent-[#39FF14]"
                />
                Featured
              </label>
              <label className="flex cursor-pointer items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={editingProduct.bestSeller}
                  onChange={(e) => setEditingProduct((p) => ({ ...p, bestSeller: e.target.checked }))}
                  className="accent-[#39FF14]"
                />
                Best Seller
              </label>
              <label className="flex cursor-pointer items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={editingProduct.newArrival}
                  onChange={(e) => setEditingProduct((p) => ({ ...p, newArrival: e.target.checked }))}
                  className="accent-[#39FF14]"
                />
                New Arrival
              </label>
            </div>

            <LoopstackPillButton
              type="submit"
              label={isNewProduct ? 'Create Product' : 'Update Product'}
              showNeonDot
              className="w-full justify-center"
            />
          </form>

          {/* Existing Product Catalog List */}
          <div className="space-y-3 lg:col-span-6">
            {adminProducts.map((prod) => {
              const isPublished = !prod.status || prod.status === 'published';
              return (
                <div
                  key={prod.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-white/18 bg-black/80 p-3.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <img
                      src={prod.images[0]}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-14 w-14 shrink-0 rounded-xl border border-white/15 object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-ls-serif text-base text-white">
                        {prod.title[locale]}
                      </p>
                      <p className="font-data text-[11px] text-white/55">
                        {prod.sku} · {formatMad(prod.priceMad, locale)} · Stock {prod.stockQuantity} ·{' '}
                        <span className={isPublished ? 'text-[#39FF14]' : 'text-[#F5C6C6]'}>
                          {prod.status || 'published'}
                        </span>
                        {prod.model3dUrl ? ' · 3D' : ''}
                        {prod.videoUrl ? ' · Video' : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        const nextStatus = isPublished ? 'draft' : 'published';
                        await setProductStatusAdmin(prod.id, nextStatus);
                        await onRefreshCatalog();
                        await loadAdminRecords();
                      }}
                      className="loopstack-pill-btn px-3 py-1.5 font-ls-outfit text-[11px]"
                    >
                      {isPublished ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProduct(prod);
                        setIsNewProduct(false);
                      }}
                      className="apple-glass-icon flex h-8 w-8 cursor-pointer items-center justify-center hover:text-[#39FF14]"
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
                      className="apple-glass-icon flex h-8 w-8 cursor-pointer items-center justify-center text-[#FF8A8A]"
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
                name: { en: catNameEn, fr: catNameEn, ar: catNameEn, zgh: catNameEn },
                description: { en: catDescEn, fr: catDescEn, ar: catDescEn, zgh: catDescEn },
                imagePath: catImage,
                sortOrder: categories.length + 1,
              });
              setCatNameEn('');
              setCatSlug('');
              setCatDescEn('');
              await onRefreshCatalog();
            }}
            className="space-y-3 rounded-2xl border border-white/18 bg-black/80 p-6 lg:col-span-5"
          >
            <h2 className="font-ls-serif text-2xl font-normal text-white">Add Category</h2>
            <input
              type="text"
              required
              placeholder="Category Name"
              value={catNameEn}
              onChange={(e) => setCatNameEn(e.target.value)}
              className="w-full rounded-xl border border-white/18 bg-black px-3.5 py-2.5 font-ls-outfit text-xs text-white placeholder:text-white/35 focus:border-white/55 focus:outline-none"
            />
            <input
              type="text"
              required
              placeholder="Slug (e.g. anklets)"
              value={catSlug}
              onChange={(e) => setCatSlug(e.target.value)}
              className="font-data w-full rounded-xl border border-white/18 bg-black px-3.5 py-2.5 text-xs text-white placeholder:text-white/35 focus:border-white/55 focus:outline-none"
            />
            <textarea
              rows={2}
              required
              placeholder="Description"
              value={catDescEn}
              onChange={(e) => setCatDescEn(e.target.value)}
              className="w-full rounded-xl border border-white/18 bg-black px-3.5 py-2.5 font-ls-outfit text-xs text-white placeholder:text-white/35 focus:border-white/55 focus:outline-none"
            />
            <input
              type="text"
              placeholder="Image URL"
              value={catImage}
              onChange={(e) => setCatImage(e.target.value)}
              className="font-data w-full rounded-xl border border-white/18 bg-black px-3.5 py-2.5 text-xs text-white placeholder:text-white/35 focus:border-white/55 focus:outline-none"
            />
            <LoopstackPillButton
              type="submit"
              compact
              icon={<Plus className="h-3.5 w-3.5" />}
              label="Save Category"
              showNeonDot
            />
          </form>

          <div className="space-y-3 lg:col-span-7">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between rounded-2xl border border-white/18 bg-black/80 p-4"
              >
                <div>
                  <p className="font-ls-serif text-base text-white">{cat.name[locale]}</p>
                  <p className="font-data text-xs text-white/55">{cat.slug}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteCategoryAdmin(cat.id);
                    await onRefreshCatalog();
                  }}
                  className="apple-glass-icon flex h-8 w-8 cursor-pointer items-center justify-center text-[#FF8A8A]"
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
        <section className="mt-8 rounded-2xl border border-white/18 bg-black/80 p-6">
          <h2 className="font-ls-serif text-2xl font-normal text-white">
            {mt.adminTabInventory}
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-start font-ls-outfit text-xs">
              <thead>
                <tr className="border-b border-white/15 text-white/55">
                  <th className="py-3 text-start font-medium">SKU</th>
                  <th className="py-3 text-start font-medium">Piece</th>
                  <th className="py-3 text-start font-medium">Stock Quantity</th>
                  <th className="py-3 text-start font-medium">Status</th>
                  <th className="py-3 text-end font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {adminProducts.map((p) => (
                  <tr key={p.id} className="border-b border-white/10">
                    <td className="font-data py-3 text-[#39FF14]">{p.sku}</td>
                    <td className="py-3 text-white">{p.title[locale]}</td>
                    <td className="font-data py-3 text-white">{p.stockQuantity}</td>
                    <td className="py-3 text-white/75">{p.inStock ? 'In Stock' : 'Out'}</td>
                    <td className="py-3 text-end">
                      <button
                        type="button"
                        onClick={async () => {
                          await updateInventoryAdmin(p.id, p.stockQuantity + 5);
                          await onRefreshCatalog();
                          await loadAdminRecords();
                        }}
                        className="loopstack-pill-btn px-3.5 py-1.5 font-ls-outfit text-[11px]"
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
            <p className="font-ls-outfit text-xs text-white/55">No orders yet.</p>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl border border-white/18 bg-black/80 p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-data text-sm font-semibold text-[#39FF14]">
                      {order.orderNumber}
                    </span>
                    <span className="ms-3 font-ls-outfit text-xs text-white">
                      {order.customerName} · {order.city} ({order.customerPhone})
                    </span>
                  </div>
                  <span className="font-data text-sm font-semibold text-white">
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
                    className="rounded-xl border border-white/18 bg-black px-3 py-2 font-ls-outfit text-xs text-white focus:border-white/55 focus:outline-none"
                  >
                    {(Object.keys(mt.orderStatuses) as OrderStatus[]).map((stKey) => (
                      <option key={stKey} value={stKey} className="bg-black text-white">
                        {mt.orderStatuses[stKey]}
                      </option>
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
                    className="rounded-xl border border-white/18 bg-black px-3 py-2 font-ls-outfit text-xs text-white focus:border-white/55 focus:outline-none"
                  >
                    <option value="cod_pending" className="bg-black text-white">COD Pending</option>
                    <option value="gateway_unconfigured_pending" className="bg-black text-white">Gateway Pending</option>
                    <option value="paid" className="bg-black text-white">Paid</option>
                    <option value="refunded" className="bg-black text-white">Refunded</option>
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
                    className="font-data rounded-xl border border-white/18 bg-black px-3 py-2 text-xs text-white placeholder:text-white/35 focus:border-white/55 focus:outline-none"
                  />

                  <span className="self-center font-data text-xs text-white/60">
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
        <section className="mt-8 rounded-2xl border border-white/18 bg-black/80 p-6">
          <h2 className="font-ls-serif text-2xl font-normal text-white">
            {mt.adminTabCustomers}
          </h2>
          <div className="mt-4 space-y-2.5">
            {customers.map((c) => {
              const isSuspended = c.accountStatus === 'suspended';
              return (
                <div
                  key={c.uid}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/15 bg-black p-3.5 text-xs"
                >
                  <div>
                    <span className="font-ls-outfit font-semibold text-white">
                      {c.fullName || 'Collector'}
                    </span>
                    <span className="ms-3 font-data text-white/65">{c.email}</span>
                    <span className="ms-3 font-data text-[11px] text-white/45">
                      {c.emailVerified ? 'Verified' : 'Unverified'} · {c.accountStatus || 'active'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-data text-[#39FF14]">{c.role}</span>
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
                        className={`cursor-pointer rounded-full border px-3.5 py-1 font-ls-outfit text-[11px] ${
                          isSuspended
                            ? 'border-[#39FF14]/60 text-[#39FF14]'
                            : 'border-[#E07A7A]/60 text-[#F5C6C6]'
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
          <div className="space-y-4 rounded-2xl border border-white/18 bg-black/80 p-6 lg:col-span-6">
            <h2 className="font-ls-serif text-2xl font-normal text-white">Discount Coupons</h2>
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
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  placeholder="CODE (e.g. TIZNIT15)"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  className="font-data rounded-xl border border-white/18 bg-black px-3 py-2 text-xs text-white placeholder:text-white/35 focus:border-white/55 focus:outline-none"
                />
                <select
                  value={couponType}
                  onChange={(e) => setCouponType(e.target.value as 'percentage' | 'fixed_mad')}
                  className="rounded-xl border border-white/18 bg-black px-3 py-2 font-ls-outfit text-xs text-white focus:border-white/55 focus:outline-none"
                >
                  <option value="percentage" className="bg-black text-white">Percentage %</option>
                  <option value="fixed_mad" className="bg-black text-white">Fixed MAD</option>
                </select>
                <input
                  type="number"
                  required
                  value={couponVal}
                  onChange={(e) => setCouponVal(Number(e.target.value))}
                  placeholder="Value"
                  className="font-data rounded-xl border border-white/18 bg-black px-3 py-2 text-xs text-white placeholder:text-white/35 focus:border-white/55 focus:outline-none"
                />
                <input
                  type="number"
                  required
                  value={couponMin}
                  onChange={(e) => setCouponMin(Number(e.target.value))}
                  placeholder="Min MAD"
                  className="font-data rounded-xl border border-white/18 bg-black px-3 py-2 text-xs text-white placeholder:text-white/35 focus:border-white/55 focus:outline-none"
                />
              </div>
              <input
                type="text"
                placeholder="Description"
                value={couponDesc}
                onChange={(e) => setCouponDesc(e.target.value)}
                className="w-full rounded-xl border border-white/18 bg-black px-3 py-2 font-ls-outfit text-xs text-white placeholder:text-white/35 focus:border-white/55 focus:outline-none"
              />
              <LoopstackPillButton
                type="submit"
                compact
                label="Save Coupon"
                showNeonDot
              />
            </form>

            <div className="space-y-2 border-t border-white/15 pt-4">
              {coupons.map((c) => (
                <div
                  key={c.code}
                  className="flex items-center justify-between rounded-xl border border-white/15 bg-black p-3 text-xs"
                >
                  <div>
                    <span className="font-data font-semibold text-[#39FF14]">{c.code}</span>
                    <span className="ms-2 font-ls-outfit text-white/75">{c.description}</span>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteCouponAdmin(c.code);
                      setCoupons((prev) => prev.filter((x) => x.code !== c.code));
                    }}
                    className="apple-glass-icon flex h-7 w-7 cursor-pointer items-center justify-center text-[#FF8A8A]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3 rounded-2xl border border-white/18 bg-black/80 p-6 lg:col-span-6">
            <h2 className="font-ls-serif text-2xl font-normal text-white">Reviews Moderation</h2>
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-xl border border-white/15 bg-black p-3.5 text-xs"
              >
                <div className="flex justify-between">
                  <span className="font-ls-outfit font-semibold text-white">
                    {rev.authorName} · {rev.rating}/5
                  </span>
                  <span
                    className={`font-data ${
                      rev.status === 'approved' ? 'text-[#39FF14]' : 'text-white/60'
                    }`}
                  >
                    {rev.status}
                  </span>
                </div>
                <p className="mt-1 font-ls-outfit text-white/70">{rev.comment}</p>
                <div className="mt-2.5 flex gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await moderateReviewAdmin(rev.id, 'approved');
                      setReviews((prev) =>
                        prev.map((r) => (r.id === rev.id ? { ...r, status: 'approved' } : r))
                      );
                    }}
                    className="cursor-pointer rounded-full border border-[#39FF14]/50 px-3 py-1 font-ls-outfit text-[11px] text-[#39FF14]"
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
                    className="cursor-pointer rounded-full border border-white/20 px-3 py-1 font-ls-outfit text-[11px] text-white/65"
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
