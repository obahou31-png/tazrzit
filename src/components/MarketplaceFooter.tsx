import React from 'react';
import { ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { MARKETPLACE_TRANSLATIONS } from '../data/marketplaceTranslations';
import { TRANSLATIONS } from '../data/translations';
import { PageRoute } from '../types/marketplace';
import { Locale } from '../types/sizing';
import { BrandLogo } from './BrandLogo';

import { LoopstackEditorialBar, LoopstackLetterReveal } from './LoopstackPrimitives';

interface MarketplaceFooterProps {
  locale: Locale;
  onNavigate: (route: PageRoute) => void;
  onOpenSizeGuide: () => void;
  loopstackMode?: boolean;
}

export const MarketplaceFooter: React.FC<MarketplaceFooterProps> = ({
  locale,
  onNavigate,
  onOpenSizeGuide,
  loopstackMode = false,
}) => {
  const mt = MARKETPLACE_TRANSLATIONS[locale];
  const st = TRANSLATIONS[locale];

  const handleNav = (route: PageRoute) => {
    onNavigate(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loopstackMode) {
    const leftTouchLabel =
      locale === 'ar'
        ? 'ابق على تواصل'
        : locale === 'zgh'
          ? 'ⵇⵇⵉⵎ ⴳ ⵓⵎⵙⴰⵡⴰⴹ'
          : locale === 'fr'
            ? 'Rester en Contact'
            : 'Stay in Touch';
    const rightQuoteLabel =
      locale === 'ar'
        ? 'صياغة. إتقان. خلود.'
        : locale === 'zgh'
          ? 'ⵜⴰⵥⵓⵕⵉ. ⵜⵉⵏⴷⴰⵎⵜ. ⵜⵉⴳⴳⵉⵜ.'
          : locale === 'fr'
            ? 'Forger. Ciseler. Répéter.'
            : 'Forge. Craft. Repeat.';

    return (
      <footer className="relative z-10 mt-16 border-t border-white/15 bg-black/85 pt-14 text-white overflow-hidden">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <LoopstackEditorialBar leftLabel={leftTouchLabel} rightLabel={rightQuoteLabel} />

          {/* Socials, Center Nav Links, Copyright (verbatim Loopstack structure) */}
          <div className="flex flex-col items-center justify-between gap-6 py-3 md:flex-row">
            <div className="flex flex-1 items-center gap-3">
              <a
                href="#about"
                onClick={(e) => {
                  e.preventDefault();
                  handleNav('about');
                }}
                aria-label="LinkedIn"
                className="apple-glass-icon flex h-10 w-10 items-center justify-center"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                  <rect x="2" y="9" width="4" height="12" />
                  <circle cx="4" cy="4" r="2" />
                </svg>
              </a>
              <a
                href="#collections"
                onClick={(e) => {
                  e.preventDefault();
                  handleNav('collections');
                }}
                aria-label="X"
                className="apple-glass-icon flex h-10 w-10 items-center justify-center"
              >
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 4l11.733 16h4.267l-11.733 -16z" />
                  <path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772" />
                </svg>
              </a>
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  handleNav('contact');
                }}
                aria-label="Instagram"
                className="apple-glass-icon flex h-10 w-10 items-center justify-center"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>
            </div>

            <nav className="flex flex-[2] flex-wrap items-center justify-center gap-6 font-ls-outfit text-[0.95rem] font-normal tracking-[0.03em] sm:gap-10">
              <button
                type="button"
                onClick={() => handleNav('about')}
                className="cursor-pointer text-white transition-all duration-300 hover:-translate-y-0.5 hover:opacity-75"
              >
                {mt.navAbout}
              </button>
              <button
                type="button"
                onClick={() => handleNav('shop')}
                className="cursor-pointer text-white transition-all duration-300 hover:-translate-y-0.5 hover:opacity-75"
              >
                {mt.navShop}
              </button>
              <button
                type="button"
                onClick={() => handleNav('categories')}
                className="cursor-pointer text-white transition-all duration-300 hover:-translate-y-0.5 hover:opacity-75"
              >
                {mt.navCategories}
              </button>
              <button
                type="button"
                onClick={() => onOpenSizeGuide()}
                className="cursor-pointer text-white transition-all duration-300 hover:-translate-y-0.5 hover:opacity-75"
              >
                {mt.navSizeGuide}
              </button>
              <button
                type="button"
                onClick={() => handleNav('contact')}
                className="cursor-pointer text-white transition-all duration-300 hover:-translate-y-0.5 hover:opacity-75"
              >
                {mt.navContact}
              </button>
            </nav>

            <div className="flex-1 text-center font-ls-outfit text-[0.95rem] font-normal tracking-[0.02em] text-white/45 md:text-end">
              © 2026 TAZRZIT
            </div>
          </div>

          {/* Subtle Atelier Provenance & Settlement Bar */}
          <div className="mt-8 grid grid-cols-1 gap-4 border-t border-white/10 pt-6 text-xs text-white/65 md:grid-cols-3">
            <div className="flex items-center gap-3">
              <span className="apple-glass-squircle flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px]">
                <ShieldCheck className="h-4 w-4 text-[#39FF14]" aria-hidden="true" />
              </span>
              <span>925 Hallmarked Tiznit Silver · {st.footerAtelier}</span>
            </div>
            <div className="flex items-center gap-3 md:justify-center">
              <span className="apple-glass-squircle flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px]">
                <Truck className="h-4 w-4 text-white" aria-hidden="true" />
              </span>
              <span>{mt.deliveryEstimateValue}</span>
            </div>
            <div className="flex items-center gap-3 md:justify-end">
              <span className="apple-glass-squircle flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px]">
                <Sparkles className="h-4 w-4 text-white" aria-hidden="true" />
              </span>
              <span>concierge@tazrzit.ma</span>
            </div>
          </div>
        </div>

        {/* Giant Edge-to-Edge TAZRZIT Wordmark */}
        <div className="mt-10 w-full px-3 pb-4 pt-2 select-none" dir="ltr">
          <LoopstackLetterReveal
            text="TAZRZIT"
            as="h2"
            staggerSec={0.09}
            className="font-ls-general w-full whitespace-nowrap text-center text-[21.9vw] font-normal leading-[0.8] tracking-[-0.03em] text-white opacity-95"
          />
        </div>
      </footer>
    );
  }

  return (
    <footer className="mt-20 border-t border-[#2D3138] bg-[#111215] text-[#C2C8D0]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Trust Pillars */}
        <div className="mb-10 grid grid-cols-1 gap-6 border-b border-[#2D3138] pb-10 md:grid-cols-3">
          <div className="flex items-start gap-3.5">
            <span className="apple-glass-squircle flex h-11 w-11 shrink-0 items-center justify-center">
              <ShieldCheck className="h-5 w-5 text-white" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[#F5F0E8]">925 Hallmarked Silver</p>
              <p className="mt-1 text-xs text-[#A7ADB7]">
                Stamped & certified in Tiznit with individual craftsmanship provenance.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <span className="apple-glass-squircle flex h-11 w-11 shrink-0 items-center justify-center">
              <Truck className="h-5 w-5 text-white" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[#F5F0E8]">{mt.deliveryEstimateLabel}</p>
              <p className="mt-1 text-xs text-[#A7ADB7]">{mt.deliveryEstimateValue}</p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <span className="apple-glass-squircle flex h-11 w-11 shrink-0 items-center justify-center">
              <Sparkles className="h-5 w-5 text-white" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[#F5F0E8]">14-Day Atelier Exchange</p>
              <p className="mt-1 text-xs text-[#A7ADB7]">
                Complimentary millimeter resizing guidance & unworn exchanges.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="space-y-4">
            <BrandLogo alt="TAZRZIT" size="header" />
            <p className="text-xs leading-relaxed text-[#A7ADB7]">
              {st.footerNote}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#DFC080]">
              Marketplace
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs">
              {(['shop', 'home', 'categories', 'collections'] as PageRoute[]).map((route) => (
                <li key={route}>
                  <button
                    type="button"
                    onClick={() => handleNav(route)}
                    className="cursor-pointer hover:text-[#DFC080]"
                  >
                    {route === 'shop'
                      ? mt.navShop
                      : route === 'home'
                        ? mt.navHome
                        : route === 'categories'
                          ? mt.navCategories
                          : mt.navCollections}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#DFC080]">
              Atelier & Concierge
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenSizeGuide()}
                  className="cursor-pointer hover:text-[#DFC080]"
                >
                  {mt.navSizeGuide}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('about')}
                  className="cursor-pointer hover:text-[#DFC080]"
                >
                  {mt.navAbout}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('contact')}
                  className="cursor-pointer hover:text-[#DFC080]"
                >
                  {mt.navContact}
                </button>
              </li>
              <li className="text-[#8E95A0]">concierge@tazrzit.ma</li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#DFC080]">
              Settlement & Shipping
            </h3>
            <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-medium text-[#E8DCC8]">
              <span className="border border-[#2D3138] bg-[#1B1D22] px-2.5 py-1">
                Cash on Delivery (MA)
              </span>
              <span className="border border-[#2D3138] bg-[#1B1D22] px-2.5 py-1">
                Bank Wire
              </span>
              <span className="border border-[#2D3138] bg-[#1B1D22] px-2.5 py-1">
                CMI / Card Gateway
              </span>
              <span className="border border-[#2D3138] bg-[#1B1D22] px-2.5 py-1">
                DHL Express
              </span>
            </div>
            <p className="mt-4 text-[11px] text-[#8E95A0]">{st.footerAtelier}</p>
          </div>
        </div>
      </div>
    </footer>
  );
};
