import React, { useMemo, useState } from 'react';
import {
  RotateCcw,
  Ruler,
  Search,
  SlidersHorizontal,
  Sparkles,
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

  // Live autocomplete suggestions from real catalog
  const suggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter((p) => {
        const title = `${p.title.en} ${p.title.fr} ${p.title.ar}`.toLowerCase();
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
        const hay = `${p.title.en} ${p.title.fr} ${p.title.ar} ${p.subtitle[locale]} ${p.description[locale]} ${p.sku} ${p.tags.join(' ')} ${p.origin[locale]}`.toLowerCase();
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
    <main className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      {/* eBay-Inspired Marketplace Search & 3D + Video Hero */}
      <section className="border border-[#2D3138] bg-[#131518] p-5 sm:p-7">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-widest text-[#DFC080]">
                  Tiznit · Tafraout · Anti-Atlas
                </p>
                <h1 className="font-display mt-1.5 text-3xl font-semibold text-[#F5F0E8] sm:text-4xl">
                  {mt.shopHeroTitle}
                </h1>
                <p className="mt-1.5 max-w-2xl text-sm text-[#D9C8AD]">
                  {mt.shopHeroSubtitle}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onOpenSizeGuide('ring')}
                className="inline-flex shrink-0 cursor-pointer items-center gap-2 self-start border border-[#C9A661] bg-[#1B1D22] px-4 py-2.5 text-xs font-semibold text-[#DFC080] transition-colors hover:bg-[#C9A661] hover:text-[#0B0C0E]"
              >
                <Ruler className="h-4 w-4" aria-hidden="true" />
                <span>{mt.navSizeGuide}</span>
              </button>
            </div>

            {/* Prominent Marketplace Search Bar with Live Autocomplete */}
            <div className="relative mt-6">
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C9A661]"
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
                className="w-full border border-[#C9A661]/60 bg-[#0B0C0E] py-3.5 pe-10 ps-11 text-sm text-[#F5F0E8] placeholder:text-[#8E95A0] focus:border-[#DFC080] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={mt.searchClear}
                  className="absolute end-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#8E95A0] hover:text-[#F5F0E8]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}

              {/* Autocomplete Suggestions Dropdown */}
              {showSuggestions && suggestions.length > 0 && (
                <div className="absolute start-0 end-0 top-full z-20 mt-1 border border-[#C9A661] bg-[#131518] shadow-2xl">
                  <div className="border-b border-[#2D3138] px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#A7ADB7]">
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
                          className="flex w-full cursor-pointer items-center justify-between gap-3 border-b border-[#2D3138]/60 px-4 py-2.5 text-start hover:bg-[#1B1D22]"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={item.images[0]}
                              alt=""
                              referrerPolicy="no-referrer"
                              className="h-9 w-9 shrink-0 border border-[#2D3138] object-cover"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-[#F5F0E8]">
                                {item.title[locale]}
                              </p>
                              <p className="font-data text-[11px] text-[#A7ADB7]">
                                {item.sku} · {item.origin[locale]}
                              </p>
                            </div>
                          </div>
                          <span className="font-data shrink-0 text-xs font-semibold text-[#DFC080]">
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
              className="border border-[#2D3138] bg-[#0B0C0E] px-4 py-3.5 text-sm text-[#F5F0E8] focus:border-[#C9A661] focus:outline-none sm:w-56"
            >
              <option value="all">{mt.allCategories}</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name[locale]}
                </option>
              ))}
            </select>
          </div>

          {/* Horizontal Category Tabs */}
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onSelectCategory('all')}
              className={`cursor-pointer border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                selectedCategory === 'all'
                  ? 'border-[#C9A661] bg-[#C9A661] text-[#0B0C0E] font-semibold'
                  : 'border-[#2D3138] bg-[#0B0C0E] text-[#C2C8D0] hover:border-[#C9A661]'
              }`}
            >
              {mt.allCategories}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.slug)}
                className={`cursor-pointer border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  selectedCategory === cat.slug
                    ? 'border-[#C9A661] bg-[#C9A661] text-[#0B0C0E] font-semibold'
                    : 'border-[#2D3138] bg-[#0B0C0E] text-[#C2C8D0] hover:border-[#C9A661]'
                }`}
              >
                {cat.name[locale]}
              </button>
            ))}
          </div>
        </div>
          </div>

          {/* Harmonized 3D Portrait Relief & Atelier Video Diptych */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-5">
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
      </section>

      {/* Main Split: Left eBay-Style Filter Rail + Right Product Grid */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Mobile Filter Toggle */}
        <div className="flex items-center justify-between lg:hidden">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-2 border border-[#2D3138] bg-[#131518] px-4 py-2 text-xs font-semibold text-[#F5F0E8]"
          >
            <SlidersHorizontal className="h-4 w-4 text-[#C9A661]" />
            <span>Filters</span>
          </button>
          <span className="font-data text-xs text-[#C2C8D0]">
            {filteredProducts.length} {mt.resultsCount}
          </span>
        </div>

        {/* Left Filter Sidebar */}
        <aside
          className={`space-y-6 lg:col-span-3 ${
            mobileFiltersOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="border border-[#2D3138] bg-[#131518] p-5 space-y-6">
            <div className="flex items-center justify-between border-b border-[#2D3138] pb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#DFC080]">
                {mt.filterHighlights}
              </span>
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex cursor-pointer items-center gap-1 text-xs text-[#A7ADB7] hover:text-[#F5F0E8]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>{mt.resetFilters}</span>
              </button>
            </div>

            {/* Collection Filter */}
            <div>
              <label
                htmlFor="filter-collection"
                className="block text-xs font-semibold text-[#F5F0E8]"
              >
                {mt.allCollections}
              </label>
              <select
                id="filter-collection"
                value={selectedCollection}
                onChange={(e) => onSelectCollection(e.target.value)}
                className="mt-2 w-full border border-[#2D3138] bg-[#0B0C0E] px-3 py-2 text-xs text-[#F5F0E8] focus:border-[#C9A661] focus:outline-none"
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
                <span className="font-semibold text-[#F5F0E8]">{mt.filterPriceRange}</span>
                <span className="font-data text-[#DFC080]">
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
            <div className="space-y-2.5 border-t border-[#2D3138] pt-4 text-xs">
              <p className="font-semibold text-[#F5F0E8]">{mt.filterAvailability}</p>
              <label className="flex cursor-pointer items-center gap-2.5 text-[#C2C8D0]">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="accent-[#C9A661]"
                />
                <span>{mt.inStockOnly}</span>
              </label>

              <label className="flex cursor-pointer items-center gap-2.5 text-[#C2C8D0]">
                <input
                  type="checkbox"
                  checked={onlyNew}
                  onChange={(e) => setOnlyNew(e.target.checked)}
                  className="accent-[#C9A661]"
                />
                <span>{mt.onlyNewArrivals}</span>
              </label>

              <label className="flex cursor-pointer items-center gap-2.5 text-[#C2C8D0]">
                <input
                  type="checkbox"
                  checked={onlyBest}
                  onChange={(e) => setOnlyBest(e.target.checked)}
                  className="accent-[#C9A661]"
                />
                <span>{mt.onlyBestSellers}</span>
              </label>

              <label className="flex cursor-pointer items-center gap-2.5 text-[#C2C8D0]">
                <input
                  type="checkbox"
                  checked={onlyFeatured}
                  onChange={(e) => setOnlyFeatured(e.target.checked)}
                  className="accent-[#C9A661]"
                />
                <span>{mt.onlyFeatured}</span>
              </label>

              <label className="flex cursor-pointer items-center gap-2.5 text-[#DFC080]">
                <input
                  type="checkbox"
                  checked={only3D}
                  onChange={(e) => setOnly3D(e.target.checked)}
                  className="accent-[#C9A661]"
                />
                <span>{mt.only3D}</span>
              </label>
            </div>
          </div>

          {/* Interactive Sizing Promo Card */}
          <div className="border border-[#C9A661]/50 bg-[#171615] p-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#DFC080]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>TAZRZIT Sizing Studio</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#D9C8AD]">
              Measure your finger or wrist in exact millimeters with our calibrated screen ring sizer & open-cuff calculator.
            </p>
            <button
              type="button"
              onClick={() => onOpenSizeGuide('ring')}
              className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 border border-[#C9A661] bg-[#C9A661] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#0B0C0E] hover:bg-[#DFC080]"
            >
              <Ruler className="h-3.5 w-3.5" />
              <span>{mt.navSizeGuide}</span>
            </button>
          </div>
        </aside>

        {/* Right Product Catalog Area */}
        <section className="lg:col-span-9">
          {/* Sorting & Count Bar */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border border-[#2D3138] bg-[#131518] px-4 py-3">
            <span className="font-data text-xs font-medium text-[#E8DCC8]">
              {filteredProducts.length} {mt.resultsCount}
            </span>

            <div className="flex items-center gap-2">
              <label htmlFor="sort-select" className="text-xs text-[#A7ADB7]">
                {mt.sortByLabel}:
              </label>
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="border border-[#2D3138] bg-[#0B0C0E] px-3 py-1.5 text-xs text-[#F5F0E8] focus:border-[#C9A661] focus:outline-none"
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
            <div className="border border-[#2D3138] bg-[#131518] p-10 text-center">
              <p className="text-sm text-[#D9C8AD]">{mt.noProductsFound}</p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="mt-4 cursor-pointer border border-[#C9A661] bg-[#C9A661] px-5 py-2 text-xs font-semibold uppercase tracking-wider text-[#0B0C0E]"
              >
                {mt.resetFilters}
              </button>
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
      </div>
    </main>
  );
};
