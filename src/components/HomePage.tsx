import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Check, Mail, Plus, Sparkles, Star } from 'lucide-react';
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
import { HomeFloatingCard } from './HomeFloatingCard';
import { HomeShowcase3D } from './HomeShowcase3D';

gsap.registerPlugin(ScrollTrigger);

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

const DISCIPLINE_GLOWS = [
  'rgba(11, 138, 120, 0.28)',
  'rgba(11, 79, 138, 0.28)',
  'rgba(201, 66, 53, 0.26)',
  'rgba(201, 166, 97, 0.26)',
  'rgba(15, 72, 82, 0.28)',
  'rgba(180, 120, 45, 0.26)',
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
  const pageRef = useRef<HTMLDivElement | null>(null);
  const ambientBubblesRef = useRef<HTMLDivElement | null>(null);

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [newsletterError, setNewsletterError] = useState('');

  const bestSellers = products.filter((p) => p.bestSeller).slice(0, 3);
  const featuredProducts = products.filter((p) => p.featured).slice(0, 3);

  // Continuous ambient champagne shimmer bubbles across the lower Home sections
  useEffect(() => {
    const container = ambientBubblesRef.current;
    if (!container) return;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const spawn = () => {
      if (!ambientBubblesRef.current) return;
      const orb = document.createElement('span');
      const size = Math.random() * 14 + 8;
      orb.style.position = 'absolute';
      orb.style.width = `${size}px`;
      orb.style.height = `${size}px`;
      orb.style.left = `${Math.random() * 100}%`;
      orb.style.bottom = '-30px';
      orb.style.borderRadius = '9999px';
      orb.style.pointerEvents = 'none';
      orb.style.background =
        'radial-gradient(circle at 30% 30%, rgba(255, 248, 225, 0.55), rgba(223, 192, 128, 0.16) 60%, transparent 100%)';
      orb.style.border = '1px solid rgba(223, 192, 128, 0.2)';
      orb.style.opacity = String(Math.random() * 0.28 + 0.1);
      const duration = Math.random() * 8 + 6;
      orb.style.animation = `tazrzitFloatBubble ${duration}s linear forwards`;
      container.appendChild(orb);
      window.setTimeout(() => orb.remove(), duration * 1000);
    };

    const id = window.setInterval(spawn, 850);
    return () => {
      window.clearInterval(id);
      if (container) container.innerHTML = '';
    };
  }, []);

  // Unified GSAP ScrollTrigger Choreography for All Home Sections
  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.home-reveal-band').forEach((band) => {
        gsap.fromTo(
          band,
          { opacity: 0, y: 36 },
          {
            opacity: 1,
            y: 0,
            duration: 0.85,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: band,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });

      gsap.utils.toArray<HTMLElement>('.home-stagger-grid').forEach((grid) => {
        const items = grid.querySelectorAll('.home-reveal-card');
        if (!items.length) return;
        gsap.fromTo(
          items,
          { opacity: 0, y: 28, scale: 0.96 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.72,
            stagger: 0.08,
            ease: 'back.out(1.2)',
            scrollTrigger: {
              trigger: grid,
              start: 'top 84%',
              once: true,
            },
          }
        );
      });
    }, root);

    return () => {
      ctx.revert();
    };
  }, [products.length, categories.length, collections.length]);

  const handleCardTiltMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(850px) rotateX(${(-ny * 7).toFixed(2)}deg) rotateY(${(nx * 9).toFixed(2)}deg) translateY(-4px)`;
  };

  const handleCardTiltLeave = (e: React.PointerEvent<HTMLElement>) => {
    e.currentTarget.style.transform =
      'perspective(850px) rotateX(0deg) rotateY(0deg) translateY(0px)';
  };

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
    <main ref={pageRef} className="relative overflow-hidden pb-20">
      {/* Full-Viewport Interactive Cursor-Reactive 3D Showcase Hero */}
      <HomeShowcase3D
        locale={locale}
        products={products}
        wishlistIds={wishlistIds}
        onNavigate={onNavigate}
        onToggleWishlist={onToggleWishlist}
        onQuickView={onQuickView}
        onViewProduct={onViewProduct}
        onAddToCart={onAddToCart}
      />

      {/* Unified Flowing Jewel-Tone Atmosphere Across All Lower Home Sections */}
      <div className="relative">
        {/* Soft Jewel-Tone Atmospheric Radial Glow Pools */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background: [
              'radial-gradient(circle at 18% 12%, rgba(11, 138, 120, 0.16), transparent 36%)',
              'radial-gradient(circle at 84% 34%, rgba(11, 79, 138, 0.16), transparent 38%)',
              'radial-gradient(circle at 22% 62%, rgba(201, 166, 97, 0.12), transparent 36%)',
              'radial-gradient(circle at 76% 88%, rgba(11, 138, 120, 0.14), transparent 38%)',
            ].join(', '),
          }}
        />
        {/* Rising Champagne Bubbles Layer Across Lower Home Page */}
        <div
          ref={ambientBubblesRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Band 2: Sovereign Heritage Relief & Atelier Motion Film */}
          <section className="home-reveal-band relative mt-12 overflow-hidden rounded-3xl border border-[#2D3138] bg-[#101216]/95 shadow-[0_28px_70px_rgba(0,0,0,0.55)]">
            <img
              src={IMG_HERO}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15 saturate-[0.75]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 75% 45%, rgba(11, 138, 120, 0.22), rgba(11, 12, 14, 0.92) 64%)',
              }}
            />
            <div className="relative z-10 grid grid-cols-1 items-center gap-6 p-6 sm:p-10 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#DFC080]">
                  {st.atelierEyebrow}
                </p>
                <h2 className="font-display mt-2 text-3xl font-semibold text-[#F5F0E8] sm:text-4xl">
                  {mt.navAbout}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#D9C8AD]">
                  {mt.homeSubheadline}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="mt-6 inline-flex cursor-pointer items-center gap-3 rounded-full bg-[#0B0C0E]/90 py-1.5 pe-1.5 ps-5 text-xs font-semibold uppercase tracking-wider text-[#F5F0E8] ring-1 ring-[#C9A661]/60 transition-transform hover:-translate-y-0.5 hover:bg-[#16181d]"
                >
                  <span>{mt.discoverStoryBtn}</span>
                  <span className="apple-glass-icon flex h-8 w-8 items-center justify-center">
                    <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                  </span>
                </button>
              </div>

              <div className="grid grid-cols-1 items-center justify-items-center gap-4 sm:grid-cols-2 lg:col-span-8">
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
          </section>

          {/* Band 3: Featured Categories (Cursor-Tilt Floating Discipline Vitrines) */}
          <section className="home-reveal-band mt-20">
            <div className="flex items-end justify-between border-b border-[#2D3138]/80 pb-4">
              <h2 className="font-display text-3xl font-semibold text-[#F5F0E8] sm:text-4xl">
                {mt.navCategories}
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('categories')}
                className="apple-glass-icon inline-flex cursor-pointer items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider"
              >
                <span>{mt.exploreShopBtn}</span>
                <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
              </button>
            </div>

            <div className="home-stagger-grid mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((cat, idx) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategoryAndGoShop(cat.slug)}
                  onPointerMove={handleCardTiltMove}
                  onPointerLeave={handleCardTiltLeave}
                  style={{
                    transition:
                      'transform 300ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms ease',
                  }}
                  className="home-reveal-card group relative flex cursor-pointer items-center gap-4 overflow-hidden rounded-3xl border border-[#2D3138] bg-[#101216]/90 p-5 text-start shadow-[0_18px_42px_rgba(0,0,0,0.45)] hover:border-[#DFC080]/70"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -start-6 -top-6 h-32 w-32 rounded-full opacity-45 blur-xl transition-opacity duration-300 group-hover:opacity-90"
                    style={{ background: DISCIPLINE_GLOWS[idx % DISCIPLINE_GLOWS.length] }}
                  />
                  <img
                    src={cat.imagePath}
                    alt={cat.name[locale]}
                    referrerPolicy="no-referrer"
                    className="relative z-10 h-20 w-20 shrink-0 rounded-2xl border border-[#2D3138] object-cover shadow-lg transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:-rotate-6 group-hover:scale-110"
                  />
                  <div className="relative z-10">
                    <h3 className="font-display text-xl font-semibold text-[#F5F0E8] transition-colors group-hover:text-[#DFC080]">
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

          {/* Band 4: Best Sellers (Interactive 3D-Tilt Floating Cards) */}
          <section className="home-reveal-band mt-20">
            <div className="flex items-end justify-between border-b border-[#2D3138]/80 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#DFC080]">
                  {st.bestSellersEyebrow}
                </p>
                <h2 className="font-display mt-1 text-3xl font-semibold text-[#F5F0E8] sm:text-4xl">
                  {st.bestSellersTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('shop')}
                className="apple-glass-icon inline-flex cursor-pointer items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider"
              >
                <span>{mt.exploreShopBtn}</span>
                <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
              </button>
            </div>

            <div className="home-stagger-grid mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {bestSellers.map((product) => (
                <HomeFloatingCard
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

          {/* Band 5: Regional Heritage Collections (Interactive Floating Vitrines) */}
          <section className="home-reveal-band mt-20">
            <h2 className="font-display border-b border-[#2D3138]/80 pb-4 text-3xl font-semibold text-[#F5F0E8] sm:text-4xl">
              {mt.featuredCollectionsTitle}
            </h2>
            <div className="home-stagger-grid mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {collections.map((col, idx) => (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => onSelectCollectionAndGoShop(col.slug)}
                  onPointerMove={handleCardTiltMove}
                  onPointerLeave={handleCardTiltLeave}
                  style={{
                    transition:
                      'transform 300ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms ease',
                  }}
                  className="home-reveal-card group relative cursor-pointer overflow-hidden rounded-3xl border border-[#2D3138] bg-[#101216]/90 p-3 text-start shadow-[0_18px_42px_rgba(0,0,0,0.45)] hover:border-[#DFC080]/70"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-4 top-2 h-36 rounded-full opacity-45 blur-2xl transition-opacity duration-500 group-hover:opacity-95"
                    style={{ background: DISCIPLINE_GLOWS[(idx + 1) % DISCIPLINE_GLOWS.length] }}
                  />
                  <div className="relative z-10 overflow-hidden rounded-2xl border border-[#2D3138]/80">
                    <img
                      src={col.imagePath}
                      alt={col.name[locale]}
                      referrerPolicy="no-referrer"
                      className="aspect-[4/3] w-full object-cover transition-transform duration-500 ease-out group-hover:-translate-y-1 group-hover:scale-105"
                    />
                  </div>
                  <div className="relative z-10 p-3">
                    <p className="font-data text-[11px] uppercase tracking-wider text-[#C9A661]">
                      {col.region}
                    </p>
                    <h3 className="font-display mt-1 text-xl font-semibold text-[#F5F0E8] transition-colors group-hover:text-[#DFC080]">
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

          {/* Band 6: Featured Editorial Showcase */}
          {featuredProducts.length > 0 && (
            <section className="home-reveal-band mt-20">
              <h2 className="font-display border-b border-[#2D3138]/80 pb-4 text-3xl font-semibold text-[#F5F0E8] sm:text-4xl">
                {mt.featuredProductsTitle}
              </h2>
              <div className="home-stagger-grid mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
                {featuredProducts.map((product) => (
                  <HomeFloatingCard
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

          {/* Band 7: Testimonials */}
          <section className="home-reveal-band mt-20">
            <h2 className="font-display border-b border-[#2D3138]/80 pb-4 text-3xl font-semibold text-[#F5F0E8] sm:text-4xl">
              {mt.testimonialsTitle}
            </h2>
            <div className="home-stagger-grid mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {TESTIMONIALS.map((item) => (
                <blockquote
                  key={item.name}
                  className="home-reveal-card rounded-3xl border border-[#2D3138] bg-[#101216]/90 p-7 shadow-[0_18px_42px_rgba(0,0,0,0.4)] transition-transform duration-300 hover:-translate-y-1.5 hover:border-[#C9A661]/60"
                >
                  <div className="flex gap-1 text-[#C9A661]">
                    {Array.from({ length: item.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[#E8DCC8]">“{item.quote}”</p>
                  <footer className="font-data mt-4 text-xs text-[#A7ADB7]">{item.name}</footer>
                </blockquote>
              ))}
            </div>
          </section>

          {/* Band 8: Visual Atelier Gallery */}
          <section className="home-reveal-band mt-20">
            <div className="flex items-center justify-between border-b border-[#2D3138]/80 pb-4">
              <h2 className="font-display text-3xl font-semibold text-[#F5F0E8] sm:text-4xl">
                {mt.atelierGalleryTitle}
              </h2>
              <span className="font-data text-xs text-[#DFC080]">@TAZRZIT.ATELIER</span>
            </div>
            <div className="home-stagger-grid mt-8 grid grid-cols-2 gap-5 md:grid-cols-4">
              {[IMG_CRAFT, IMG_NECKLACE, IMG_EARRINGS, IMG_FIBULA].map((src, idx) => (
                <div
                  key={idx}
                  onPointerMove={handleCardTiltMove}
                  onPointerLeave={handleCardTiltLeave}
                  style={{
                    transition:
                      'transform 300ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms ease',
                  }}
                  className="home-reveal-card group overflow-hidden rounded-3xl border border-[#2D3138] bg-[#101216]/90 p-2.5 shadow-[0_18px_40px_rgba(0,0,0,0.45)] hover:border-[#DFC080]/70"
                >
                  <img
                    src={src}
                    alt="TAZRZIT Atelier Craft"
                    referrerPolicy="no-referrer"
                    className="aspect-square w-full rounded-2xl object-cover transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-105"
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Band 9: Newsletter Dispatch */}
          <section
            className="home-reveal-band relative mt-20 overflow-hidden rounded-3xl border border-[#C9A661]/45 p-8 shadow-[0_24px_60px_rgba(0,0,0,0.55)] sm:p-12"
            style={{
              background:
                'radial-gradient(circle at center, rgba(11, 138, 120, 0.25) 0%, rgba(16, 18, 22, 0.96) 68%)',
            }}
          >
            <div className="relative z-10 mx-auto max-w-2xl text-center">
              <span className="apple-glass-squircle mx-auto flex h-11 w-11 items-center justify-center">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="font-display mt-3 text-3xl font-semibold text-[#F5F0E8] sm:text-4xl">
                {mt.newsletterTitle}
              </h2>
              <p className="mt-2 text-sm text-[#D9C8AD]">{mt.newsletterSubtitle}</p>

              {newsletterStatus === 'done' ? (
                <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#C9A661] bg-[#0B0C0E] px-6 py-3 text-xs font-semibold text-[#DFC080]">
                  <Check className="h-4 w-4" />
                  <span>{mt.newsletterSuccess}</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <div className="relative flex-1">
                    <Mail className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C9A661]" />
                    <input
                      type="email"
                      required
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      placeholder={mt.newsletterPlaceholder}
                      className="w-full rounded-full border border-[#2D3138] bg-[#0B0C0E]/90 py-3.5 pe-5 ps-11 text-sm text-[#F5F0E8] placeholder:text-[#8E95A0] focus:border-[#DFC080] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={newsletterStatus === 'loading'}
                    className="inline-flex cursor-pointer items-center justify-center gap-3 rounded-full bg-[#C9A661] py-1.5 pe-1.5 ps-6 text-xs font-semibold uppercase tracking-wider text-[#0B0C0E] transition-colors hover:bg-[#DFC080]"
                  >
                    <span>{mt.newsletterSubmit}</span>
                    <span className="apple-glass-icon flex h-9 w-9 items-center justify-center">
                      <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                    </span>
                  </button>
                </form>
              )}
              {newsletterStatus === 'error' && (
                <p className="mt-2 text-xs text-[#E07A7A]">{newsletterError}</p>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
};
