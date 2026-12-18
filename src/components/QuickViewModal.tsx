import React, { useEffect, useState } from 'react';
import { ArrowRight, Box, Heart, Play, Ruler, ShoppingBag, Star, X } from 'lucide-react';
import { MARKETPLACE_TRANSLATIONS } from '../data/marketplaceTranslations';
import { formatMad } from '../data/sizingData';
import { MarketplaceProduct } from '../types/marketplace';
import { JewelryCategory, Locale } from '../types/sizing';

interface QuickViewModalProps {
  product: MarketplaceProduct | null;
  locale: Locale;
  isWishlisted: boolean;
  appliedSizeSummary?: string;
  onClose: () => void;
  onToggleWishlist: (productId: string) => void;
  onOpenSizeGuide: (category: JewelryCategory, productId: string) => void;
  onAddToCart: (product: MarketplaceProduct, variant: string, sizeSummary: string) => void;
  onViewDetails: (product: MarketplaceProduct) => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({
  product,
  locale,
  isWishlisted,
  appliedSizeSummary,
  onClose,
  onToggleWishlist,
  onOpenSizeGuide,
  onAddToCart,
  onViewDetails,
}) => {
  const mt = MARKETPLACE_TRANSLATIONS[locale];
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState('');

  useEffect(() => {
    setSelectedImageIdx(0);
    setSelectedVariant('');
  }, [product?.id]);

  if (!product) return null;

  const activeVariant = selectedVariant || product.variants[0] || 'Standard Atelier Finish';
  const hasDiscount =
    typeof product.salePriceMad === 'number' &&
    product.salePriceMad > 0 &&
    product.salePriceMad < product.priceMad;
  const activePrice = hasDiscount ? product.salePriceMad! : product.priceMad;
  const hasReal3D = Boolean(product.model3dUrl && product.model3dUrl.trim().length > 0);
  const hasRealVideo = Boolean(product.videoUrl && product.videoUrl.trim().length > 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0C0E]/80 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={product.title[locale]}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative grid max-h-[90vh] w-full max-w-4xl grid-cols-1 overflow-y-auto border border-[#C9A661]/60 bg-[#131518] text-[#F5F0E8] shadow-2xl md:grid-cols-12">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute end-4 top-4 z-10 flex h-9 w-9 cursor-pointer items-center justify-center border border-[#2D3138] bg-[#0B0C0E] text-[#F0F2F5] hover:border-[#C9A661]"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left Image Gallery */}
        <div className="border-b border-[#2D3138] bg-[#0B0C0E] p-5 md:col-span-6 md:border-b-0 md:border-e">
          <img
            src={product.images[selectedImageIdx] || product.images[0]}
            alt={product.title[locale]}
            referrerPolicy="no-referrer"
            className="aspect-[4/3] w-full object-cover border border-[#2D3138]"
          />
          {product.images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {product.images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`h-16 w-16 shrink-0 cursor-pointer border p-0.5 ${
                    idx === selectedImageIdx ? 'border-[#C9A661]' : 'border-[#2D3138]'
                  }`}
                >
                  <img
                    src={img}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {(hasReal3D || hasRealVideo) && (
            <div className="mt-3 flex flex-wrap gap-2">
              {hasReal3D && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onViewDetails(product);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 border border-[#C9A661]/60 bg-[#131518] px-3 py-1.5 text-xs text-[#DFC080]"
                >
                  <Box className="h-3.5 w-3.5" />
                  <span>{mt.tab3DView}</span>
                </button>
              )}
              {hasRealVideo && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onViewDetails(product);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 border border-[#C9A661]/60 bg-[#131518] px-3 py-1.5 text-xs text-[#DFC080]"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>{mt.tabVideo}</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right Summary */}
        <div className="flex flex-col justify-between p-6 md:col-span-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#A7ADB7]">
              <span className="font-data text-[#DFC080]">{product.sku}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1 text-[#DFC080]">
                <Star className="h-3.5 w-3.5 fill-[#C9A661] text-[#C9A661]" />
                {product.ratingAvg.toFixed(1)} ({product.reviewCount})
              </span>
            </div>

            <h2 className="font-display mt-2 text-2xl font-semibold text-[#F5F0E8] sm:text-3xl">
              {product.title[locale]}
            </h2>
            <p className="mt-1 text-xs font-medium text-[#C9A661]">
              {product.subtitle[locale]}
            </p>

            <div className="mt-4 flex items-baseline gap-3 border-b border-[#2D3138] pb-4">
              <span className="font-data text-2xl font-semibold text-[#DFC080]">
                {formatMad(activePrice, locale)}
              </span>
              {hasDiscount && (
                <span className="font-data text-sm text-[#8E95A0] line-through">
                  {formatMad(product.priceMad, locale)}
                </span>
              )}
            </div>

            <p className="mt-4 text-xs leading-relaxed text-[#C2C8D0]">
              {product.description[locale]}
            </p>

            {product.variants.length > 0 && (
              <div className="mt-4">
                <label className="block text-[11px] font-medium uppercase tracking-wider text-[#A7ADB7]">
                  {mt.variantLabel}
                </label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.variants.map((variant) => (
                    <button
                      key={variant}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`cursor-pointer border px-3 py-1.5 text-xs ${
                        activeVariant === variant
                          ? 'border-[#C9A661] bg-[#C9A661]/20 text-[#DFC080]'
                          : 'border-[#2D3138] bg-[#0B0C0E] text-[#C2C8D0]'
                      }`}
                    >
                      {variant}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.sizingCategory !== 'none' && (
              <div className="mt-4 border border-[#2D3138] bg-[#1B1D22] p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#F5F0E8]">
                    {appliedSizeSummary || 'Standard Atelier Fit'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenSizeGuide(product.sizingCategory as JewelryCategory, product.id);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#DFC080] hover:underline"
                  >
                    <Ruler className="h-3.5 w-3.5" />
                    <span>{mt.navSizeGuide}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 space-y-2.5">
            <div className="flex gap-2">
              <button
                type="button"
                disabled={!product.inStock || product.stockQuantity <= 0}
                onClick={() => {
                  onAddToCart(
                    product,
                    activeVariant,
                    appliedSizeSummary ||
                      (product.sizingCategory === 'ring'
                        ? '17.32 mm · US 7'
                        : product.sizingCategory === 'bracelet'
                          ? '58.9 mm Ø · Standard'
                          : activeVariant)
                  );
                  onClose();
                }}
                className="flex flex-1 cursor-pointer items-center justify-center gap-2 border border-[#C9A661] bg-[#C9A661] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#0B0C0E] hover:bg-[#DFC080] disabled:opacity-45"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>{mt.addToCart}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label={mt.addToWishlist}
                className={`flex h-11 w-11 cursor-pointer items-center justify-center border ${
                  isWishlisted
                    ? 'border-[#C9A661] bg-[#C9A661]/20 text-[#DFC080]'
                    : 'border-[#2D3138] bg-[#0B0C0E] text-[#F0F2F5]'
                }`}
              >
                <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onViewDetails(product);
              }}
              className="flex w-full cursor-pointer items-center justify-center gap-2 border border-[#2D3138] bg-[#1B1D22] px-4 py-2.5 text-xs font-medium text-[#F5F0E8] hover:border-[#C9A661] hover:text-[#DFC080]"
            >
              <span>{mt.viewDetails}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
