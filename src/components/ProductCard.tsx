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

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!product.inStock || product.stockQuantity <= 0) return;
    onAddToCart(product);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <article className="group flex flex-col justify-between border border-[#2D3138] bg-[#131518] transition-colors duration-150 hover:border-[#C9A661]/65">
      <div>
        {/* Media Frame */}
        <div
          onClick={() => onViewProduct(product)}
          className="relative cursor-pointer overflow-hidden border-b border-[#2D3138] bg-[#0B0C0E] p-3"
        >
          <img
            src={product.images[0]}
            alt={product.title[locale]}
            referrerPolicy="no-referrer"
            className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />

          {/* Top Left Badges */}
          <div className="absolute start-5 top-5 flex flex-wrap gap-1.5">
            {hasDiscount && (
              <span className="border border-[#B79A65] bg-[#171615]/90 px-2 py-0.5 font-data text-[11px] font-semibold text-[#DFC080]">
                -{discountPct}%
              </span>
            )}
            {product.newArrival && (
              <span className="border border-[#2D3138] bg-[#131518]/90 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#F5F0E8]">
                {mt.badgeNew}
              </span>
            )}
            {hasReal3D && (
              <span className="inline-flex items-center gap-1 border border-[#C9A661] bg-[#0B0C0E]/90 px-2 py-0.5 text-[10px] font-semibold text-[#DFC080]">
                <Box className="h-3 w-3" aria-hidden="true" />
                <span>{mt.badge3D}</span>
              </span>
            )}
            {hasRealVideo && (
              <span className="inline-flex items-center gap-1 border border-[#C9A661] bg-[#0B0C0E]/90 px-2 py-0.5 text-[10px] font-semibold text-[#DFC080]">
                <Play className="h-3 w-3" aria-hidden="true" />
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
            className={`absolute end-5 top-5 flex h-9 w-9 cursor-pointer items-center justify-center border transition-colors ${
              isWishlisted
                ? 'border-[#C9A661] bg-[#C9A661] text-[#0B0C0E]'
                : 'border-[#2D3138] bg-[#0B0C0E]/85 text-[#F5F0E8] hover:border-[#C9A661] hover:text-[#DFC080]'
            }`}
          >
            <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 text-xs">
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
            <h3 className="font-display text-xl font-semibold leading-snug text-[#F5F0E8] transition-colors group-hover:text-[#DFC080]">
              {product.title[locale]}
            </h3>
          </button>

          <p className="mt-1 line-clamp-1 text-xs text-[#C2C8D0]">
            {product.silverPurity[locale]}
          </p>

          {/* Price + Stock */}
          <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2 border-t border-[#2D3138]/70 pt-3">
            <div className="flex items-baseline gap-2">
              <span className="font-data text-base font-semibold text-[#DFC080]">
                {formatMad(activePrice, locale)}
              </span>
              {hasDiscount && (
                <span className="font-data text-xs text-[#8E95A0] line-through">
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
      </div>

      {/* Actions Footer */}
      <div className="grid grid-cols-2 gap-2 border-t border-[#2D3138] p-3.5">
        <button
          type="button"
          onClick={() => onQuickView(product)}
          className="inline-flex cursor-pointer items-center justify-center gap-1.5 border border-[#2D3138] bg-[#1B1D22] px-3 py-2 text-xs font-medium text-[#F0F2F5] transition-colors hover:border-[#C9A661]"
        >
          <Eye className="h-3.5 w-3.5 text-[#C9A661]" aria-hidden="true" />
          <span>{mt.quickView}</span>
        </button>

        <button
          type="button"
          disabled={!product.inStock || product.stockQuantity <= 0}
          onClick={handleAdd}
          className="inline-flex cursor-pointer items-center justify-center gap-1.5 border border-[#C9A661] bg-[#C9A661] px-3 py-2 text-xs font-semibold text-[#0B0C0E] transition-colors hover:bg-[#DFC080] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{justAdded ? mt.addedToCart : mt.addToCart}</span>
        </button>
      </div>
    </article>
  );
};
