import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Dribbble,
  Facebook,
  Instagram,
  Linkedin,
  Menu,
  Twitter,
  X,
  Youtube,
} from 'lucide-react';
import { subscribeNewsletter } from '../services/marketplaceService';
import { PageRoute } from '../types/marketplace';
import { JewelryCategory, Locale } from '../types/sizing';
import { BrandLogo } from './BrandLogo';

interface NotFound404PageProps {
  locale: Locale;
  isSignedIn: boolean;
  onNavigate: (route: PageRoute) => void;
  onSelectCategory?: (slug: string) => void;
  onSelectCollection?: (slug: string) => void;
  onOpenSizeGuide?: (category?: JewelryCategory) => void;
}

const VIDEO_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260613_180732_a54afbf6-b30d-470e-861f-669871f09f67.mp4';

interface FooterColumnItem {
  label: string;
  action: () => void;
}

interface FooterColumn {
  title: string;
  items: FooterColumnItem[];
}

export const NotFound404Page: React.FC<NotFound404PageProps> = ({
  locale,
  isSignedIn,
  onNavigate,
  onSelectCategory,
  onSelectCollection,
  onOpenSizeGuide,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [email, setEmail] = useState('');
  const [newsletterState, setNewsletterState] = useState<'idle' | 'sending' | 'sent' | 'error'>(
    'idle'
  );
  const closeTimerRef = useRef<number | null>(null);

  const openMenu = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setMobileMenuOpen(true);
  };

  const closeMenu = () => {
    setMenuVisible(false);
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      setMobileMenuOpen(false);
      closeTimerRef.current = null;
    }, 500);
  };

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const raf = window.requestAnimationFrame(() => {
      setMenuVisible(true);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [mobileMenuOpen]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const handleRouteClick = (route: PageRoute) => {
    if (mobileMenuOpen) closeMenu();
    onNavigate(route);
  };

  const navLinks: Array<{ label: string; route: PageRoute }> = [
    { label: 'Shop', route: 'shop' },
    { label: 'Home', route: 'home' },
    { label: 'Categories', route: 'categories' },
    { label: 'Collections', route: 'collections' },
    { label: 'About', route: 'about' },
    { label: 'Contact', route: 'contact' },
  ];

  const footerColumns: FooterColumn[] = [
    {
      title: 'JEWELRY',
      items: [
        {
          label: 'Signet Rings',
          action: () =>
            onSelectCategory ? onSelectCategory('rings') : handleRouteClick('categories'),
        },
        {
          label: 'Anti-Atlas Cuffs',
          action: () =>
            onSelectCategory ? onSelectCategory('bracelets') : handleRouteClick('categories'),
        },
        {
          label: 'Fibula Necklaces',
          action: () =>
            onSelectCategory ? onSelectCategory('necklaces') : handleRouteClick('categories'),
        },
        {
          label: 'Tiznit Earrings',
          action: () =>
            onSelectCategory ? onSelectCategory('earrings') : handleRouteClick('categories'),
        },
        {
          label: 'Bridal Parures',
          action: () =>
            onSelectCategory ? onSelectCategory('bridal-sets') : handleRouteClick('categories'),
        },
      ],
    },
    {
      title: 'COLLECTIONS',
      items: [
        {
          label: 'Tiznit Sovereign',
          action: () =>
            onSelectCollection
              ? onSelectCollection('tiznit-sovereign')
              : handleRouteClick('collections'),
        },
        {
          label: 'Anti-Atlas Vault',
          action: () =>
            onSelectCollection
              ? onSelectCollection('anti-atlas-cuffs')
              : handleRouteClick('collections'),
        },
        {
          label: 'Amber & Coral',
          action: () =>
            onSelectCollection
              ? onSelectCollection('tafraout-amber-coral')
              : handleRouteClick('collections'),
        },
        {
          label: 'Khenifra Fibula',
          action: () =>
            onSelectCollection
              ? onSelectCollection('khenifra-fibula')
              : handleRouteClick('collections'),
        },
      ],
    },
    {
      title: 'HELP US',
      items: [
        { label: 'Concierge Desk', action: () => handleRouteClick('contact') },
        {
          label: 'Ring Sizer (mm)',
          action: () =>
            onOpenSizeGuide ? onOpenSizeGuide('ring') : handleRouteClick('shop'),
        },
        {
          label: 'Bracelet Gauge',
          action: () =>
            onOpenSizeGuide ? onOpenSizeGuide('bracelet') : handleRouteClick('shop'),
        },
        { label: 'Track Order', action: () => handleRouteClick(isSignedIn ? 'dashboard' : 'auth') },
        { label: 'Atelier Care', action: () => handleRouteClick('about') },
      ],
    },
    {
      title: 'ABOUT',
      items: [
        { label: 'Our Story', action: () => handleRouteClick('about') },
        { label: 'Tiznit Silversmiths', action: () => handleRouteClick('about') },
        { label: '3D 360° Gallery', action: () => handleRouteClick('home') },
        { label: 'All Pieces', action: () => handleRouteClick('shop') },
        { label: 'Collector Salon', action: () => handleRouteClick('dashboard') },
        { label: 'Contact Atelier', action: () => handleRouteClick('contact') },
      ],
    },
  ];

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || newsletterState === 'sending') return;
    setNewsletterState('sending');
    try {
      await subscribeNewsletter(email.trim(), locale);
      setNewsletterState('sent');
      setEmail('');
    } catch {
      setNewsletterState('error');
    }
  };

  return (
    <div
      dir="ltr"
      className="relative flex min-h-screen flex-col overflow-x-hidden bg-[#020612] text-white"
      style={{ fontFamily: '"Helvetica Now Var", Helvetica, Arial, sans-serif' }}
    >
      {/* Looping Cinematic Earth-From-Space Background Video */}
      <video
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 h-full w-full object-cover"
        src={VIDEO_URL}
      />

      {/* Subtle readability gradient over video edges */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/60" />

      {/* Content Wrapper */}
      <div className="relative z-10 flex min-h-screen flex-col">
        {/* Navigation Bar */}
        <header className="relative flex items-center justify-between px-6 py-5 md:px-12 lg:px-16">
          {/* User Logo (left) */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleRouteClick('shop');
            }}
            aria-label="TAZRZIT"
            className="relative z-[60] flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            <BrandLogo alt="TAZRZIT" size="header" />
          </a>

          {/* Desktop Nav Links (center) */}
          <nav
            aria-label="Primary"
            className="hidden items-center gap-8 lg:flex"
          >
            {navLinks.map((item) => (
              <a
                key={item.route}
                href={`/${item.route === 'shop' ? '' : item.route}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleRouteClick(item.route);
                }}
                className="text-sm tracking-wide text-white/80 transition-colors duration-200 hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Desktop Login Button (right) */}
          <button
            type="button"
            onClick={() => handleRouteClick(isSignedIn ? 'dashboard' : 'auth')}
            className="hidden cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-emerald-400 to-cyan-500 px-6 py-2.5 text-sm font-semibold text-white transition-opacity duration-200 hover:opacity-95 lg:inline-flex"
          >
            <span>{isSignedIn ? 'ACCOUNT' : 'LOG IN'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => (mobileMenuOpen ? closeMenu() : openMenu())}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            className="apple-glass-icon relative z-[60] flex h-10 w-10 cursor-pointer items-center justify-center text-white lg:hidden"
          >
            <Menu
              className={`absolute h-6 w-6 transition-all duration-300 ${
                mobileMenuOpen ? 'scale-75 rotate-90 opacity-0' : 'scale-100 rotate-0 opacity-100'
              }`}
              aria-hidden="true"
            />
            <X
              className={`absolute h-6 w-6 transition-all duration-300 ${
                mobileMenuOpen ? 'scale-100 rotate-0 opacity-100' : 'scale-75 -rotate-90 opacity-0'
              }`}
              aria-hidden="true"
            />
          </button>
        </header>

        {/* Mobile Menu Overlay & Panel */}
        {mobileMenuOpen && (
          <>
            <div
              onClick={closeMenu}
              className={`fixed inset-0 z-40 bg-black/40 backdrop-blur-md transition-opacity duration-400 lg:hidden ${
                menuVisible ? 'opacity-100' : 'opacity-0'
              }`}
            />
            <div className="absolute left-0 right-0 top-[68px] z-50 px-6 py-8 lg:hidden">
              <div
                className={`absolute inset-0 rounded-b-2xl backdrop-blur-xl transition-opacity duration-400 ${
                  menuVisible ? 'opacity-100' : 'opacity-0'
                }`}
              />
              <div className="relative z-10 flex flex-col items-center gap-5">
                {navLinks.map((item, index) => (
                  <a
                    key={item.route}
                    href={`/${item.route === 'shop' ? '' : item.route}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleRouteClick(item.route);
                    }}
                    className="text-lg font-light tracking-[0.08em] text-white/80 transition-all duration-400 ease-out hover:text-white sm:text-xl"
                    style={{
                      transitionDelay: menuVisible ? `${350 + index * 50}ms` : '0ms',
                      opacity: menuVisible ? 1 : 0,
                      transform: menuVisible ? 'translateY(0)' : 'translateY(12px)',
                    }}
                  >
                    {item.label}
                  </a>
                ))}
                <button
                  type="button"
                  onClick={() => handleRouteClick(isSignedIn ? 'dashboard' : 'auth')}
                  className="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-emerald-400 to-cyan-500 px-6 py-2.5 text-sm font-semibold text-white transition-all duration-400 ease-out"
                  style={{
                    transitionDelay: menuVisible ? `${350 + navLinks.length * 50}ms` : '0ms',
                    opacity: menuVisible ? 1 : 0,
                    transform: menuVisible ? 'translateY(0)' : 'translateY(12px)',
                  }}
                >
                  <span>{isSignedIn ? 'ACCOUNT' : 'LOG IN'}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </>
        )}

        {/* Hero / 404 Section */}
        <main className="flex flex-1 flex-col items-center justify-center px-4 py-12 text-center sm:px-6 sm:py-16 md:py-0">
          <h1 className="mb-1 text-lg font-light leading-snug tracking-tight text-white/80 xs:text-2xl sm:mb-2 sm:text-3xl md:text-5xl">
            This page seems to have
          </h1>
          <h1 className="mb-8 text-lg font-light leading-snug tracking-tight text-white/80 xs:text-2xl sm:mb-12 sm:text-3xl md:text-5xl">
            slipped beyond our reach :/
          </h1>

          <div className="relative mb-8 flex w-full justify-center overflow-visible sm:mb-12">
            <span className="four-oh-four select-none text-[80px] font-black leading-none tracking-tighter text-white xs:text-[100px] sm:text-[140px] md:text-[200px] lg:text-[260px]">
              404
            </span>
          </div>

          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleRouteClick('shop');
            }}
            className="liquid-glass inline-flex items-center justify-center rounded-full px-6 py-3 text-[10px] font-medium uppercase tracking-[0.15em] text-white transition-transform duration-200 hover:scale-[1.03] xs:text-xs sm:px-8 sm:py-3.5 sm:text-sm sm:tracking-[0.2em]"
          >
            Return to Main Page
          </a>
        </main>

        {/* Multi-column Footer */}
        <footer className="relative z-10 px-4 pb-8 pt-10 sm:px-6 sm:pb-10 sm:pt-16 md:px-12 lg:px-16">
          <div className="grid grid-cols-2 gap-6 sm:gap-8 md:grid-cols-4 lg:grid-cols-6 lg:gap-6">
            {footerColumns.map((col) => (
              <div key={col.title}>
                <h2 className="mb-3 text-[10px] font-bold tracking-[0.15em] text-white sm:mb-4 sm:text-xs">
                  {col.title}
                </h2>
                <ul className="space-y-2 sm:space-y-2.5">
                  {col.items.map((item) => (
                    <li key={item.label}>
                      <button
                        type="button"
                        onClick={item.action}
                        className="cursor-pointer text-left text-[10px] text-white/50 transition-colors duration-200 hover:text-white/80 sm:text-xs"
                      >
                        {item.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            {/* Newsletter + Social Column */}
            <div className="col-span-2 lg:col-span-2">
              <h2 className="mb-3 text-[10px] font-bold tracking-[0.15em] text-white sm:mb-4 sm:text-xs">
                JOIN FOR EXCLUSIVE DEALS
              </h2>
              <form onSubmit={handleNewsletterSubmit} className="flex max-w-sm">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (newsletterState !== 'idle') setNewsletterState('idle');
                  }}
                  placeholder="Type your email to sign up"
                  className="w-full rounded-l-md bg-white px-3 py-2.5 text-xs text-neutral-900 placeholder:text-neutral-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={newsletterState === 'sending'}
                  className="shrink-0 cursor-pointer rounded-r-md bg-gradient-to-r from-emerald-400 to-cyan-500 px-4 py-2.5 text-xs font-bold tracking-wider text-white transition-opacity duration-200 hover:opacity-95 disabled:opacity-60"
                >
                  {newsletterState === 'sent' ? 'SENT!' : 'SEND IT'}
                </button>
              </form>
              {newsletterState === 'sent' && (
                <p className="mt-2 text-[11px] text-emerald-300">
                  Welcome to the TAZRZIT private collector circle.
                </p>
              )}
              {newsletterState === 'error' && (
                <p className="mt-2 text-[11px] text-rose-300">
                  Please enter a valid email address.
                </p>
              )}

              <h2 className="mb-3 mt-5 text-[10px] font-bold tracking-[0.15em] text-white sm:mt-6 sm:text-xs">
                CONNECT
              </h2>
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href="#facebook"
                  onClick={(e) => {
                    e.preventDefault();
                    handleRouteClick('contact');
                  }}
                  aria-label="Facebook"
                  className="apple-glass-icon flex h-9 w-9 items-center justify-center"
                >
                  <Facebook className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href="#twitter"
                  onClick={(e) => {
                    e.preventDefault();
                    handleRouteClick('contact');
                  }}
                  aria-label="Twitter"
                  className="apple-glass-icon flex h-9 w-9 items-center justify-center"
                >
                  <Twitter className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href="#dribbble"
                  onClick={(e) => {
                    e.preventDefault();
                    handleRouteClick('collections');
                  }}
                  aria-label="Dribbble"
                  className="apple-glass-icon flex h-9 w-9 items-center justify-center"
                >
                  <Dribbble className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href="#youtube"
                  onClick={(e) => {
                    e.preventDefault();
                    handleRouteClick('home');
                  }}
                  aria-label="YouTube"
                  className="apple-glass-icon flex h-9 w-9 items-center justify-center"
                >
                  <Youtube className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href="#linkedin"
                  onClick={(e) => {
                    e.preventDefault();
                    handleRouteClick('about');
                  }}
                  aria-label="LinkedIn"
                  className="apple-glass-icon flex h-9 w-9 items-center justify-center"
                >
                  <Linkedin className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href="#instagram"
                  onClick={(e) => {
                    e.preventDefault();
                    handleRouteClick('shop');
                  }}
                  aria-label="Instagram"
                  className="apple-glass-icon flex h-9 w-9 items-center justify-center"
                >
                  <Instagram className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};
