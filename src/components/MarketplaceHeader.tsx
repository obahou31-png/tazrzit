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
  loopstackMode?: boolean;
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
  loopstackMode = false,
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

  if (loopstackMode) {
    return (
      <header className="sticky top-0 z-30 border-b border-white/15 bg-black/90">
        {/* Announcement Strip */}
        <div className="border-b border-white/10 bg-black px-4 py-1.5 text-center font-ls-outfit text-[11px] font-normal tracking-[0.06em] text-white/65">
          {mt.announcement}
        </div>

        {/* Main Navigation Row */}
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => handleNav('shop')}
            aria-label="TAZRZIT"
            className="shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            <BrandLogo alt="TAZRZIT" size="header" />
          </button>

          <nav
            aria-label="Primary"
            className="hidden xl:flex items-center gap-7 font-ls-outfit text-sm font-normal tracking-[0.03em] text-white/75"
          >
            {navLinks.map((item) => {
              const isActive = activeRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNav(item.route)}
                  className={`cursor-pointer whitespace-nowrap shrink-0 py-1 transition-all duration-300 ${
                    isActive
                      ? 'inline-flex items-center gap-2 text-white font-medium'
                      : 'hover:text-white hover:-translate-y-0.5'
                  }`}
                >
                  {isActive && (
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-[#39FF14] shadow-[0_0_8px_rgba(57,255,20,0.85)]"
                      aria-hidden="true"
                    />
                  )}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Language Switcher */}
            <div
              role="group"
              aria-label="Language"
              className="hidden sm:inline-flex items-center rounded-full border border-white/18 bg-black p-0.5"
            >
              {(['en', 'fr', 'ar', 'zgh'] as Locale[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onChangeLocale(code)}
                  className={`cursor-pointer whitespace-nowrap rounded-full px-2.5 py-1 font-ls-outfit text-[11px] uppercase transition-colors ${
                    locale === code
                      ? 'bg-white text-black font-semibold'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  {code === 'ar' ? 'عربي' : code === 'zgh' ? 'ⵜⵎⵣ' : code.toUpperCase()}
                </button>
              ))}
            </div>

            {/* Size Guide Pill */}
            <button
              type="button"
              onClick={() => onOpenSizeGuide()}
              className="apple-glass-icon hidden md:inline-flex cursor-pointer items-center gap-2 px-4 py-2 font-ls-outfit text-xs font-medium"
            >
              <Ruler className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{mt.navSizeGuide}</span>
            </button>

            {/* Wishlist Pill */}
            <button
              type="button"
              onClick={() => handleNav(isSignedIn ? 'dashboard' : 'auth')}
              aria-label={mt.navWishlist}
              className="apple-glass-icon inline-flex cursor-pointer items-center justify-center gap-1.5 px-3 py-2 text-xs"
            >
              <Heart className="h-3.5 w-3.5" aria-hidden="true" />
              {wishlistCount > 0 && (
                <span className="font-data text-[11px]">{wishlistCount}</span>
              )}
            </button>

            {/* Shopping Bag Pill with #39FF14 Pulsing Dot */}
            <button
              type="button"
              onClick={onOpenBag}
              aria-label={mt.navCart}
              className="apple-glass-icon inline-flex cursor-pointer items-center gap-2 px-4 py-2 font-ls-outfit text-xs font-medium"
            >
              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{mt.navCart}</span>
              <span className="font-data">({cartCount})</span>
              <span className="loopstack-blinking-dot" aria-hidden="true" />
            </button>

            {/* Account / Sign In Pill */}
            <button
              type="button"
              onClick={() => handleNav(isSignedIn ? 'dashboard' : 'auth')}
              className="apple-glass-icon inline-flex cursor-pointer items-center gap-2 px-3.5 py-2 font-ls-outfit text-xs font-medium"
            >
              <User className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">
                {isSignedIn ? mt.navAccount : mt.navSignIn}
              </span>
            </button>

            {/* Admin Console Pill */}
            {isAdmin && (
              <button
                type="button"
                onClick={() => handleNav('admin')}
                className={`apple-glass-icon inline-flex cursor-pointer items-center gap-2 px-3 py-2 font-ls-outfit text-xs font-medium ${
                  activeRoute === 'admin' ? 'apple-glass-active' : ''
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
              className="apple-glass-icon inline-flex h-9 w-9 cursor-pointer items-center justify-center xl:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-t border-white/15 bg-black px-4 py-4 xl:hidden">
            <div className="flex flex-col gap-2">
              {navLinks.map((item) => (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNav(item.route)}
                  className={`flex items-center justify-between rounded-full border px-4 py-2.5 text-start font-ls-outfit text-sm ${
                    activeRoute === item.route
                      ? 'border-white bg-white text-black font-medium'
                      : 'border-white/15 text-white/80 hover:border-white/40 hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  {activeRoute === item.route && (
                    <span className="h-2 w-2 rounded-full bg-[#39FF14]" aria-hidden="true" />
                  )}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenSizeGuide();
                }}
                className="apple-glass-icon mt-1 inline-flex cursor-pointer items-center justify-center gap-2 px-4 py-2.5 font-ls-outfit text-xs font-medium"
              >
                <Ruler className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{mt.navSizeGuide}</span>
                <span className="loopstack-blinking-dot" aria-hidden="true" />
              </button>

              <div className="mt-2 flex items-center gap-2 border-t border-white/15 pt-3">
                {(['en', 'fr', 'ar', 'zgh'] as Locale[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onChangeLocale(code)}
                    className={`cursor-pointer rounded-full px-3.5 py-1.5 font-ls-outfit text-xs uppercase ${
                      locale === code
                        ? 'bg-white text-black font-semibold'
                        : 'border border-white/20 text-white/75'
                    }`}
                  >
                    {code === 'ar' ? 'عربي' : code === 'zgh' ? 'ⵜⵎⵣ' : code.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>
    );
  }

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
            {(['en', 'fr', 'ar', 'zgh'] as Locale[]).map((code) => (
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
                {code === 'ar' ? 'عربي' : code === 'zgh' ? 'ⵜⵎⵣ' : code.toUpperCase()}
              </button>
            ))}
          </div>

          {/* Size Guide Button */}
          <button
            type="button"
            onClick={() => onOpenSizeGuide()}
            className="apple-glass-icon hidden md:inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap px-3.5 py-2 text-xs font-medium"
          >
            <Ruler className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{mt.navSizeGuide}</span>
          </button>

          {/* Wishlist */}
          <button
            type="button"
            onClick={() => handleNav(isSignedIn ? 'dashboard' : 'auth')}
            aria-label={mt.navWishlist}
            className="apple-glass-icon inline-flex cursor-pointer items-center justify-center gap-1.5 px-3 py-2 text-xs"
          >
            <Heart className="h-4 w-4" aria-hidden="true" />
            {wishlistCount > 0 && (
              <span className="font-data text-[11px]">{wishlistCount}</span>
            )}
          </button>

          {/* Shopping Bag */}
          <button
            type="button"
            onClick={onOpenBag}
            aria-label={mt.navCart}
            className="apple-glass-icon apple-glass-active inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 text-xs font-semibold"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{mt.navCart}</span>
            <span className="font-data">({cartCount})</span>
          </button>

          {/* Account / Sign In */}
          <button
            type="button"
            onClick={() => handleNav(isSignedIn ? 'dashboard' : 'auth')}
            className="apple-glass-icon inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 text-xs font-medium"
          >
            <User className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">
              {isSignedIn ? mt.navAccount : mt.navSignIn}
            </span>
          </button>

          {/* Admin Console Shortcut (RBAC visible only to verified admin) */}
          {isAdmin && (
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className={`apple-glass-icon inline-flex cursor-pointer items-center gap-1.5 px-3 py-2 text-xs font-semibold ${
                activeRoute === 'admin' ? 'apple-glass-active' : ''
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
            className="apple-glass-icon inline-flex h-9 w-9 cursor-pointer items-center justify-center xl:hidden"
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
              className="apple-glass-icon inline-flex cursor-pointer items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold"
            >
              <Ruler className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{mt.navSizeGuide}</span>
            </button>

            <div className="mt-2 flex items-center gap-2 pt-2 border-t border-[#2D3138]">
              {(['en', 'fr', 'ar', 'zgh'] as Locale[]).map((code) => (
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
                  {code === 'ar' ? 'عربي' : code === 'zgh' ? 'ⵜⵎⵣ' : code.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
