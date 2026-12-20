import React, { useMemo, useState } from 'react';
import {
  RotateCcw,
  Ruler,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { MARKETPLACE_TRANSLATIONS } from '../data/marketplaceTranslations';
import { formatMad } from '../data/sizingData';
import {
  CategoryRecord,
  CollectionRecord,
  MarketplaceProduct,
  SortOption,
} from '../types/marketplace';
import { JewelryCategory, Locale } from '../types/sizing';
import { AtelierVideoSpotlight } from './AtelierVideoSpotlight';
import { HeroPortrait3D } from './HeroPortrait3D';
import {
  LoopstackEditorialBar,
  LoopstackPillButton,
  LoopstackWordReveal,
} from './LoopstackPrimitives';
import { ProductCard } from './ProductCard';

interface ShopPageProps {
  locale: Locale;
  products: MarketplaceProduct[];
  categories: CategoryRecord[];
  collections: CollectionRecord[];
  wishlistIds: string[];
  selectedCategory: string;
  selectedCollection: string;
  onSelectCategory: (slug: string) => void;
  onSelectCollection: (slug: string) => void;
  onToggleWishlist: (productId: string) => void;
  onQuickView: (product: MarketplaceProduct) => void;
  onViewProduct: (product: MarketplaceProduct) => void;
  onAddToCart: (product: MarketplaceProduct) => void;
  onOpenSizeGuide: (category?: JewelryCategory) => void;
}

const SHOP_LOOPSTACK_COPY: Record<
  Locale,
  {
    eyebrowLeft: string;
    eyebrowRight: string;
    filtersLabel: string;
    sizingStudioTitle: string;
    sizingStudioBody: string;
    atelierQuoteLeft: string;
    atelierQuoteRight: string;
    statPieces: string;
    stat3D: string;
    statAteliers: string;
  }
> = {
  en: {
    eyebrowLeft: 'Tiznit Atelier Vault',
    eyebrowRight: 'Silver. Gold. Timeless.',
    filtersLabel: 'Filters',
    sizingStudioTitle: 'Millimeter Calibration Studio',
    sizingStudioBody:
      'Calibrate your display in millimeters for exact Amazigh signet & cuff sizing before casting.',
    atelierQuoteLeft: 'Curated Heritage',
    atelierQuoteRight: 'Forge. Craft. Repeat.',
    statPieces: 'Pieces',
    stat3D: '3D Models',
    statAteliers: 'Collections',
  },
  fr: {
    eyebrowLeft: 'Coffre Atelier de Tiznit',
    eyebrowRight: 'Argent. Or. Éternel.',
    filtersLabel: 'Filtres',
    sizingStudioTitle: 'Studio de Mesure Millimétrique',
    sizingStudioBody:
      'Calibrez votre écran au millimètre pour ajuster bagues et manchettes amazighes.',
    atelierQuoteLeft: 'Héritage Choisi',
    atelierQuoteRight: 'Forger. Ciseler. Répéter.',
    statPieces: 'Pièces',
    stat3D: 'Modèles 3D',
    statAteliers: 'Collections',
  },
  ar: {
    eyebrowLeft: 'خزانة محترف تيزنيت',
    eyebrowRight: 'فضة. ذهب. خلود.',
    filtersLabel: 'التصفية',
    sizingStudioTitle: 'استوديو المعايرة بالمليمتر',
    sizingStudioBody:
      'عاير شاشتك بالمليمتر لاختيار مقاس الخواتم والأساور الأمازيغية بدقة.',
    atelierQuoteLeft: 'تراث مختار',
    atelierQuoteRight: 'صياغة. إتقان. خلود.',
    statPieces: 'قطعة',
    stat3D: 'مجسمات 3D',
    statAteliers: 'مجموعات',
  },
  zgh: {
    eyebrowLeft: 'ⴰⵙⴰⵢⵔⴰⵔ ⵏ ⵜⵉⵣⵏⵉⵜ',
    eyebrowRight: 'ⴰⵥⵕⴼ. ⵓⵔⵖ. ⴰⵖⵍⴰⵍ.',
    filtersLabel: 'ⵉⵙⵜⴰⵢⵏ',
    sizingStudioTitle: 'ⴰⵙⴰⵢⵔⴰⵔ ⵏ ⵡⴰⴽⵜⵓ ⵙ ⵓⵎⵉⵍⵉⵎⵉⵜⵔ',
    sizingStudioBody:
      'ⵙⵙⵖⵜ ⴰⵙⴽⵏ ⵏⵏⴽ ⵙ ⵓⵎⵉⵍⵉⵎⵉⵜⵔ ⵉ ⵡⴰⴽⵜⵓ ⵉⵏⵖⴷⵏ ⵏ ⵜⵅⴰⵜⴰⵎⵉⵏ ⴷ ⵜⵏⴱⴰⵍⵉⵏ.',
    atelierQuoteLeft: 'ⵜⴰⵢⵙⵉ ⵉⵜⵜⵓⵙⵜⵉⵏ',
    atelierQuoteRight: 'ⵜⴰⵥⵓⵕⵉ. ⵜⵉⵏⴷⴰⵎⵜ. ⵜⵉⴳⴳⵉⵜ.',
    statPieces: 'ⵜⵉⵖⴰⵡⵙⵉⵡⵉⵏ',
    stat3D: 'ⵉⵙⴽⴰⵏⵏ 3D',
    statAteliers: 'ⵉⴳⵔⴰⵡⵏ',
  },
};

export const ShopPage: React.FC<ShopPageProps> = ({
  locale,
  products,
  categories,
  collections,
  wishlistIds,
  selectedCategory,
  selectedCollection,
  onSelectCategory,
  onSelectCollection,
  onToggleWishlist,
  onQuickView,
  onViewProduct,
  onAddToCart,
  onOpenSizeGuide,
}) => {
  const mt = MARKETPLACE_TRANSLATIONS[locale];
  const copy = SHOP_LOOPSTACK_COPY[locale];

  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [maxPrice, setMaxPrice] = useState<number>(15000);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [onlyNew, setOnlyNew] = useState<boolean>(false);
  const [onlyBest, setOnlyBest] = useState<boolean>(false);
  const [onlyFeatured, setOnlyFeatured] = useState<boolean>(false);
  const [only3D, setOnly3D] = useState<boolean>(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState<boolean>(false);

  const total3DCount = useMemo(
    () => products.filter((p) => p.model3dUrl && p.model3dUrl.trim().length > 0).length,
    [products]
  );

  // Live autocomplete suggestions from real catalog
  const suggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter((p) => {
        const title = `${p.title.en} ${p.title.fr} ${p.title.ar} ${p.title.zgh}`.toLowerCase();
        const sku = p.sku.toLowerCase();
        const tags = p.tags.join(' ').toLowerCase();
        const origin = p.origin[locale].toLowerCase();
        return title.includes(q) || sku.includes(q) || tags.includes(q) || origin.includes(q);
      })
      .slice(0, 6);
  }, [products, searchQuery, locale]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedCategory !== 'all' && p.categorySlug !== selectedCategory) return false;
      if (selectedCollection !== 'all' && p.collectionSlug !== selectedCollection) return false;
      const effectivePrice =
        typeof p.salePriceMad === 'number' && p.salePriceMad > 0 ? p.salePriceMad : p.priceMad;
      if (effectivePrice > maxPrice) return false;
      if (inStockOnly && (!p.inStock || p.stockQuantity <= 0)) return false;
      if (onlyNew && !p.newArrival) return false;
      if (onlyBest && !p.bestSeller) return false;
      if (onlyFeatured && !p.featured) return false;
      if (only3D && !(p.model3dUrl && p.model3dUrl.trim().length > 0)) return false;

      if (q) {
        const hay = `${p.title.en} ${p.title.fr} ${p.title.ar} ${p.title.zgh} ${p.subtitle[locale]} ${p.description[locale]} ${p.sku} ${p.tags.join(' ')} ${p.origin[locale]}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const getPrice = (p: MarketplaceProduct) =>
      typeof p.salePriceMad === 'number' && p.salePriceMad > 0 ? p.salePriceMad : p.priceMad;

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'price_asc':
          return getPrice(a) - getPrice(b);
        case 'price_desc':
          return getPrice(b) - getPrice(a);
        case 'rating_desc':
          return b.ratingAvg - a.ratingAvg || b.reviewCount - a.reviewCount;
        case 'newest':
          return Number(b.newArrival) - Number(a.newArrival);
        case 'featured':
        default:
          return Number(b.featured) - Number(a.featured) || Number(b.bestSeller) - Number(a.bestSeller);
      }
    });
  }, [
    products,
    selectedCategory,
    selectedCollection,
    maxPrice,
    inStockOnly,
    onlyNew,
    onlyBest,
    onlyFeatured,
    only3D,
    searchQuery,
    sortBy,
    locale,
  ]);

  const resetAllFilters = () => {
    setSearchQuery('');
    onSelectCategory('all');
    onSelectCollection('all');
    setMaxPrice(15000);
    setInStockOnly(false);
    setOnlyNew(false);
    setOnlyBest(false);
    setOnlyFeatured(false);
    setOnly3D(false);
    setSortBy('featured');
  };

  return (
    <main className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:px-8">
      {/* ====================================================================
          LOOPSTACK EDITORIAL HERO MASTHEAD
          ==================================================================== */}
      <section className="text-center">
        <div className="mx-auto max-w-4xl">
          <LoopstackWordReveal
            as="h1"
            text={mt.shopHeroTitle}
            staggerSec={0.1}
            className="font-ls-serif text-4xl font-normal leading-[1.15] tracking-[-0.015em] text-white drop-shadow-[0_4px_30px_rgba(0,0,0,0.5)] sm:text-5xl lg:text-[3.2rem]"
          />
          <p className="mx-auto mt-5 max-w-2xl font-ls-outfit text-sm leading-relaxed text-white/70 sm:text-base">
            {mt.shopHeroSubtitle}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
            <LoopstackPillButton
              type="button"
              onClick={() => onOpenSizeGuide('ring')}
              label={mt.navSizeGuide}
              icon={<Ruler className="h-4 w-4" aria-hidden="true" />}
              showNeonDot
            />
          </div>
        </div>

        {/* Two-sided Editorial Bar & Thin Hairline Divider */}
        <LoopstackEditorialBar
          leftLabel={copy.eyebrowLeft}
          rightLabel={copy.eyebrowRight}
          className="mt-12 text-start"
        />
      </section>

      {/* ====================================================================
          SEARCH BAR, TELEMETRY STATS & 3D / VIDEO ATELIER SHOWCASE DIPTYCH
          ==================================================================== */}
      <section className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left: Live Search + Category Pills + Minimal Stats */}
        <div className="lg:col-span-7 space-y-6">
          <div className="relative flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/50"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => window.setTimeout(() => setShowSuggestions(false), 180)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                placeholder={mt.searchPlaceholder}
                aria-label={mt.searchPlaceholder}
                className="w-full rounded-full border border-white/18 bg-black/85 py-3.5 pe-10 ps-11 font-ls-outfit text-sm text-white placeholder:text-white/40 focus:border-white focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={mt.searchClear}
                  className="apple-glass-icon absolute end-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}

              {/* Autocomplete Suggestions Dropdown */}
              {showSuggestions && suggestions.length > 0 && (
                <div className="absolute start-0 end-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-white/20 bg-black shadow-2xl">
                  <div className="border-b border-white/15 px-4 py-2 font-ls-outfit text-[11px] font-medium uppercase tracking-wider text-[#39FF14]">
                    {mt.searchSuggestionsLabel}
                  </div>
                  <ul>
                    {suggestions.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            setShowSuggestions(false);
                            onViewProduct(item);
                          }}
                          className="flex w-full cursor-pointer items-center justify-between gap-3 border-b border-white/10 px-4 py-2.5 text-start transition-colors hover:bg-white/10"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <img
                              src={item.images[0]}
                              alt=""
                              referrerPolicy="no-referrer"
                              className="h-9 w-9 shrink-0 rounded-lg border border-white/20 object-cover"
                            />
                            <div className="min-w-0">
                              <p className="truncate font-ls-serif text-sm text-white">
                                {item.title[locale]}
                              </p>
                              <p className="font-data text-[11px] text-white/50">
                                {item.sku} · {item.origin[locale]}
                              </p>
                            </div>
                          </div>
                          <span className="font-ls-outfit shrink-0 text-sm font-medium text-white">
                            {formatMad(
                              item.salePriceMad && item.salePriceMad > 0
                                ? item.salePriceMad
                                : item.priceMad,
                              locale
                            )}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => onSelectCategory(e.target.value)}
              aria-label={mt.allCategories}
              className="rounded-full border border-white/18 bg-black/85 px-5 py-3.5 font-ls-outfit text-sm text-white focus:border-white focus:outline-none sm:w-56"
            >
              <option value="all">{mt.allCategories}</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name[locale]}
                </option>
              ))}
            </select>
          </div>

          {/* Horizontal Category Pill Tabs */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onSelectCategory('all')}
              className={`px-4 py-2 text-xs font-medium whitespace-nowrap ${
                selectedCategory === 'all' ? 'loopstack-pill-btn-inverted' : 'loopstack-pill-btn'
              }`}
            >
              {mt.allCategories}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.slug)}
                className={`px-4 py-2 text-xs font-medium whitespace-nowrap ${
                  selectedCategory === cat.slug
                    ? 'loopstack-pill-btn-inverted'
                    : 'loopstack-pill-btn'
                }`}
              >
                {cat.name[locale]}
              </button>
            ))}
          </div>

          {/* Clean Hairline Stats Row */}
          <dl className="grid grid-cols-3 gap-4 rounded-2xl border border-white/18 bg-black/80 p-5">
            <div>
              <dt className="font-ls-outfit text-[11px] uppercase tracking-wider text-white/50">
                {copy.statPieces}
              </dt>
              <dd className="mt-1 font-ls-general text-2xl font-normal text-white tabular-nums sm:text-3xl">
                {products.length}
              </dd>
            </div>
            <div className="border-s border-white/15 ps-4">
              <dt className="font-ls-outfit text-[11px] uppercase tracking-wider text-white/50">
                {copy.stat3D}
              </dt>
              <dd className="mt-1 flex items-center gap-2 font-ls-general text-2xl font-normal text-white tabular-nums sm:text-3xl">
                <span>{total3DCount}</span>
                <span className="h-2 w-2 rounded-full bg-[#39FF14]" aria-hidden="true" />
              </dd>
            </div>
            <div className="border-s border-white/15 ps-4">
              <dt className="font-ls-outfit text-[11px] uppercase tracking-wider text-white/50">
                {copy.statAteliers}
              </dt>
              <dd className="mt-1 font-ls-general text-2xl font-normal text-white tabular-nums sm:text-3xl">
                {collections.length}
              </dd>
            </div>
          </dl>
        </div>

        {/* Right: 3D Relief & Atelier Video Diptych (solid black surface — no backdrop-blur near WebGL) */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-white/18 bg-black p-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <HeroPortrait3D
                locale={locale}
                compact
                onExploreHeritage={() => onSelectCategory('heritage-accessories')}
              />
              <AtelierVideoSpotlight
                locale={locale}
                compact
                onExploreCuff={() => {
                  const target =
                    products.find((p) => p.id === 'pdf-14-enamel-coin-hinged-cuffs') ||
                    products.find((p) => p.categorySlug === 'bracelets');
                  if (target) {
                    onViewProduct(target);
                  } else {
                    onSelectCategory('bracelets');
                  }
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          FILTERS + CATALOG GRID
          ==================================================================== */}
      <section className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Mobile Filter Toggle */}
        <div className="flex items-center justify-between lg:hidden">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className="apple-glass-icon inline-flex cursor-pointer items-center gap-2 px-4 py-2 text-xs font-medium"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>{copy.filtersLabel}</span>
          </button>
          <span className="font-data text-xs text-white/60">
            {filteredProducts.length} {mt.resultsCount}
          </span>
        </div>

        {/* Left Filter Console */}
        <aside
          className={`space-y-6 lg:col-span-3 ${
            mobileFiltersOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="space-y-6 rounded-2xl border border-white/18 bg-black/80 p-6">
            <div className="flex items-center justify-between border-b border-white/15 pb-3">
              <span className="font-ls-outfit text-xs font-medium uppercase tracking-wider text-white">
                {mt.filterHighlights}
              </span>
              <button
                type="button"
                onClick={resetAllFilters}
                className="apple-glass-badge inline-flex cursor-pointer items-center gap-1.5 px-3 py-1 font-ls-outfit text-xs"
              >
                <RotateCcw className="h-3 w-3" />
                <span>{mt.resetFilters}</span>
              </button>
            </div>

            {/* Collection Filter */}
            <div>
              <label
                htmlFor="filter-collection"
                className="block font-ls-outfit text-xs font-medium text-white/80"
              >
                {mt.allCollections}
              </label>
              <select
                id="filter-collection"
                value={selectedCollection}
                onChange={(e) => onSelectCollection(e.target.value)}
                className="mt-2 w-full rounded-full border border-white/18 bg-black px-4 py-2.5 font-ls-outfit text-xs text-white focus:border-white focus:outline-none"
              >
                <option value="all">{mt.allCollections}</option>
                {collections.map((col) => (
                  <option key={col.id} value={col.slug}>
                    {col.name[locale]} ({col.region})
                  </option>
                ))}
              </select>
            </div>

            {/* Price Range */}
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-ls-outfit font-medium text-white/80">
                  {mt.filterPriceRange}
                </span>
                <span className="font-ls-outfit text-xs font-medium text-[#39FF14] tabular-nums">
                  {mt.maxPriceLabel} {formatMad(maxPrice, locale)}
                </span>
              </div>
              <input
                type="range"
                min={1000}
                max={15000}
                step={250}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="tazrzit-slider mt-3"
              />
            </div>

            {/* Availability & Highlights */}
            <div className="space-y-3 border-t border-white/15 pt-4 font-ls-outfit text-xs">
              <p className="font-medium text-white/80">{mt.filterAvailability}</p>
              <label className="flex cursor-pointer items-center gap-2.5 text-white/65 hover:text-white">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="accent-[#39FF14]"
                />
                <span>{mt.inStockOnly}</span>
              </label>

              <label className="flex cursor-pointer items-center gap-2.5 text-white/65 hover:text-white">
                <input
                  type="checkbox"
                  checked={onlyNew}
                  onChange={(e) => setOnlyNew(e.target.checked)}
                  className="accent-[#39FF14]"
                />
                <span>{mt.onlyNewArrivals}</span>
              </label>

              <label className="flex cursor-pointer items-center gap-2.5 text-white/65 hover:text-white">
                <input
                  type="checkbox"
                  checked={onlyBest}
                  onChange={(e) => setOnlyBest(e.target.checked)}
                  className="accent-[#39FF14]"
                />
                <span>{mt.onlyBestSellers}</span>
              </label>

              <label className="flex cursor-pointer items-center gap-2.5 text-white/65 hover:text-white">
                <input
                  type="checkbox"
                  checked={onlyFeatured}
                  onChange={(e) => setOnlyFeatured(e.target.checked)}
                  className="accent-[#39FF14]"
                />
                <span>{mt.onlyFeatured}</span>
              </label>

              <label className="flex cursor-pointer items-center gap-2.5 text-white">
                <input
                  type="checkbox"
                  checked={only3D}
                  onChange={(e) => setOnly3D(e.target.checked)}
                  className="accent-[#39FF14]"
                />
                <span>{mt.only3D}</span>
              </label>
            </div>
          </div>

          {/* Interactive Sizing Studio Card */}
          <div className="rounded-2xl border border-white/18 bg-black/80 p-6">
            <p className="font-ls-general text-base font-normal text-white">
              {copy.sizingStudioTitle}
            </p>
            <p className="mt-2 font-ls-outfit text-xs leading-relaxed text-white/60">
              {copy.sizingStudioBody}
            </p>
            <div className="mt-5">
              <LoopstackPillButton
                type="button"
                compact
                onClick={() => onOpenSizeGuide('ring')}
                label={mt.navSizeGuide}
                icon={<Ruler className="h-3.5 w-3.5" aria-hidden="true" />}
                showNeonDot
                className="w-full"
              />
            </div>
          </div>
        </aside>

        {/* Right Product Catalog Grid */}
        <section className="lg:col-span-9">
          {/* Sorting & Result Count Bar */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-full border border-white/18 bg-black/80 px-5 py-3">
            <div className="flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-[#39FF14]" aria-hidden="true" />
              <span className="font-ls-general text-lg font-normal text-white tabular-nums">
                {filteredProducts.length}
              </span>
              <span className="font-ls-outfit text-xs uppercase tracking-wider text-white/55">
                {mt.resultsCount}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <label
                htmlFor="sort-select"
                className="font-ls-outfit text-xs text-white/55"
              >
                {mt.sortByLabel}:
              </label>
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="rounded-full border border-white/18 bg-black px-4 py-1.5 font-ls-outfit text-xs text-white focus:border-white focus:outline-none"
              >
                <option value="featured">{mt.sortFeatured}</option>
                <option value="price_asc">{mt.sortPriceAsc}</option>
                <option value="price_desc">{mt.sortPriceDesc}</option>
                <option value="rating_desc">{mt.sortRatingDesc}</option>
                <option value="newest">{mt.sortNewest}</option>
              </select>
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-white/18 bg-black/80 p-12 text-center">
              <p className="font-ls-outfit text-sm text-white/65">{mt.noProductsFound}</p>
              <div className="mt-5 flex justify-center">
                <LoopstackPillButton
                  type="button"
                  compact
                  onClick={resetAllFilters}
                  label={mt.resetFilters}
                  icon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
                  showNeonDot
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  locale={locale}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onToggleWishlist={onToggleWishlist}
                  onQuickView={onQuickView}
                  onViewProduct={onViewProduct}
                  onAddToCart={onAddToCart}
                />
              ))}
            </div>
          )}
        </section>
      </section>

      <LoopstackEditorialBar
        leftLabel={copy.atelierQuoteLeft}
        rightLabel={copy.atelierQuoteRight}
        className="mt-16"
      />
    </main>
  );
};
