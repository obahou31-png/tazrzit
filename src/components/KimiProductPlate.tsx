import React, { useId, useState } from 'react';
import { Box, Eye, Heart, Play, ShoppingBag, Star } from 'lucide-react';
import { MARKETPLACE_TRANSLATIONS } from '../data/marketplaceTranslations';
import { formatMad } from '../data/sizingData';
import { MarketplaceProduct } from '../types/marketplace';
import { Locale } from '../types/sizing';
import { KimiChamferButton } from './KimiShopEffects';

const PLATE_OUTLINE =
  'M13.6168 0.497469H697.378C700.858 0.497469 704.195 1.38786 706.655 2.97277C709.115 4.55769 710.498 6.70729 710.498 8.94869V411.208C710.498 413.449 709.115 415.599 706.655 417.183C704.195 418.768 700.858 419.659 697.378 419.659H460.249C454.073 419.659 447.976 420.555 442.411 422.281C436.847 424.008 431.958 426.519 428.107 429.63L399.246 452.95C395.559 455.928 390.878 458.333 385.55 459.986C380.223 461.639 374.385 462.497 368.472 462.497H13.6168C10.1373 462.497 6.80038 461.607 4.34003 460.022C1.87968 458.437 0.497469 456.288 0.497469 454.046V8.94869C0.497469 6.70729 1.87968 4.55769 4.34003 2.97277C6.80038 1.38786 10.1373 0.497469 13.6168 0.497469Z';

const PLATE_CLIP =
  'M 0.01915,0.00107H 0.98085C 0.98574,0.00107 0.99044,0.00300 0.99390,0.00642C 0.99736,0.00984 0.99930,0.01449 0.99930,0.01933V 0.88815C 0.99930,0.89299 0.99736,0.89763 0.99390,0.90105C 0.99044,0.90448 0.98574,0.90640 0.98085,0.90640H 0.64733C 0.63864,0.90640 0.63007,0.90834 0.62224,0.91206C 0.61442,0.91579 0.60754,0.92122 0.60212,0.92794L 0.56153,0.97830C 0.55635,0.98474 0.54976,0.98993 0.54227,0.99350C 0.53478,0.99707 0.52656,0.99892 0.51825,0.99892H 0.01915C 0.01426,0.99892 0.00956,0.99700 0.00610,0.99358C 0.00264,0.99016 0.00070,0.98551 0.00070,0.98067V 0.01933C 0.00070,0.01449 0.00264,0.00984 0.00610,0.00642C 0.00956,0.00300 0.01426,0.00107 0.01915,0.00107Z';

interface KimiProductPlateProps {
  product: MarketplaceProduct;
  index: number;
  locale: Locale;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onQuickView: (product: MarketplaceProduct) => void;
  onViewProduct: (product: MarketplaceProduct) => void;
  onAddToCart: (product: MarketplaceProduct) => void;
}

export const KimiProductPlate: React.FC<KimiProductPlateProps> = ({
  product,
  index,
  locale,
  isWishlisted,
  onToggleWishlist,
  onQuickView,
  onViewProduct,
  onAddToCart,
}) => {
  const mt = MARKETPLACE_TRANSLATIONS[locale];
  const [justAdded, setJustAdded] = useState(false);
  const [imgError, setImgError] = useState(false);
  const clipId = useId();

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
  const available = product.inStock && product.stockQuantity > 0;

  const handleAdd = () => {
    if (!available) return;
    onAddToCart(product);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1600);
  };

  const indexLabel = String(index + 1).padStart(2, '0');

  return (
    <article className="kimi-plate group relative flex flex-col justify-between bg-[#0e0f14]/90 p-3.5 transition-colors duration-300 border border-[#22252f] hover:border-[#02d2e3]/45">
      <div>
        {/* Top Metadata Telemetry Line (Zero-pill typographic separators) */}
        <div className="mb-2.5 flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.06em] text-[#b6c1c8]">
          <div className="flex min-w-0 items-center gap-1.5 truncate font-data">
            <span className="font-semibold text-[#02d2e3]">{indexLabel}</span>
            <span aria-hidden="true">/</span>
            <span className="truncate text-white/75">{product.sku}</span>
            {hasDiscount && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#02d2e3]">-{discountPct}%</span>
              </>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2 font-data">
            {hasReal3D && (
              <span
                className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#02d2e3]"
                title={mt.badge3D}
              >
                <Box className="h-3 w-3" aria-hidden="true" />
                <span>3D</span>
              </span>
            )}
            {hasRealVideo && (
              <span
                className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#DFC080]"
                title={mt.badgeVideo}
              >
                <Play className="h-3 w-3" aria-hidden="true" />
                <span>VID</span>
              </span>
            )}
            <span className="inline-flex items-center gap-1 text-white/85">
              <Star className="h-3 w-3 fill-[#02d2e3] text-[#02d2e3]" aria-hidden="true" />
              <span>{product.ratingAvg.toFixed(1)}</span>
            </span>
          </div>
        </div>

        {/* Stepped-Corner TimelinePlate Geometry */}
        <div className="relative aspect-[711/463] w-full select-none">
          {/* Hidden SVG clipPath definition */}
          <svg aria-hidden="true" className="absolute h-0 w-0">
            <defs>
              <clipPath id={clipId} clipPathUnits="objectBoundingBox">
                <path d={PLATE_CLIP} />
              </clipPath>
            </defs>
          </svg>

          {/* Clipped Photography Frame (insets to 5% on hover over 700ms) */}
          <div
            onClick={() => onViewProduct(product)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onViewProduct(product);
              }
            }}
            aria-label={product.title[locale]}
            className="kimi-plate-media-fill absolute cursor-pointer overflow-hidden bg-white/10"
            style={{ clipPath: `url(#${clipId})` }}
          >
            {!imgError && product.images[0] ? (
              <img
                src={product.images[0]}
                alt={product.title[locale]}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="h-[108%] w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-[#141720] p-4 text-center">
                <span className="font-kimi-display text-lg uppercase text-[#02d2e3]">TAZRZIT</span>
                <span className="mt-1 text-xs text-white/70">{product.title[locale]}</span>
              </div>
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090a0b]/70 via-transparent to-[#090a0b]/15"
            />
          </div>

          {/* Crisp Non-Scaling Stepped Plate SVG Outline */}
          <svg
            aria-hidden="true"
            viewBox="0 0 710.995 462.995"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full text-[#535450] transition-colors duration-500 group-hover:text-[#02d2e3]"
            fill="none"
          >
            <path
              d={PLATE_OUTLINE}
              stroke="currentColor"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          {/* Bottom-Right Stepped Notch Label (matches the stepped cutout edge) */}
          <div className="pointer-events-none absolute bottom-1 end-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.06em]">
            <span className={available ? 'text-[#02d2e3]' : 'text-[#E07A7A]'}>
              {!available
                ? mt.outOfStockLabel
                : product.stockQuantity <= 4
                  ? mt.lowStockLabel
                  : mt.inStockLabel}
            </span>
          </div>

          {/* Wishlist Trigger in Top-End Corner */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(product.id);
            }}
            aria-label={isWishlisted ? mt.removeFromWishlist : mt.addToWishlist}
            className={`apple-glass-squircle absolute end-3 top-3 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-[10px] ${
              isWishlisted ? 'apple-glass-active text-[#02d2e3]' : ''
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>

          {/* New Arrival Indicator */}
          {product.newArrival && (
            <span className="apple-glass-badge pointer-events-none absolute start-3 top-3 z-10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest">
              {mt.badgeNew}
            </span>
          )}
        </div>

        {/* Title, Metallurgy & Condensed Oswald Price */}
        <div className="mt-3.5">
          <button
            type="button"
            onClick={() => onViewProduct(product)}
            className="block w-full cursor-pointer text-start"
          >
            <h3 className="font-kimi-display text-xl font-bold uppercase leading-[1.05] tracking-tight text-white transition-colors group-hover:text-[#02d2e3] sm:text-[22px]">
              {product.title[locale]}
            </h3>
          </button>

          <p className="mt-1.5 line-clamp-1 text-xs uppercase tracking-[0.04em] text-[#b6c1c8]">
            {product.origin[locale]} · {product.silverPurity[locale]}
          </p>

          <div className="mt-3 flex items-baseline justify-between gap-3 border-t border-white/10 pt-2.5">
            <div className="flex items-baseline gap-2">
              <span className="font-kimi-display text-2xl font-medium tracking-[-0.04em] text-white tabular-nums">
                {formatMad(activePrice, locale)}
              </span>
              {hasDiscount && (
                <span className="font-data text-xs text-[#b6c1c8]/60 line-through">
                  {formatMad(product.priceMad, locale)}
                </span>
              )}
            </div>

            <span className="font-data text-[11px] uppercase text-[#b6c1c8]">
              {product.reviewCount} {mt.reviewsTitle.split(' ')[0]}
            </span>
          </div>
        </div>
      </div>

      {/* Actions Row: Quick View + Chamfered Flood Add-to-Bag */}
      <div className="mt-3.5 grid grid-cols-[auto_1fr] items-center gap-2 border-t border-white/10 pt-3">
        <button
          type="button"
          onClick={() => onQuickView(product)}
          className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 border border-[#2a2d36] bg-[#090a0b] px-3 text-[11px] font-semibold uppercase tracking-[0.06em] text-white transition-colors hover:border-[#02d2e3] hover:text-[#02d2e3]"
        >
          <span className="apple-glass-squircle flex h-6 w-6 items-center justify-center rounded-[7px]" aria-hidden="true">
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span className="whitespace-nowrap">{mt.quickView}</span>
        </button>

        <KimiChamferButton
          compact
          disabled={!available}
          onClick={handleAdd}
          label={justAdded ? mt.addedToCart : mt.addToCart}
          icon={<ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />}
          className="w-full"
        />
      </div>
    </article>
  );
};
