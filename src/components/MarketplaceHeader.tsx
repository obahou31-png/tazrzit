import React, { useState } from 'react';
import {
  Heart,
  Menu,
  Ruler,
  Shield,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { MARKETPLACE_TRANSLATIONS } from '../data/marketplaceTranslations';
import { PageRoute } from '../types/marketplace';
import { JewelryCategory, Locale } from '../types/sizing';
import { BrandLogo } from './BrandLogo';

interface MarketplaceHeaderProps {
  locale: Locale;
  onChangeLocale: (locale: Locale) => void;
  activeRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
  onOpenSizeGuide: (category?: JewelryCategory) => void;
  cartCount: number;
  wishlistCount: number;
  isSignedIn: boolean;
  isAdmin: boolean;
  onOpenBag: () => void;
}

export const MarketplaceHeader: React.FC<MarketplaceHeaderProps> = ({
  locale,
  onChangeLocale,
  activeRoute,
  onNavigate,
  onOpenSizeGuide,
  cartCount,
  wishlistCount,
  isSignedIn,
  isAdmin,
  onOpenBag,
}) => {
  const mt = MARKETPLACE_TRANSLATIONS[locale];
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks: Array<{ route: PageRoute; label: string }> = [
    { route: 'shop', label: mt.navShop },
    { route: 'home', label: mt.navHome },
    { route: 'categories', label: mt.navCategories },
    { route: 'collections', label: mt.navCollections },
    { route: 'about', label: mt.navAbout },
    { route: 'contact', label: mt.navContact },
  ];

  const handleNav = (route: PageRoute) => {
    onNavigate(route);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#2D3138] bg-[#111215]/95 backdrop-blur-sm">
      {/* Announcement Strip */}
      <div className="border-b border-[#2D3138]/80 bg-[#171615] px-4 py-1.5 text-center text-[11px] font-medium tracking-wider text-[#E8DCC8]">
        {mt.announcement}
      </div>

      {/* Main Navigation Row */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => handleNav('shop')}
          aria-label="TAZRZIT"
          className="shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A661]"
        >
          <BrandLogo alt="TAZRZIT" size="header" />
        </button>

        {/* Primary Nav Links (Desktop) */}
        <nav
          aria-label="Primary"
          className="hidden xl:flex items-center gap-6 text-sm font-medium text-[#C2C8D0]"
        >
          {navLinks.map((item) => {
            const isActive = activeRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`cursor-pointer whitespace-nowrap shrink-0 py-1 transition-colors underline-offset-4 ${
                  isActive
                    ? 'text-[#DFC080] underline decoration-[#C9A661]'
                    : 'hover:text-[#F5F0E8]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Action Cluster */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Language Switcher */}
          <div
            role="group"
            aria-label="Language"
            className="hidden sm:inline-flex items-center border border-[#2D3138] bg-[#0B0C0E] p-0.5"
          >
            {(['en', 'fr', 'ar'] as Locale[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onChangeLocale(code)}
                className={`cursor-pointer whitespace-nowrap px-2 py-1 font-data text-[11px] uppercase transition-colors ${
                  locale === code
                    ? 'bg-[#F5F0E8] text-[#0B0C0E] font-semibold'
                    : 'text-[#A7ADB7] hover:text-[#F5F0E8]'
                }`}
              >
                {code === 'ar' ? 'عربي' : code.toUpperCase()}
              </button>
            ))}
          </div>

          {/* Size Guide Button */}
          <button
            type="button"
            onClick={() => onOpenSizeGuide()}
            className="hidden md:inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap border border-[#C9A661]/60 bg-[#1B1D22] px-3 py-2 text-xs font-medium text-[#E8DCC8] transition-colors hover:border-[#C9A661] hover:text-[#DFC080]"
          >
            <Ruler className="h-3.5 w-3.5 text-[#C9A661]" aria-hidden="true" />
            <span>{mt.navSizeGuide}</span>
          </button>

          {/* Wishlist */}
          <button
            type="button"
            onClick={() => handleNav(isSignedIn ? 'dashboard' : 'auth')}
            aria-label={mt.navWishlist}
            className="relative cursor-pointer inline-flex items-center gap-1 border border-[#2D3138] bg-[#131518] px-2.5 py-2 text-xs text-[#F0F2F5] transition-colors hover:border-[#C9A661]"
          >
            <Heart className="h-4 w-4 text-[#C9A661]" aria-hidden="true" />
            {wishlistCount > 0 && (
              <span className="font-data text-[11px] text-[#DFC080]">{wishlistCount}</span>
            )}
          </button>

          {/* Shopping Bag */}
          <button
            type="button"
            onClick={onOpenBag}
            aria-label={mt.navCart}
            className="cursor-pointer inline-flex items-center gap-1.5 border border-[#C9A661] bg-[#C9A661] px-3 py-2 text-xs font-semibold text-[#0B0C0E] transition-colors hover:bg-[#DFC080]"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{mt.navCart}</span>
            <span className="font-data">({cartCount})</span>
          </button>

          {/* Account / Sign In */}
          <button
            type="button"
            onClick={() => handleNav(isSignedIn ? 'dashboard' : 'auth')}
            className="cursor-pointer inline-flex items-center gap-1.5 border border-[#2D3138] bg-[#131518] px-3 py-2 text-xs font-medium text-[#F5F0E8] transition-colors hover:border-[#C9A661]"
          >
            <User className="h-3.5 w-3.5 text-[#C9A661]" aria-hidden="true" />
            <span className="hidden sm:inline">
              {isSignedIn ? mt.navAccount : mt.navSignIn}
            </span>
          </button>

          {/* Admin Console Shortcut (RBAC visible only to verified admin) */}
          {isAdmin && (
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className={`cursor-pointer inline-flex items-center gap-1 border px-2.5 py-2 text-xs font-semibold transition-colors ${
                activeRoute === 'admin'
                  ? 'border-[#DFC080] bg-[#DFC080] text-[#0B0C0E]'
                  : 'border-[#C9A661]/60 bg-[#1B1D22] text-[#DFC080] hover:border-[#C9A661]'
              }`}
            >
              <Shield className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden lg:inline">{mt.navAdmin}</span>
            </button>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Menu"
            className="xl:hidden cursor-pointer border border-[#2D3138] bg-[#131518] p-2 text-[#F0F2F5]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#2D3138] bg-[#131518] px-4 py-4 xl:hidden">
          <div className="flex flex-col gap-2">
            {navLinks.map((item) => (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`cursor-pointer px-3 py-2 text-start text-sm font-medium ${
                  activeRoute === item.route
                    ? 'bg-[#C9A661]/15 text-[#DFC080]'
                    : 'text-[#F0F2F5]'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenSizeGuide();
              }}
              className="cursor-pointer flex items-center gap-2 border border-[#C9A661]/50 bg-[#1B1D22] px-3 py-2 text-start text-xs font-semibold text-[#DFC080]"
            >
              <Ruler className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{mt.navSizeGuide}</span>
            </button>

            <div className="mt-2 flex items-center gap-2 pt-2 border-t border-[#2D3138]">
              {(['en', 'fr', 'ar'] as Locale[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onChangeLocale(code)}
                  className={`cursor-pointer px-3 py-1.5 font-data text-xs uppercase ${
                    locale === code
                      ? 'bg-[#F5F0E8] text-[#0B0C0E] font-semibold'
                      : 'border border-[#2D3138] text-[#C2C8D0]'
                  }`}
                >
                  {code === 'ar' ? 'عربي' : code.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
