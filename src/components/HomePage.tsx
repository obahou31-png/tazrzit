import React, { useState } from 'react';
import { ArrowRight, Check, Mail, Sparkles, Star } from 'lucide-react';
import {
  IMG_CRAFT,
  IMG_EARRINGS,
  IMG_FIBULA,
  IMG_HERO,
  IMG_NECKLACE,
} from '../data/catalogSeed';
import { MARKETPLACE_TRANSLATIONS } from '../data/marketplaceTranslations';
import { TRANSLATIONS } from '../data/translations';
import { subscribeNewsletter } from '../services/marketplaceService';
import {
  CategoryRecord,
  CollectionRecord,
  MarketplaceProduct,
  PageRoute,
} from '../types/marketplace';
import { Locale } from '../types/sizing';
import { AtelierVideoSpotlight } from './AtelierVideoSpotlight';
import { HeroPortrait3D } from './HeroPortrait3D';
import { ProductCard } from './ProductCard';

interface HomePageProps {
  locale: Locale;
  products: MarketplaceProduct[];
  categories: CategoryRecord[];
  collections: CollectionRecord[];
  wishlistIds: string[];
  onNavigate: (route: PageRoute) => void;
  onSelectCategoryAndGoShop: (slug: string) => void;
  onSelectCollectionAndGoShop: (slug: string) => void;
  onToggleWishlist: (productId: string) => void;
  onQuickView: (product: MarketplaceProduct) => void;
  onViewProduct: (product: MarketplaceProduct) => void;
  onAddToCart: (product: MarketplaceProduct) => void;
}

const TESTIMONIALS = [
  {
    name: 'Salma El Mansouri · Casablanca',
    rating: 5,
    quote:
      'The Takhwimt signet arrived calibrated to the exact millimeter from the screen sizer. Extraordinary Tiznit silverwork.',
  },
  {
    name: 'Claire de Montfort · Paris',
    rating: 5,
    quote:
      'My Tanbalt open cuff slips on effortlessly without flexing. The museum packaging and craftsmanship certificate are unmatched.',
  },
  {
    name: 'Youssef Benjelloun · Marrakech',
    rating: 5,
    quote:
      'Purchased the Royal Amber Tazerzit necklace as an heirloom gift. True Anti-Atlas authenticity.',
  },
];

export const HomePage: React.FC<HomePageProps> = ({
  locale,
  products,
  categories,
  collections,
  wishlistIds,
  onNavigate,
  onSelectCategoryAndGoShop,
  onSelectCollectionAndGoShop,
  onToggleWishlist,
  onQuickView,
  onViewProduct,
  onAddToCart,
}) => {
  const mt = MARKETPLACE_TRANSLATIONS[locale];
  const st = TRANSLATIONS[locale];
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [newsletterError, setNewsletterError] = useState('');

  const bestSellers = products.filter((p) => p.bestSeller).slice(0, 3);
  const featuredProducts = products.filter((p) => p.featured).slice(0, 3);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterStatus('loading');
    setNewsletterError('');
    try {
      await subscribeNewsletter(newsletterEmail, locale);
      setNewsletterStatus('done');
      setNewsletterEmail('');
    } catch (err) {
      setNewsletterStatus('error');
      setNewsletterError(err instanceof Error ? err.message : 'Subscription error');
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      {/* Cinematic Full-Width Luxury Hero */}
      <section className="relative overflow-hidden border border-[#2D3138] bg-[#131518]">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="flex flex-col justify-center p-8 sm:p-10 lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#DFC080]">
              {st.atelierEyebrow}
            </p>
            <h1 className="font-display mt-3 text-4xl font-semibold leading-tight text-[#F5F0E8] sm:text-5xl">
              {mt.homeHeadline}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#D9C8AD]">
              {mt.homeSubheadline}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('shop')}
                className="inline-flex cursor-pointer items-center gap-2 border border-[#C9A661] bg-[#C9A661] px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#0B0C0E] hover:bg-[#DFC080]"
              >
                <span>{mt.exploreShopBtn}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="inline-flex cursor-pointer items-center gap-2 border border-[#C9A661]/60 bg-[#1B1D22] px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#F5F0E8] hover:border-[#C9A661] hover:text-[#DFC080]"
              >
                <span>{mt.discoverStoryBtn}</span>
              </button>
            </div>
          </div>

          <div className="relative flex items-center justify-center overflow-hidden border-t border-[#2D3138] bg-[#0B0C0E] p-6 sm:p-8 lg:col-span-7 lg:border-s lg:border-t-0">
            <img
              src={IMG_HERO}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 saturate-[0.75] blur-[1px]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0C0E] via-[#0B0C0E]/70 to-[#0B0C0E]/85"
            />
            <div className="relative z-10 grid w-full grid-cols-1 items-center justify-items-center gap-4 sm:grid-cols-2">
              <HeroPortrait3D
                locale={locale}
                onExploreHeritage={() => onSelectCategoryAndGoShop('heritage-accessories')}
              />
              <AtelierVideoSpotlight
                locale={locale}
                onExploreCuff={() => {
                  const target =
                    products.find((p) => p.id === 'pdf-14-enamel-coin-hinged-cuffs') ||
                    products.find((p) => p.categorySlug === 'bracelets');
                  if (target) {
                    onViewProduct(target);
                  } else {
                    onSelectCategoryAndGoShop('bracelets');
                  }
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories (6 Amazigh Jewelry Disciplines) */}
      <section className="mt-16">
        <div className="flex items-end justify-between border-b border-[#2D3138] pb-4">
          <h2 className="font-display text-3xl font-semibold text-[#F5F0E8]">
            {mt.navCategories}
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('categories')}
            className="cursor-pointer text-xs font-semibold uppercase tracking-wider text-[#DFC080] hover:underline"
          >
            {mt.exploreShopBtn}
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategoryAndGoShop(cat.slug)}
              className="group flex cursor-pointer items-center gap-4 border border-[#2D3138] bg-[#131518] p-4 text-start transition-colors hover:border-[#C9A661]"
            >
              <img
                src={cat.imagePath}
                alt={cat.name[locale]}
                referrerPolicy="no-referrer"
                className="h-20 w-20 shrink-0 border border-[#2D3138] object-cover"
              />
              <div>
                <h3 className="font-display text-xl font-semibold text-[#F5F0E8] group-hover:text-[#DFC080]">
                  {cat.name[locale]}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-[#A7ADB7]">
                  {cat.description[locale]}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Best Sellers */}
      <section className="mt-16">
        <div className="flex items-end justify-between border-b border-[#2D3138] pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#DFC080]">
              {st.bestSellersEyebrow}
            </p>
            <h2 className="font-display mt-1 text-3xl font-semibold text-[#F5F0E8]">
              {st.bestSellersTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className="cursor-pointer text-xs font-semibold uppercase tracking-wider text-[#DFC080] hover:underline"
          >
            {mt.exploreShopBtn}
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          {bestSellers.map((product) => (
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
      </section>

      {/* Regional Heritage Collections */}
      <section className="mt-16">
        <h2 className="font-display border-b border-[#2D3138] pb-4 text-3xl font-semibold text-[#F5F0E8]">
          {mt.featuredCollectionsTitle}
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {collections.map((col) => (
            <button
              key={col.id}
              type="button"
              onClick={() => onSelectCollectionAndGoShop(col.slug)}
              className="group cursor-pointer border border-[#2D3138] bg-[#131518] text-start transition-colors hover:border-[#C9A661]"
            >
              <img
                src={col.imagePath}
                alt={col.name[locale]}
                referrerPolicy="no-referrer"
                className="aspect-[4/3] w-full border-b border-[#2D3138] object-cover"
              />
              <div className="p-4">
                <p className="font-data text-[11px] uppercase tracking-wider text-[#C9A661]">
                  {col.region}
                </p>
                <h3 className="font-display mt-1 text-xl font-semibold text-[#F5F0E8] group-hover:text-[#DFC080]">
                  {col.name[locale]}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs text-[#A7ADB7]">
                  {col.description[locale]}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Featured Editorial Showcase */}
      {featuredProducts.length > 0 && (
        <section className="mt-16">
          <h2 className="font-display border-b border-[#2D3138] pb-4 text-3xl font-semibold text-[#F5F0E8]">
            {mt.featuredProductsTitle}
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            {featuredProducts.map((product) => (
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
        </section>
      )}

      {/* Testimonials */}
      <section className="mt-16">
        <h2 className="font-display border-b border-[#2D3138] pb-4 text-3xl font-semibold text-[#F5F0E8]">
          {mt.testimonialsTitle}
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((item) => (
            <blockquote
              key={item.name}
              className="border border-[#2D3138] bg-[#131518] p-6"
            >
              <div className="flex gap-1 text-[#C9A661]">
                {Array.from({ length: item.rating }).map((_, idx) => (
                  <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                ))}
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[#E8DCC8]">“{item.quote}”</p>
              <footer className="mt-4 font-data text-xs text-[#A7ADB7]">{item.name}</footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* Visual Atelier Gallery */}
      <section className="mt-16">
        <div className="flex items-center justify-between border-b border-[#2D3138] pb-4">
          <h2 className="font-display text-3xl font-semibold text-[#F5F0E8]">
            {mt.atelierGalleryTitle}
          </h2>
          <span className="font-data text-xs text-[#DFC080]">@TAZRZIT.ATELIER</span>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[IMG_CRAFT, IMG_NECKLACE, IMG_EARRINGS, IMG_FIBULA].map((src, idx) => (
            <div key={idx} className="overflow-hidden border border-[#2D3138] bg-[#131518] p-2">
              <img
                src={src}
                alt="TAZRZIT Atelier Craft"
                referrerPolicy="no-referrer"
                className="aspect-square w-full object-cover transition-transform duration-300 hover:scale-105"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Newsletter Dispatch */}
      <section className="mt-16 border border-[#C9A661]/50 bg-[#171615] p-8 sm:p-10">
        <div className="mx-auto max-w-2xl text-center">
          <Sparkles className="mx-auto h-5 w-5 text-[#C9A661]" aria-hidden="true" />
          <h2 className="font-display mt-3 text-3xl font-semibold text-[#F5F0E8]">
            {mt.newsletterTitle}
          </h2>
          <p className="mt-2 text-sm text-[#D9C8AD]">{mt.newsletterSubtitle}</p>

          {newsletterStatus === 'done' ? (
            <div className="mt-6 inline-flex items-center gap-2 border border-[#C9A661] bg-[#0B0C0E] px-5 py-3 text-xs font-semibold text-[#DFC080]">
              <Check className="h-4 w-4" />
              <span>{mt.newsletterSuccess}</span>
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="mt-6 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Mail className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C9A661]" />
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder={mt.newsletterPlaceholder}
                  className="w-full border border-[#2D3138] bg-[#0B0C0E] py-3 pe-4 ps-10 text-sm text-[#F5F0E8] placeholder:text-[#8E95A0] focus:border-[#C9A661] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={newsletterStatus === 'loading'}
                className="cursor-pointer border border-[#C9A661] bg-[#C9A661] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[#0B0C0E] hover:bg-[#DFC080]"
              >
                {mt.newsletterSubmit}
              </button>
            </form>
          )}
          {newsletterStatus === 'error' && (
            <p className="mt-2 text-xs text-[#E07A7A]">{newsletterError}</p>
          )}
        </div>
      </section>
    </main>
  );
};
