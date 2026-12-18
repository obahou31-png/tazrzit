import React from 'react';
import { ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { MARKETPLACE_TRANSLATIONS } from '../data/marketplaceTranslations';
import { TRANSLATIONS } from '../data/translations';
import { PageRoute } from '../types/marketplace';
import { Locale } from '../types/sizing';
import { BrandLogo } from './BrandLogo';

interface MarketplaceFooterProps {
  locale: Locale;
  onNavigate: (route: PageRoute) => void;
  onOpenSizeGuide: () => void;
}

export const MarketplaceFooter: React.FC<MarketplaceFooterProps> = ({
  locale,
  onNavigate,
  onOpenSizeGuide,
}) => {
  const mt = MARKETPLACE_TRANSLATIONS[locale];
  const st = TRANSLATIONS[locale];

  return (
    <footer className="mt-20 border-t border-[#2D3138] bg-[#111215] text-[#C2C8D0]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Trust Pillars */}
        <div className="mb-10 grid grid-cols-1 gap-6 border-b border-[#2D3138] pb-10 md:grid-cols-3">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#C9A661]" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-[#F5F0E8]">925 Hallmarked Silver</p>
              <p className="mt-1 text-xs text-[#A7ADB7]">
                Stamped & certified in Tiznit with individual craftsmanship provenance.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Truck className="mt-0.5 h-5 w-5 shrink-0 text-[#C9A661]" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-[#F5F0E8]">{mt.deliveryEstimateLabel}</p>
              <p className="mt-1 text-xs text-[#A7ADB7]">{mt.deliveryEstimateValue}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[#C9A661]" aria-hidden="true" />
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
                    onClick={() => {
                      onNavigate(route);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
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
                  onClick={() => {
                    onNavigate('about');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="cursor-pointer hover:text-[#DFC080]"
                >
                  {mt.navAbout}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('contact');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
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
