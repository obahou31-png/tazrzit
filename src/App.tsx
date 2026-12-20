import { Component, type ErrorInfo, type ReactNode, useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { AboutPage, ContactPage } from './components/AboutAndContactPages';
import { AdminDashboardPage } from './components/AdminDashboardPage';
import { AtelierBagDrawer } from './components/AtelierBagDrawer';
import { formatAppliedSummary } from './components/AtelierShowcase';
import { AuthPage } from './components/AuthPage';
import {
  CATEGORIES_BG_VIDEO_URL,
  CategoriesPage,
  CollectionsPage,
} from './components/CategoriesAndCollectionsPages';
import { CheckoutPage } from './components/CheckoutPage';
import { CustomerDashboardPage } from './components/CustomerDashboardPage';
import { HomePage } from './components/HomePage';
import { LoopstackAtmosphere } from './components/LoopstackPrimitives';
import { MarketplaceFooter } from './components/MarketplaceFooter';
import { MarketplaceHeader } from './components/MarketplaceHeader';
import { NotFound404Page } from './components/NotFound404Page';
import { ProductDetailsPage } from './components/ProductDetailsPage';
import { QuickViewModal } from './components/QuickViewModal';
import { ShopPage } from './components/ShopPage';
import { SizeGuideModal } from './components/SizeGuideModal';
import { WhatsAppButton } from './components/WhatsAppButton';
import {
  CURATED_CATALOG_PRODUCTS,
  CURATED_CATEGORIES,
  CURATED_COLLECTIONS,
} from './data/catalogSeed';
import { ATELIER_PIECES } from './data/sizingData';
import { auth } from './firebase';
import {
  addServerCartItem,
  clearServerCart,
  fetchCatalogData,
  fetchCurrentSessionUser,
  fetchServerCart,
  fetchUserWishlistIds,
  logoutSession,
  removeServerCartItem,
  syncFirebaseSession,
  syncServerCart,
  syncWishlistToggleFirestore,
  updateServerCartItem,
} from './services/marketplaceService';
import {
  AuthenticatedUser,
  CartBagItem,
  CategoryRecord,
  CollectionRecord,
  MarketplaceProduct,
  PageRoute,
} from './types/marketplace';
import {
  AppliedSizeSelection,
  JewelryCategory,
  JewelryPiece,
  Locale,
} from './types/sizing';

const STORAGE_LOCALE_KEY = 'tazrzit_locale';
const STORAGE_PX_PER_MM_KEY = 'tazrzit_px_per_mm';
const STORAGE_APPLIED_SIZES_KEY = 'tazrzit_applied_sizes';
const STORAGE_BAG_KEY = 'tazrzit_marketplace_bag_v2';
const STORAGE_WISHLIST_KEY = 'tazrzit_wishlist';

const DEFAULT_PX_PER_MM = 3.78;

function readStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function resolveRouteFromUrl(catalogProducts: MarketplaceProduct[]): {
  route: PageRoute;
  product?: MarketplaceProduct;
} {
  if (typeof window === 'undefined') return { route: 'shop' };
  const params = new URLSearchParams(window.location.search);
  if (params.get('error') === '404' || params.get('notfound') === '1') {
    return { route: 'not-found' };
  }
  const cleanPath = window.location.pathname.replace(/\/+$/, '').toLowerCase() || '/';
  switch (cleanPath) {
    case '/':
    case '/shop':
      return { route: 'shop' };
    case '/home':
      return { route: 'home' };
    case '/categories':
      return { route: 'categories' };
    case '/collections':
      return { route: 'collections' };
    case '/about':
      return { route: 'about' };
    case '/contact':
      return { route: 'contact' };
    case '/auth':
    case '/login':
      return { route: 'auth' };
    case '/checkout':
      return { route: 'checkout' };
    case '/dashboard':
    case '/account':
      return { route: 'dashboard' };
    case '/admin':
      return { route: 'admin' };
    case '/product':
      return { route: 'product' };
    default: {
      if (cleanPath.startsWith('/product/')) {
        const slug = decodeURIComponent(cleanPath.slice('/product/'.length));
        const match = catalogProducts.find(
          (p) => p.slug.toLowerCase() === slug || p.id.toLowerCase() === slug
        );
        return match ? { route: 'product', product: match } : { route: 'not-found' };
      }
      return { route: 'not-found' };
    }
  }
}

class RouteErrorBoundary extends Component<
  { fallback: (resetError: () => void) => ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(err: Error, info: ErrorInfo) {
    console.error('TAZRZIT route error boundary caught:', err, info);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback(() => this.setState({ hasError: false }));
    }
    return this.props.children;
  }
}

export default function App() {
  const [locale, setLocale] = useState<Locale>(() => {
    const saved = window.localStorage.getItem(STORAGE_LOCALE_KEY);
    return saved === 'fr' || saved === 'ar' || saved === 'zgh' || saved === 'en' ? saved : 'en';
  });

  // Catalog State
  const [products, setProducts] = useState<MarketplaceProduct[]>(CURATED_CATALOG_PRODUCTS);
  const [categories, setCategories] = useState<CategoryRecord[]>(CURATED_CATEGORIES);
  const [collections, setCollections] = useState<CollectionRecord[]>(CURATED_COLLECTIONS);

  const [initialResolved] = useState(() => resolveRouteFromUrl(CURATED_CATALOG_PRODUCTS));

  // Shop / Products is the default landing page; unknown paths show 404
  const [activeRoute, setActiveRouteState] = useState<PageRoute>(initialResolved.route);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedCollection, setSelectedCollection] = useState<string>('all');

  const [activeProduct, setActiveProduct] = useState<MarketplaceProduct>(
    initialResolved.product || CURATED_CATALOG_PRODUCTS[0]
  );
  const [quickViewProduct, setQuickViewProduct] = useState<MarketplaceProduct | null>(null);

  const setActiveRoute = useCallback((route: PageRoute, productSlug?: string) => {
    setActiveRouteState(route);
    if (typeof window !== 'undefined' && route !== 'not-found') {
      const targetPath =
        route === 'shop'
          ? '/'
          : route === 'product' && productSlug
            ? `/product/${encodeURIComponent(productSlug)}`
            : `/${route}`;
      if (window.location.pathname !== targetPath || window.location.search) {
        window.history.pushState({ route }, '', targetPath);
      }
    }
  }, []);

  // Auth State (PostgreSQL session or Firebase Google Auth)
  const [currentUser, setCurrentUser] = useState<AuthenticatedUser | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);

  // Sizing Modal State (preserving all existing interactive sizing capabilities)
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [modalInitialCategory, setModalInitialCategory] = useState<JewelryCategory>('ring');
  const [sizingTargetProductId, setSizingTargetProductId] = useState<string | null>(null);
  const [pxPerMm, setPxPerMm] = useState<number>(() => {
    const saved = window.localStorage.getItem(STORAGE_PX_PER_MM_KEY);
    const num = saved ? parseFloat(saved) : NaN;
    return !Number.isNaN(num) && num >= 2.4 && num <= 6.0 ? num : DEFAULT_PX_PER_MM;
  });

  const [appliedSizes, setAppliedSizes] = useState<
    Record<string, AppliedSizeSelection | undefined>
  >(() => readStoredJson(STORAGE_APPLIED_SIZES_KEY, {}));

  // Cart & Wishlist
  const [isBagOpen, setIsBagOpen] = useState<boolean>(false);
  const [bagItems, setBagItems] = useState<CartBagItem[]>(() =>
    readStoredJson(STORAGE_BAG_KEY, [])
  );
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readStoredJson(STORAGE_WISHLIST_KEY, [])
  );

  // Sync HTML lang & dir attributes for EN/FR (LTR) and AR (RTL)
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
    window.localStorage.setItem(STORAGE_LOCALE_KEY, locale);
  }, [locale]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_PX_PER_MM_KEY, String(pxPerMm));
  }, [pxPerMm]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_APPLIED_SIZES_KEY, JSON.stringify(appliedSizes));
  }, [appliedSizes]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_BAG_KEY, JSON.stringify(bagItems));
  }, [bagItems]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_WISHLIST_KEY, JSON.stringify(wishlistIds));
  }, [wishlistIds]);

  const refreshCatalog = useCallback(async () => {
    const data = await fetchCatalogData();
    setProducts(data.products);
    setCategories(data.categories);
    setCollections(data.collections);
    setActiveProduct((prev) => data.products.find((p) => p.id === prev.id) || data.products[0]);

    const recheck = resolveRouteFromUrl(data.products);
    if (window.location.pathname.toLowerCase().startsWith('/product/')) {
      if (recheck.product) {
        setActiveProduct(recheck.product);
        setActiveRouteState('product');
      } else {
        setActiveRouteState('not-found');
      }
    }
  }, []);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  useEffect(() => {
    const onPopState = () => {
      const resolved = resolveRouteFromUrl(products);
      if (resolved.product) setActiveProduct(resolved.product);
      setActiveRouteState(resolved.route);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [products]);

  const hydrateAuthenticatedUserData = useCallback(
    async (user: AuthenticatedUser) => {
      try {
        const [remoteWish, syncedCart] = await Promise.all([
          fetchUserWishlistIds(user.uid).catch(() => []),
          syncServerCart(readStoredJson(STORAGE_BAG_KEY, [])).catch(() => null),
        ]);
        if (remoteWish.length > 0) {
          setWishlistIds((prev) => Array.from(new Set([...prev, ...remoteWish])));
        }
        if (syncedCart && syncedCart.items.length > 0) {
          setBagItems(syncedCart.items);
        }
      } catch {
        // non-fatal hydration
      }
    },
    []
  );

  // Restore server session (e.g. Remember-Me HttpOnly cookie) and guest cart on mount
  useEffect(() => {
    void fetchCurrentSessionUser().then((session) => {
      if (session) {
        setCurrentUser(session.user);
        setIsAdmin(session.isAdmin);
        void hydrateAuthenticatedUserData(session.user);
      } else {
        void fetchServerCart()
          .then((serverCart) => {
            if (serverCart.items.length > 0) {
              setBagItems(serverCart.items);
            }
          })
          .catch(() => {});
      }
    });
  }, [hydrateAuthenticatedUserData]);

  // Listen to Firebase Google Auth state changes and sync into PostgreSQL
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) return;
      const synced = await syncFirebaseSession().catch(() => null);
      if (synced) {
        setCurrentUser(synced.user);
        setIsAdmin(synced.isAdmin);
        void hydrateAuthenticatedUserData(synced.user);
      } else {
        setCurrentUser({
          uid: fbUser.uid,
          displayName: fbUser.displayName,
          email: fbUser.email,
          emailVerified: fbUser.emailVerified,
          role: 'customer',
          authSource: 'firebase',
        });
      }
    });
    return unsub;
  }, [hydrateAuthenticatedUserData]);

  const handleSignOut = async () => {
    await logoutSession();
    if (auth.currentUser) {
      await signOut(auth).catch(() => {});
    }
    setCurrentUser(null);
    setIsAdmin(false);
  };

  const handleOpenSizeGuide = (category?: JewelryCategory, targetProductId?: string) => {
    setModalInitialCategory(category ?? 'ring');
    setSizingTargetProductId(targetProductId ?? activeProduct?.id ?? null);
    setIsModalOpen(true);
  };

  const handleApplySize = (selection: AppliedSizeSelection) => {
    const targetId =
      sizingTargetProductId ||
      (selection.category === 'ring' ? 'takhwimt-tiznit' : 'tanbalt-anti-atlas');
    setAppliedSizes((prev) => ({
      ...prev,
      [targetId]: selection,
    }));
    setIsModalOpen(false);
  };

  const handleToggleWishlist = (productId: string) => {
    const willAdd = !wishlistIds.includes(productId);
    setWishlistIds((prev) =>
      willAdd ? [...prev, productId] : prev.filter((id) => id !== productId)
    );
    if (currentUser && currentUser.emailVerified) {
      void syncWishlistToggleFirestore(currentUser.uid, productId, willAdd);
    }
  };

  const handleAddToCart = (
    product: MarketplaceProduct,
    variant?: string,
    sizeSummary?: string,
    quantity = 1
  ) => {
    const unitPrice =
      typeof product.salePriceMad === 'number' &&
      product.salePriceMad > 0 &&
      product.salePriceMad < product.priceMad
        ? product.salePriceMad
        : product.priceMad;

    const appliedForPiece = appliedSizes[product.id];
    const resolvedSize =
      sizeSummary ||
      (appliedForPiece
        ? formatAppliedSummary(appliedForPiece, locale)
        : product.sizingCategory === 'ring'
          ? '17.32 mm · US 7 · UK N½'
          : product.sizingCategory === 'bracelet'
            ? '58.9 mm Ø · Standard'
            : variant || product.variants[0] || 'Standard Atelier Edition');

    const resolvedVariant = variant || product.variants[0] || 'Standard';

    setBagItems((prev) => {
      const existing = prev.find(
        (item) => item.productId === product.id && item.sizeSummary === resolvedSize
      );
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id && item.sizeSummary === resolvedSize
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          sku: product.sku,
          title: product.title,
          priceMad: unitPrice,
          imagePath: product.images[0],
          sizeSummary: resolvedSize,
          variant: resolvedVariant,
          sizingCategory: product.sizingCategory,
          quantity,
        },
      ];
    });

    void addServerCartItem({
      productId: product.id,
      variant: resolvedVariant,
      sizeSummary: resolvedSize,
      quantity,
    })
      .then((serverCart) => {
        if (serverCart.items.length > 0) {
          setBagItems(serverCart.items);
        }
      })
      .catch(() => {});
  };

  const handleUpdateBagQuantity = (
    productId: string,
    sizeSummary: string,
    delta: number
  ) => {
    const target = bagItems.find(
      (item) => item.productId === productId && item.sizeSummary === sizeSummary
    );
    const nextQty = target ? target.quantity + delta : 0;

    setBagItems((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.sizeSummary === sizeSummary
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );

    if (target?.itemId) {
      void updateServerCartItem(target.itemId, nextQty)
        .then((serverCart) => setBagItems(serverCart.items))
        .catch(() => {});
    }
  };

  const handleRemoveBagItem = (productId: string, sizeSummary: string) => {
    const target = bagItems.find(
      (item) => item.productId === productId && item.sizeSummary === sizeSummary
    );
    setBagItems((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && item.sizeSummary === sizeSummary)
      )
    );
    if (target?.itemId) {
      void removeServerCartItem(target.itemId)
        .then((serverCart) => setBagItems(serverCart.items))
        .catch(() => {});
    }
  };

  const handleClearBag = () => {
    setBagItems([]);
    void clearServerCart().catch(() => {});
  };

  const handleViewProduct = (product: MarketplaceProduct) => {
    setActiveProduct(product);
    setActiveRoute('product', product.slug);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cartCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);

  // Bridge activeProduct to WhatsAppButton's JewelryPiece shape
  const whatsappPiece: JewelryPiece =
    ATELIER_PIECES.find((p) => p.id === activeProduct.id) ?? {
      id: activeProduct.id,
      sku: activeProduct.sku,
      category: activeProduct.sizingCategory === 'bracelet' ? 'bracelet' : 'ring',
      title: activeProduct.title,
      subtitle: activeProduct.subtitle,
      description: activeProduct.description,
      priceMad: activeProduct.salePriceMad || activeProduct.priceMad,
      silverPurity: activeProduct.silverPurity,
      weightGrams: activeProduct.weightGrams,
      dimensionsSummary: activeProduct.dimensionsSummary,
      origin: activeProduct.origin,
      craftsmanshipNote: activeProduct.craftsmanshipNote,
      imagePath: activeProduct.images[0],
      defaultWideBand: activeProduct.defaultWideBand,
    };

  const isLoopstackPage = activeRoute !== 'home';

  const render404Page = (onRecover?: () => void) => (
    <>
      <NotFound404Page
        locale={locale}
        isSignedIn={Boolean(currentUser)}
        onNavigate={(route) => {
          onRecover?.();
          setActiveRoute(route);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onSelectCategory={(slug) => {
          onRecover?.();
          setSelectedCategory(slug);
          setSelectedCollection('all');
          setActiveRoute('shop');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onSelectCollection={(slug) => {
          onRecover?.();
          setSelectedCollection(slug);
          setSelectedCategory('all');
          setActiveRoute('shop');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenSizeGuide={(cat) => handleOpenSizeGuide(cat)}
      />
      <SizeGuideModal
        isOpen={isModalOpen}
        locale={locale}
        initialCategory={modalInitialCategory}
        pxPerMm={pxPerMm}
        onChangePxPerMm={setPxPerMm}
        onResetCalibration={() => setPxPerMm(DEFAULT_PX_PER_MM)}
        onClose={() => setIsModalOpen(false)}
        onApplySize={handleApplySize}
      />
    </>
  );

  if (activeRoute === 'not-found') {
    return render404Page();
  }

  return (
    <RouteErrorBoundary fallback={(resetError) => render404Page(resetError)}>
    <div
      data-loopstack-shell={isLoopstackPage ? '' : undefined}
      className={`relative flex min-h-screen flex-col ${
        isLoopstackPage ? 'bg-[#000000] text-[#ffffff]' : 'bg-[#0B0C0E] text-[#F5F0E8]'
      }`}
    >
      <LoopstackAtmosphere
        active={isLoopstackPage}
        locale={locale}
        backgroundVideoUrl={activeRoute === 'categories' ? CATEGORIES_BG_VIDEO_URL : undefined}
        fullScreenVideo={activeRoute === 'categories'}
      />

      <MarketplaceHeader
        locale={locale}
        onChangeLocale={setLocale}
        activeRoute={activeRoute}
        onNavigate={setActiveRoute}
        onOpenSizeGuide={(cat) => handleOpenSizeGuide(cat)}
        cartCount={cartCount}
        wishlistCount={wishlistIds.length}
        isSignedIn={Boolean(currentUser)}
        isAdmin={isAdmin}
        onOpenBag={() => setIsBagOpen(true)}
        loopstackMode={isLoopstackPage}
      />

      <div className="relative z-10 flex-1">
        {activeRoute === 'shop' && (
          <ShopPage
            locale={locale}
            products={products}
            categories={categories}
            collections={collections}
            wishlistIds={wishlistIds}
            selectedCategory={selectedCategory}
            selectedCollection={selectedCollection}
            onSelectCategory={setSelectedCategory}
            onSelectCollection={setSelectedCollection}
            onToggleWishlist={handleToggleWishlist}
            onQuickView={setQuickViewProduct}
            onViewProduct={handleViewProduct}
            onAddToCart={(p) => handleAddToCart(p)}
            onOpenSizeGuide={(cat) => handleOpenSizeGuide(cat)}
          />
        )}

        {activeRoute === 'home' && (
          <HomePage
            locale={locale}
            products={products}
            categories={categories}
            collections={collections}
            wishlistIds={wishlistIds}
            onNavigate={setActiveRoute}
            onSelectCategoryAndGoShop={(slug) => {
              setSelectedCategory(slug);
              setSelectedCollection('all');
              setActiveRoute('shop');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectCollectionAndGoShop={(slug) => {
              setSelectedCollection(slug);
              setSelectedCategory('all');
              setActiveRoute('shop');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onToggleWishlist={handleToggleWishlist}
            onQuickView={setQuickViewProduct}
            onViewProduct={handleViewProduct}
            onAddToCart={(p) => handleAddToCart(p)}
          />
        )}

        {activeRoute === 'categories' && (
          <CategoriesPage
            locale={locale}
            categories={categories}
            products={products}
            onSelectCategory={(slug) => {
              setSelectedCategory(slug);
              setSelectedCollection('all');
              setActiveRoute('shop');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeRoute === 'collections' && (
          <CollectionsPage
            locale={locale}
            collections={collections}
            products={products}
            onSelectCollection={(slug) => {
              setSelectedCollection(slug);
              setSelectedCategory('all');
              setActiveRoute('shop');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeRoute === 'about' && (
          <AboutPage
            locale={locale}
            onOpenSizeGuide={(cat) => handleOpenSizeGuide(cat)}
          />
        )}

        {activeRoute === 'contact' && <ContactPage locale={locale} />}

        {activeRoute === 'product' && activeProduct && (
          <ProductDetailsPage
            product={activeProduct}
            allProducts={products}
            locale={locale}
            isWishlisted={wishlistIds.includes(activeProduct.id)}
            wishlistIds={wishlistIds}
            appliedSize={appliedSizes[activeProduct.id]}
            currentUser={
              currentUser
                ? {
                    uid: currentUser.uid,
                    displayName: currentUser.displayName,
                    email: currentUser.email,
                    emailVerified: currentUser.emailVerified,
                  }
                : null
            }
            onBack={() => setActiveRoute('shop')}
            onNavigate={setActiveRoute}
            onToggleWishlist={handleToggleWishlist}
            onOpenSizeGuide={(cat, pid) => handleOpenSizeGuide(cat, pid)}
            onAddToCart={handleAddToCart}
            onBuyNow={(p, variant, sizeSummary, qty) => {
              handleAddToCart(p, variant, sizeSummary, qty);
              setActiveRoute('checkout');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onViewProduct={handleViewProduct}
            onQuickView={setQuickViewProduct}
          />
        )}

        {activeRoute === 'auth' && (
          <AuthPage
            locale={locale}
            currentUser={currentUser}
            onAuthUpdated={(user, adminFlag) => {
              setCurrentUser(user);
              setIsAdmin(adminFlag);
              void hydrateAuthenticatedUserData(user);
            }}
            onSuccessNavigate={() => setActiveRoute('dashboard')}
          />
        )}

        {activeRoute === 'checkout' && (
          <CheckoutPage
            locale={locale}
            items={bagItems}
            currentUser={
              currentUser
                ? {
                    uid: currentUser.uid,
                    displayName: currentUser.displayName,
                    email: currentUser.email,
                    emailVerified: currentUser.emailVerified,
                  }
                : null
            }
            onUpdateQuantity={handleUpdateBagQuantity}
            onRemoveItem={handleRemoveBagItem}
            onClearBag={handleClearBag}
            onNavigate={setActiveRoute}
            onOrderCreated={() => {
              void refreshCatalog();
            }}
          />
        )}

        {activeRoute === 'dashboard' && (
          <CustomerDashboardPage
            locale={locale}
            onChangeLocale={setLocale}
            currentUser={currentUser}
            products={products}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onViewProduct={handleViewProduct}
            onNavigate={setActiveRoute}
            onSignOut={handleSignOut}
            onUserUpdated={(updatedUser) => setCurrentUser(updatedUser)}
          />
        )}

        {activeRoute === 'admin' && (
          <AdminDashboardPage
            locale={locale}
            isAdmin={isAdmin}
            adminUid={currentUser?.uid || null}
            products={products}
            categories={categories}
            collections={collections}
            onRefreshCatalog={refreshCatalog}
          />
        )}
      </div>

      <MarketplaceFooter
        locale={locale}
        onNavigate={setActiveRoute}
        onOpenSizeGuide={() => handleOpenSizeGuide('ring')}
        loopstackMode={isLoopstackPage}
      />

      {/* Quick View Modal */}
      <QuickViewModal
        product={quickViewProduct}
        locale={locale}
        isWishlisted={quickViewProduct ? wishlistIds.includes(quickViewProduct.id) : false}
        appliedSizeSummary={
          quickViewProduct && appliedSizes[quickViewProduct.id]
            ? formatAppliedSummary(appliedSizes[quickViewProduct.id]!, locale)
            : undefined
        }
        onClose={() => setQuickViewProduct(null)}
        onToggleWishlist={handleToggleWishlist}
        onOpenSizeGuide={(cat, pid) => handleOpenSizeGuide(cat, pid)}
        onAddToCart={(p, variant, sizeSummary) =>
          handleAddToCart(p, variant, sizeSummary, 1)
        }
        onViewDetails={handleViewProduct}
      />

      {/* Preserved Interactive Ring & Bracelet Size Guide Modal */}
      <SizeGuideModal
        isOpen={isModalOpen}
        locale={locale}
        initialCategory={modalInitialCategory}
        pxPerMm={pxPerMm}
        onChangePxPerMm={setPxPerMm}
        onResetCalibration={() => setPxPerMm(DEFAULT_PX_PER_MM)}
        onClose={() => setIsModalOpen(false)}
        onApplySize={handleApplySize}
      />

      {/* Persistent Atelier Bag Drawer */}
      <AtelierBagDrawer
        isOpen={isBagOpen}
        locale={locale}
        items={bagItems}
        onClose={() => setIsBagOpen(false)}
        onUpdateQuantity={handleUpdateBagQuantity}
        onRemoveItem={handleRemoveBagItem}
        onClearBag={handleClearBag}
        onCheckout={() => {
          setActiveRoute('checkout');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Preserved Floating WhatsApp Concierge */}
      <WhatsAppButton
        locale={locale}
        activePiece={whatsappPiece}
        appliedSize={appliedSizes[whatsappPiece.id]}
      />
    </div>
    </RouteErrorBoundary>
  );
}
