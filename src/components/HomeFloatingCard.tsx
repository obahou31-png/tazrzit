import React, { useRef, useState } from 'react';
import { ArrowRight, Box, Check, Eye, Heart, Play, Plus, Star } from 'lucide-react';
import { MARKETPLACE_TRANSLATIONS } from '../data/marketplaceTranslations';
import { formatMad } from '../data/sizingData';
import { MarketplaceProduct } from '../types/marketplace';
import { Locale } from '../types/sizing';

interface HomeFloatingCardProps {
  product: MarketplaceProduct;
  locale: Locale;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onQuickView: (product: MarketplaceProduct) => void;
  onViewProduct: (product: MarketplaceProduct) => void;
  onAddToCart: (product: MarketplaceProduct) => void;
}

const CATEGORY_GLOW: Record<string, string> = {
  fibulas: 'rgba(201, 166, 97, 0.24)',
  necklaces: 'rgba(201, 66, 53, 0.24)',
  rings: 'rgba(16, 185, 129, 0.22)',
  bracelets: 'rgba(37, 108, 194, 0.24)',
  'royal-crowns': 'rgba(223, 192, 128, 0.26)',
  earrings: 'rgba(33, 155, 176, 0.24)',
  'heritage-accessories': 'rgba(201, 166, 97, 0.24)',
};

export const HomeFloatingCard: React.FC<HomeFloatingCardProps> = ({
  product,
  locale,
  isWishlisted,
  onToggleWishlist,
  onQuickView,
  onViewProduct,
  onAddToCart,
}) => {
  const mt = MARKETPLACE_TRANSLATIONS[locale];
  const cardRef = useRef<HTMLElement | null>(null);
  const [justAdded, setJustAdded] = useState(false);

  const hasDiscount =
    typeof product.salePriceMad === 'number' &&
    product.salePriceMad > 0 &&
    product.salePriceMad < product.priceMad;
  const activePrice = hasDiscount ? product.salePriceMad! : product.priceMad;
  const discountPct = hasDiscount
    ? Math.round(((product.priceMad - product.salePriceMad!) / product.priceMad) * 100)
    : 0;

  const hasReal3D = Boolean(product.model3dUrl && product.model3dUrl.trim().length > 0);
  const hasRealVideo = Boolean(product.videoUrl && product.videoUrl.trim().length > 0);
  const glowColor = CATEGORY_GLOW[product.categorySlug] || 'rgba(201, 166, 97, 0.22)';

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${(-ny * 8).toFixed(2)}deg) rotateY(${(nx * 10).toFixed(2)}deg) translateY(-6px)`;
  };

  const handlePointerLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)';
  };

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!product.inStock || product.stockQuantity <= 0) return;
    onAddToCart(product);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <article
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms ease' }}
      className="home-reveal-card group relative flex flex-col justify-between rounded-3xl border border-[#2D3138] bg-[#101216]/90 p-5 shadow-[0_22px_50px_rgba(0,0,0,0.45)] hover:border-[#DFC080]/70"
    >
      {/* Dynamic Jewel-Tone Halo Behind Floating Piece */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-6 h-44 rounded-full opacity-60 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: `radial-gradient(circle, ${glowColor} 0%, transparent 72%)` }}
      />

      <div className="relative z-10">
        {/* Top Row: Clean Tags & Wishlist */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {hasDiscount && (
              <span className="apple-glass-badge inline-flex items-center px-2.5 py-0.5 font-data text-[10px] font-semibold text-[#DFC080]">
                -{discountPct}%
              </span>
            )}
            {hasReal3D && (
              <span className="apple-glass-badge inline-flex items-center gap-1 px-2.5 py-0.5 text-[10px] font-semibold">
                <Box className="h-3 w-3" aria-hidden="true" />
                <span>{mt.badge3D}</span>
              </span>
            )}
            {hasRealVideo && (
              <span className="apple-glass-badge inline-flex items-center gap-1 px-2.5 py-0.5 text-[10px] font-semibold">
                <Play className="h-3 w-3" aria-hidden="true" />
                <span>{mt.badgeVideo}</span>
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(product.id);
            }}
            aria-label={isWishlisted ? mt.removeFromWishlist : mt.addToWishlist}
            className={`apple-glass-icon flex h-9 w-9 cursor-pointer items-center justify-center ${
              isWishlisted ? 'apple-glass-active text-[#DFC080]' : ''
            }`}
          >
            <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Floating Overlapping Jewelry Visual (Soda card hover lift & tilt) */}
        <div
          onClick={() => onViewProduct(product)}
          className="relative mt-4 flex cursor-pointer items-center justify-center py-2"
        >
          <img
            src={product.images[0]}
            alt={product.title[locale]}
            referrerPolicy="no-referrer"
            className="h-52 w-full rounded-2xl border border-[#2D3138]/80 object-cover shadow-[0_22px_36px_rgba(0,0,0,0.65)] transition-transform duration-500 ease-out group-hover:-translate-y-4 group-hover:-rotate-2 group-hover:scale-[1.05]"
          />
        </div>

        {/* Details */}
        <div className="mt-4 flex items-center justify-between gap-2 text-xs">
          <span className="font-data text-[#A7ADB7]">{product.sku}</span>
          <span className="inline-flex items-center gap-1 font-data text-[#DFC080]">
            <Star className="h-3.5 w-3.5 fill-[#C9A661] text-[#C9A661]" aria-hidden="true" />
            <span>{product.ratingAvg.toFixed(1)}</span>
            <span className="text-[#8E95A0]">({product.reviewCount})</span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => onViewProduct(product)}
          className="mt-2 block w-full cursor-pointer text-start"
        >
          <h3 className="font-display line-clamp-1 text-2xl font-semibold text-[#F5F0E8] transition-colors group-hover:text-[#DFC080]">
            {product.title[locale]}
          </h3>
        </button>

        <p className="mt-1 line-clamp-1 text-xs text-[#C2C8D0]">
          {product.silverPurity[locale]}
        </p>

        <div className="mt-3 flex items-baseline justify-between gap-2 border-t border-[#2D3138]/70 pt-3">
          <div className="flex items-baseline gap-2 font-data tabular-nums">
            <span className="text-lg font-semibold text-[#DFC080]">
              {formatMad(activePrice, locale)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-[#8E95A0] line-through">
                {formatMad(product.priceMad, locale)}
              </span>
            )}
          </div>
          <span
            className={`text-[11px] font-medium ${
              !product.inStock || product.stockQuantity <= 0
                ? 'text-[#E07A7A]'
                : product.stockQuantity <= 4
                  ? 'text-[#D9C8AD]'
                  : 'text-[#C2C8D0]'
            }`}
          >
            {!product.inStock || product.stockQuantity <= 0
              ? mt.outOfStockLabel
              : product.stockQuantity <= 4
                ? mt.lowStockLabel
                : mt.inStockLabel}
          </span>
        </div>
      </div>

      {/* Soda-Inspired Pill Action Bar */}
      <div className="relative z-10 mt-5 flex items-center justify-between gap-2">
        <button
          type="button"
          disabled={!product.inStock || product.stockQuantity <= 0}
          onClick={handleAdd}
          className="inline-flex flex-1 cursor-pointer items-center justify-between gap-2 rounded-full border border-[#C9A661]/60 bg-[#0B0C0E]/90 py-1.5 pe-1.5 ps-4 text-xs font-semibold uppercase tracking-wider text-[#F5F0E8] transition-colors hover:border-[#DFC080] hover:bg-[#17191f] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <span className="truncate">{justAdded ? mt.addedToCart : mt.addToCart}</span>
          <span className="apple-glass-icon flex h-8 w-8 shrink-0 items-center justify-center">
            {justAdded ? (
              <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
            ) : (
              <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            )}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onQuickView(product)}
          aria-label={mt.quickView}
          title={mt.quickView}
          className="apple-glass-icon flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center"
        >
          <Eye className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onViewProduct(product)}
          aria-label={mt.viewDetails}
          title={mt.viewDetails}
          className="apple-glass-icon flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center"
        >
          <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
};
