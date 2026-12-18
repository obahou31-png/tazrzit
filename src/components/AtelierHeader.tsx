import React from 'react';
import { TRANSLATIONS } from '../data/translations';
import { JewelryCategory, Locale } from '../types/sizing';
import { BrandLogo } from './BrandLogo';

interface AtelierHeaderProps {
  locale: Locale;
  onSelectCategory: (category: JewelryCategory) => void;
  onOpenSizeGuide: (category?: JewelryCategory) => void;
}

export const AtelierHeader: React.FC<AtelierHeaderProps> = ({
  locale,
  onSelectCategory,
  onOpenSizeGuide,
}) => {
  const t = TRANSLATIONS[locale];

  return (
    <header className="sticky top-0 z-30 border-b border-[#2D3138] bg-[#111215]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-2 sm:px-6 lg:px-8">
        {/* Zone 1: Seamless Integrated Fibula Logo */}
        <a
          href="#top"
          aria-label={t.brand}
          className="shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A661]"
        >
          <BrandLogo alt={t.brand} size="header" />
        </a>

        {/* Zone 2: Concise single-line silver nav links */}
        <nav
          aria-label="Primary"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#C2C8D0]"
        >
          <button
            type="button"
            onClick={() => onSelectCategory('ring')}
            className="cursor-pointer whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#DFC080] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A661]"
          >
            {t.navRings}
          </button>
          <button
            type="button"
            onClick={() => onSelectCategory('bracelet')}
            className="cursor-pointer whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#DFC080] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A661]"
          >
            {t.navBracelets}
          </button>
          <a
            href="#best-sellers"
            className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#DFC080] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A661]"
          >
            {t.navBestSellers}
          </a>
          <a
            href="#craftsmanship"
            className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#DFC080] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A661]"
          >
            {t.navCraft}
          </a>
          <a
            href="#contact"
            className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#DFC080] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A661]"
          >
            {t.navContact}
          </a>
        </nav>

        {/* Zone 3: Luxury Gold Primary Action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => onOpenSizeGuide()}
            className="cursor-pointer whitespace-nowrap shrink-0 border border-[#C9A661] bg-[#C9A661] px-4 py-2.5 text-xs font-semibold tracking-wider text-[#0B0C0E] uppercase transition-colors hover:bg-[#DFC080] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DFC080]"
          >
            {t.openSizeGuide}
          </button>
        </div>
      </div>
    </header>
  );
};
