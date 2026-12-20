import React, { useState } from 'react';
import { Box, Eye, Heart, Play, ShoppingBag, Star } from 'lucide-react';
import { MARKETPLACE_TRANSLATIONS } from '../data/marketplaceTranslations';
import { formatMad } from '../data/sizingData';
import { MarketplaceProduct } from '../types/marketplace';
import { Locale } from '../types/sizing';

interface ProductCardProps {
  product: MarketplaceProduct;
  locale: Locale;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onQuickView: (product: MarketplaceProduct) => void;
  onViewProduct: (product: MarketplaceProduct) => void;
  onAddToCart: (product: MarketplaceProduct) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  locale,
  isWishlisted,
  onToggleWishlist,
  onQuickView,
  onViewProduct,
  onAddToCart,
}) => {
  const mt = MARKETPLACE_TRANSLATIONS[locale];
  const [justAdded, setJustAdded] = useState(false);

  const hasDiscount =
    typeof product.salePriceMad === 'number' &&
    product.salePriceMad > 0 &&
    product.salePriceMad < product.priceMad;
  const activePrice = hasDiscount ? product.salePriceMad! : product.priceMad;
  const discountPct = hasDiscount
    ? Math.round(((product.priceMad - product.salePriceMad!) / product.priceMad) * 100)
    : 0;

  // Strictly display 3D / Video indicators ONLY when real URLs exist
  const hasReal3D = Boolean(product.model3dUrl && product.model3dUrl.trim().length > 0);
  const hasRealVideo = Boolean(product.videoUrl && product.videoUrl.trim().length > 0);
  const available = product.inStock && product.stockQuantity > 0;

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!available) return;
    onAddToCart(product);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-white/18 bg-black/80 transition-all duration-300 hover:border-white/45 hover:-translate-y-0.5">
      <div>
        {/* Media Frame */}
        <div
          onClick={() => onViewProduct(product)}
          className="relative cursor-pointer overflow-hidden rounded-t-2xl border-b border-white/15 bg-[#050506] p-3"
        >
          <img
            src={product.images[0]}
            alt={product.title[locale]}
            referrerPolicy="no-referrer"
            className="aspect-[4/3] w-full rounded-xl object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />

          {/* Top Left Badges */}
          <div className="absolute start-5 top-5 flex flex-wrap gap-1.5">
            {hasDiscount && (
              <span className="apple-glass-badge px-2.5 py-0.5 font-data text-[11px] font-semibold text-[#39FF14]">
                -{discountPct}%
              </span>
            )}
            {product.newArrival && (
              <span className="apple-glass-badge px-2.5 py-0.5 font-ls-outfit text-[10px] font-medium uppercase tracking-wider">
                {mt.badgeNew}
              </span>
            )}
            {hasReal3D && (
              <span className="apple-glass-badge inline-flex items-center gap-1 px-2.5 py-0.5 font-ls-outfit text-[10px] font-medium">
                <Box className="h-3 w-3 text-[#39FF14]" aria-hidden="true" />
                <span>{mt.badge3D}</span>
              </span>
            )}
            {hasRealVideo && (
              <span className="apple-glass-badge inline-flex items-center gap-1 px-2.5 py-0.5 font-ls-outfit text-[10px] font-medium">
                <Play className="h-3 w-3 text-[#39FF14]" aria-hidden="true" />
                <span>{mt.badgeVideo}</span>
              </span>
            )}
          </div>

          {/* Wishlist Heart */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(product.id);
            }}
            aria-label={isWishlisted ? mt.removeFromWishlist : mt.addToWishlist}
            className={`apple-glass-icon absolute end-5 top-5 flex h-9 w-9 cursor-pointer items-center justify-center ${
              isWishlisted ? 'apple-glass-active text-white' : ''
            }`}
          >
            <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-data text-white/50">{product.sku}</span>
            <span className="inline-flex items-center gap-1 font-data text-white/85">
              <Star className="h-3.5 w-3.5 fill-[#39FF14] text-[#39FF14]" aria-hidden="true" />
              <span>{product.ratingAvg.toFixed(1)}</span>
              <span className="text-white/45">({product.reviewCount})</span>
            </span>
          </div>

          <button
            type="button"
            onClick={() => onViewProduct(product)}
            className="mt-2.5 block w-full cursor-pointer text-start"
          >
            <h3 className="font-ls-serif text-xl font-normal leading-snug text-white transition-opacity group-hover:opacity-85">
              {product.title[locale]}
            </h3>
          </button>

          <p className="mt-1 line-clamp-1 font-ls-outfit text-xs text-white/60">
            {product.silverPurity[locale]}
          </p>

          {/* Price + Stock */}
          <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2 border-t border-white/15 pt-3.5">
            <div className="flex items-baseline gap-2">
              <span className="font-ls-outfit text-base font-medium text-white tabular-nums">
                {formatMad(activePrice, locale)}
              </span>
              {hasDiscount && (
                <span className="font-data text-xs text-white/40 line-through">
                  {formatMad(product.priceMad, locale)}
                </span>
              )}
            </div>

            <span
              className={`inline-flex items-center gap-1.5 font-ls-outfit text-[11px] font-medium ${
                !available ? 'text-white/45' : 'text-white/80'
              }`}
            >
              {available && (
                <span
                  className="h-1.5 w-1.5 rounded-full bg-[#39FF14]"
                  aria-hidden="true"
                />
              )}
              <span>
                {!available
                  ? mt.outOfStockLabel
                  : product.stockQuantity <= 4
                    ? mt.lowStockLabel
                    : mt.inStockLabel}
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* Loopstack Rounded Pill Actions Footer */}
      <div className="grid grid-cols-2 gap-2.5 border-t border-white/15 p-4">
        <button
          type="button"
          onClick={() => onQuickView(product)}
          className="loopstack-pill-btn px-3 py-2 text-xs font-medium"
        >
          <span className="apple-glass-icon flex h-6 w-6 shrink-0 items-center justify-center" aria-hidden="true">
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span className="truncate">{mt.quickView}</span>
        </button>

        <button
          type="button"
          disabled={!available}
          onClick={handleAdd}
          className="loopstack-pill-btn px-3 py-2 text-xs font-medium disabled:opacity-40"
        >
          <span className="apple-glass-icon flex h-6 w-6 shrink-0 items-center justify-center" aria-hidden="true">
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span className="truncate">{justAdded ? mt.addedToCart : mt.addToCart}</span>
          {available && !justAdded && (
            <span className="loopstack-blinking-dot" aria-hidden="true" />
          )}
        </button>
      </div>
    </article>
  );
};
