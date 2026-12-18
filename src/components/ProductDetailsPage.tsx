import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Box,
  Check,
  Heart,
  Image as ImageIcon,
  Minus,
  Play,
  Plus,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  ZoomIn,
} from 'lucide-react';
import { MARKETPLACE_TRANSLATIONS } from '../data/marketplaceTranslations';
import { formatMad } from '../data/sizingData';
import { fetchProductReviews, submitProductReview } from '../services/marketplaceService';
import { MarketplaceProduct, PageRoute, ProductReview } from '../types/marketplace';
import { AppliedSizeSelection, JewelryCategory, Locale } from '../types/sizing';
import { formatAppliedSummary } from './AtelierShowcase';
import { ModelViewer3D } from './ModelViewer3D';
import { ProductCard } from './ProductCard';

interface ProductDetailsPageProps {
  product: MarketplaceProduct;
  allProducts: MarketplaceProduct[];
  locale: Locale;
  isWishlisted: boolean;
  wishlistIds: string[];
  appliedSize?: AppliedSizeSelection;
  currentUser: { uid: string; displayName: string | null; email: string | null; emailVerified: boolean } | null;
  onBack: () => void;
  onNavigate: (route: PageRoute) => void;
  onToggleWishlist: (productId: string) => void;
  onOpenSizeGuide: (category: JewelryCategory, productId: string) => void;
  onAddToCart: (product: MarketplaceProduct, variant: string, sizeSummary: string, quantity: number) => void;
  onBuyNow: (product: MarketplaceProduct, variant: string, sizeSummary: string, quantity: number) => void;
  onViewProduct: (product: MarketplaceProduct) => void;
  onQuickView: (product: MarketplaceProduct) => void;
}

type MediaTab = 'gallery' | '3d' | 'video';

export const ProductDetailsPage: React.FC<ProductDetailsPageProps> = ({
  product,
  allProducts,
  locale,
  isWishlisted,
  wishlistIds,
  appliedSize,
  currentUser,
  onBack,
  onNavigate,
  onToggleWishlist,
  onOpenSizeGuide,
  onAddToCart,
  onBuyNow,
  onViewProduct,
  onQuickView,
}) => {
  const mt = MARKETPLACE_TRANSLATIONS[locale];

  // Strictly only show 3D / Video tabs when real URLs exist on the product
  const hasReal3D = Boolean(product.model3dUrl && product.model3dUrl.trim().length > 0);
  const hasRealVideo = Boolean(product.videoUrl && product.videoUrl.trim().length > 0);

  const [mediaTab, setMediaTab] = useState<MediaTab>('gallery');
  const [selectedImgIdx, setSelectedImgIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [selectedVariant, setSelectedVariant] = useState(product.variants[0] || 'Standard Atelier Finish');
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  // Reviews state
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    setMediaTab('gallery');
    setSelectedImgIdx(0);
    setZoomed(false);
    setSelectedVariant(product.variants[0] || 'Standard Atelier Finish');
    setQuantity(1);
    document.title = product.seoTitle || `${product.title[locale]} | TAZRZIT`;

    let active = true;
    setReviewsLoading(true);
    fetchProductReviews(product.id)
      .then((list) => {
        if (active) setReviews(list);
      })
      .catch(() => {
        if (active) setReviews([]);
      })
      .finally(() => {
        if (active) setReviewsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [product.id, product.seoTitle, product.title, product.variants, locale]);

  const hasDiscount =
    typeof product.salePriceMad === 'number' &&
    product.salePriceMad > 0 &&
    product.salePriceMad < product.priceMad;
  const activePrice = hasDiscount ? product.salePriceMad! : product.priceMad;

  const sizeSummary = appliedSize
    ? formatAppliedSummary(appliedSize, locale)
    : product.sizingCategory === 'ring'
      ? '17.32 mm · US 7 · UK N½'
      : product.sizingCategory === 'bracelet'
        ? '58.9 mm Ø · Standard'
        : selectedVariant;

  const relatedProducts = allProducts
    .filter((p) => p.id !== product.id && (p.categorySlug === product.categorySlug || p.collectionSlug === product.collectionSlug))
    .slice(0, 3);

  const handleImageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!zoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !currentUser.emailVerified) return;
    setReviewSubmitting(true);
    setReviewError('');
    try {
      const created = await submitProductReview({
        productId: product.id,
        userId: currentUser.uid,
        authorName: currentUser.displayName || currentUser.email?.split('@')[0] || 'Collector',
        rating: reviewRating,
        title: reviewTitle,
        comment: reviewComment,
      });
      setReviews((prev) => [created, ...prev]);
      setReviewTitle('');
      setReviewComment('');
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'Unable to submit review.');
    } finally {
      setReviewSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <div className="mb-6 flex items-center justify-between gap-4 border-b border-[#2D3138] pb-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#DFC080] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{mt.backToShop}</span>
        </button>
        <span className="font-data text-xs text-[#A7ADB7]">{product.sku}</span>
      </div>

      {/* Main Split: Media Stage + Purchase Box */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left: Interactive Media Stage */}
        <div className="lg:col-span-7">
          {/* Media Mode Switcher (3D & Video ONLY appear if real media URLs exist) */}
          {(hasReal3D || hasRealVideo) && (
            <div className="mb-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setMediaTab('gallery')}
                className={`inline-flex cursor-pointer items-center gap-1.5 border px-4 py-2 text-xs font-semibold ${
                  mediaTab === 'gallery'
                    ? 'border-[#C9A661] bg-[#C9A661] text-[#0B0C0E]'
                    : 'border-[#2D3138] bg-[#131518] text-[#F5F0E8]'
                }`}
              >
                <ImageIcon className="h-3.5 w-3.5" />
                <span>{mt.tabGallery}</span>
              </button>

              {hasReal3D && (
                <button
                  type="button"
                  onClick={() => setMediaTab('3d')}
                  className={`inline-flex cursor-pointer items-center gap-1.5 border px-4 py-2 text-xs font-semibold ${
                    mediaTab === '3d'
                      ? 'border-[#C9A661] bg-[#C9A661] text-[#0B0C0E]'
                      : 'border-[#2D3138] bg-[#131518] text-[#DFC080]'
                  }`}
                >
                  <Box className="h-3.5 w-3.5" />
                  <span>{mt.tab3DView}</span>
                </button>
              )}

              {hasRealVideo && (
                <button
                  type="button"
                  onClick={() => setMediaTab('video')}
                  className={`inline-flex cursor-pointer items-center gap-1.5 border px-4 py-2 text-xs font-semibold ${
                    mediaTab === 'video'
                      ? 'border-[#C9A661] bg-[#C9A661] text-[#0B0C0E]'
                      : 'border-[#2D3138] bg-[#131518] text-[#DFC080]'
                  }`}
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>{mt.tabVideo}</span>
                </button>
              )}
            </div>
          )}

          {mediaTab === '3d' && hasReal3D ? (
            <ModelViewer3D
              modelUrl={product.model3dUrl}
              locale={locale}
              title={product.title[locale]}
            />
          ) : mediaTab === 'video' && hasRealVideo ? (
            <div className="border border-[#2D3138] bg-[#0B0C0E] p-3">
              <video
                src={product.videoUrl}
                controls
                playsInline
                className="aspect-[4/3] w-full bg-[#0B0C0E] object-contain"
              />
            </div>
          ) : (
            <div className="border border-[#2D3138] bg-[#131518] p-3">
              <div
                onClick={() => setZoomed((prev) => !prev)}
                onMouseMove={handleImageMouseMove}
                onMouseLeave={() => setZoomed(false)}
                className={`relative aspect-[4/3] w-full overflow-hidden bg-[#0B0C0E] ${
                  zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
                }`}
              >
                <img
                  src={product.images[selectedImgIdx] || product.images[0]}
                  alt={product.title[locale]}
                  referrerPolicy="no-referrer"
                  style={
                    zoomed
                      ? {
                          transform: 'scale(2)',
                          transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                        }
                      : undefined
                  }
                  className="h-full w-full object-cover transition-transform duration-150"
                />
                <div className="pointer-events-none absolute bottom-3 start-3 inline-flex items-center gap-1.5 border border-[#2D3138] bg-[#0B0C0E]/85 px-3 py-1.5 text-[11px] text-[#E8DCC8]">
                  <ZoomIn className="h-3.5 w-3.5 text-[#C9A661]" />
                  <span>{zoomed ? mt.zoomActive : mt.zoomHint}</span>
                </div>
              </div>

              {product.images.length > 1 && (
                <div className="mt-3 flex gap-2 overflow-x-auto">
                  {product.images.map((img, idx) => (
                    <button
                      key={`${img}-${idx}`}
                      type="button"
                      onClick={() => setSelectedImgIdx(idx)}
                      className={`h-20 w-20 shrink-0 cursor-pointer border p-0.5 ${
                        selectedImgIdx === idx ? 'border-[#C9A661]' : 'border-[#2D3138]'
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
            </div>
          )}
        </div>

        {/* Right: Product Info & Actions */}
        <div className="flex flex-col justify-between border border-[#2D3138] bg-[#131518] p-6 sm:p-8 lg:col-span-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-data text-[#DFC080]">{product.origin[locale]}</span>
              <span className="inline-flex items-center gap-1 font-data text-[#DFC080]">
                <Star className="h-3.5 w-3.5 fill-[#C9A661] text-[#C9A661]" />
                {product.ratingAvg.toFixed(1)} ({product.reviewCount})
              </span>
            </div>

            <h1 className="font-display mt-2 text-3xl font-semibold text-[#F5F0E8] sm:text-4xl">
              {product.title[locale]}
            </h1>
            <p className="mt-1 text-sm font-medium text-[#C9A661]">{product.subtitle[locale]}</p>

            <div className="mt-4 flex items-baseline gap-3 border-b border-[#2D3138] pb-4">
              <span className="font-data text-3xl font-semibold text-[#DFC080]">
                {formatMad(activePrice, locale)}
              </span>
              {hasDiscount && (
                <span className="font-data text-base text-[#8E95A0] line-through">
                  {formatMad(product.priceMad, locale)}
                </span>
              )}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#D9C8AD]">
              {product.description[locale]}
            </p>

            {/* Specifications */}
            <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-[#2D3138] pt-4 text-xs">
              <div>
                <dt className="text-[#8E95A0]">Materials</dt>
                <dd className="mt-0.5 font-medium text-[#F5F0E8]">{product.silverPurity[locale]}</dd>
              </div>
              <div>
                <dt className="text-[#8E95A0]">Weight</dt>
                <dd className="font-data mt-0.5 font-medium text-[#F5F0E8]">{product.weightGrams} g</dd>
              </div>
              <div>
                <dt className="text-[#8E95A0]">Dimensions</dt>
                <dd className="mt-0.5 font-medium text-[#F5F0E8]">{product.dimensionsSummary[locale]}</dd>
              </div>
              <div>
                <dt className="text-[#8E95A0]">Availability</dt>
                <dd className="font-data mt-0.5 font-medium text-[#DFC080]">
                  {product.inStock && product.stockQuantity > 0
                    ? `${product.stockQuantity} in atelier`
                    : mt.outOfStockLabel}
                </dd>
              </div>
            </dl>

            {/* Variants */}
            {product.variants.length > 0 && (
              <div className="mt-5">
                <label className="block text-xs font-semibold text-[#F5F0E8]">
                  {mt.variantLabel}
                </label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.variants.map((variant) => (
                    <button
                      key={variant}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`cursor-pointer border px-3 py-2 text-xs ${
                        selectedVariant === variant
                          ? 'border-[#C9A661] bg-[#C9A661]/20 text-[#DFC080] font-semibold'
                          : 'border-[#2D3138] bg-[#0B0C0E] text-[#C2C8D0]'
                      }`}
                    >
                      {variant}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Interactive Millimeter Size Guide Binding (for Rings & Bracelets) */}
            {product.sizingCategory !== 'none' && (
              <div className="mt-5 border border-[#C9A661]/40 bg-[#1B1D22] p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#F5F0E8]">
                    {appliedSize ? formatAppliedSummary(appliedSize, locale) : 'Default Standard Fit'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenSizeGuide(product.sizingCategory as JewelryCategory, product.id)}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#DFC080] hover:underline"
                  >
                    <Ruler className="h-3.5 w-3.5" />
                    <span>{mt.navSizeGuide}</span>
                  </button>
                </div>
              </div>
            )}

            {/* Quantity & Action Buttons */}
            <div className="mt-6 space-y-3">
              <div className="flex items-center gap-3">
                <span className="text-xs font-medium text-[#A7ADB7]">{mt.quantityLabel}:</span>
                <div className="inline-flex items-center border border-[#2D3138] bg-[#0B0C0E]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center text-[#F0F2F5] hover:bg-[#1B1D22]"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="font-data px-4 text-sm text-[#F5F0E8]">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stockQuantity), q + 1))}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center text-[#F0F2F5] hover:bg-[#1B1D22]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={!product.inStock || product.stockQuantity <= 0}
                  onClick={() => {
                    onAddToCart(product, selectedVariant, sizeSummary, quantity);
                    setAddedFeedback(true);
                    window.setTimeout(() => setAddedFeedback(false), 2000);
                  }}
                  className="flex flex-1 cursor-pointer items-center justify-center gap-2 border border-[#C9A661] bg-[#C9A661] px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#0B0C0E] hover:bg-[#DFC080] disabled:opacity-45"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>{addedFeedback ? mt.addedToCart : mt.addToCart}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleWishlist(product.id)}
                  aria-label={mt.addToWishlist}
                  className={`flex h-12 w-12 cursor-pointer items-center justify-center border ${
                    isWishlisted
                      ? 'border-[#C9A661] bg-[#C9A661]/20 text-[#DFC080]'
                      : 'border-[#2D3138] bg-[#0B0C0E] text-[#F5F0E8]'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
                </button>
              </div>

              <button
                type="button"
                disabled={!product.inStock || product.stockQuantity <= 0}
                onClick={() => onBuyNow(product, selectedVariant, sizeSummary, quantity)}
                className="flex w-full cursor-pointer items-center justify-center gap-2 border border-[#F5F0E8]/40 bg-[#1B1D22] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[#F5F0E8] hover:border-[#C9A661] hover:text-[#DFC080] disabled:opacity-45"
              >
                <span>{mt.buyNow}</span>
              </button>
            </div>
          </div>

          <div className="mt-6 space-y-2 border-t border-[#2D3138] pt-4 text-xs text-[#C2C8D0]">
            <div className="flex items-start gap-2">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A661]" />
              <span>{mt.deliveryEstimateValue}</span>
            </div>
            <div className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A661]" />
              <span>{mt.shippingReturnsBody}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Craftsmanship Story */}
      <section className="mt-12 border border-[#2D3138] bg-[#131518] p-6 sm:p-8">
        <h2 className="font-display text-2xl font-semibold text-[#F5F0E8]">{mt.craftStoryTitle}</h2>
        <p className="mt-3 text-sm leading-relaxed text-[#D9C8AD]">
          {product.craftsmanshipNote[locale]}
        </p>
      </section>

      {/* Customer Reviews */}
      <section className="mt-12 border border-[#2D3138] bg-[#131518] p-6 sm:p-8">
        <h2 className="font-display text-2xl font-semibold text-[#F5F0E8]">{mt.reviewsTitle}</h2>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5 border border-[#2D3138] bg-[#0B0C0E] p-5">
            <h3 className="text-sm font-semibold text-[#DFC080]">{mt.writeReviewTitle}</h3>
            {!currentUser ? (
              <div className="mt-3 space-y-3">
                <p className="text-xs text-[#C2C8D0]">{mt.signInToReview}</p>
                <button
                  type="button"
                  onClick={() => onNavigate('auth')}
                  className="cursor-pointer border border-[#C9A661] bg-[#C9A661] px-4 py-2 text-xs font-semibold text-[#0B0C0E]"
                >
                  {mt.navSignIn}
                </button>
              </div>
            ) : !currentUser.emailVerified ? (
              <p className="mt-3 text-xs text-[#D9C8AD]">{mt.verifyEmailToReview}</p>
            ) : (
              <form onSubmit={handleSubmitReview} className="mt-4 space-y-3">
                <div>
                  <label className="block text-xs text-[#A7ADB7]">{mt.reviewRatingLabel}</label>
                  <div className="mt-1 flex gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setReviewRating(n)}
                        className="cursor-pointer p-1"
                      >
                        <Star
                          className={`h-5 w-5 ${
                            n <= reviewRating ? 'fill-[#C9A661] text-[#C9A661]' : 'text-[#2D3138]'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-[#A7ADB7]">{mt.reviewTitleLabel}</label>
                  <input
                    type="text"
                    required
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    className="mt-1 w-full border border-[#2D3138] bg-[#131518] px-3 py-2 text-xs text-[#F5F0E8]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A7ADB7]">{mt.reviewCommentLabel}</label>
                  <textarea
                    rows={3}
                    required
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    className="mt-1 w-full border border-[#2D3138] bg-[#131518] px-3 py-2 text-xs text-[#F5F0E8]"
                  />
                </div>
                {reviewError && <p className="text-xs text-[#E07A7A]">{reviewError}</p>}
                <button
                  type="submit"
                  disabled={reviewSubmitting}
                  className="inline-flex cursor-pointer items-center gap-2 border border-[#C9A661] bg-[#C9A661] px-4 py-2 text-xs font-semibold text-[#0B0C0E]"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>{mt.submitReview}</span>
                </button>
              </form>
            )}
          </div>

          <div className="lg:col-span-7 space-y-4">
            {reviewsLoading ? (
              <p className="text-xs text-[#A7ADB7]">Loading reviews...</p>
            ) : reviews.length === 0 ? (
              <p className="text-xs text-[#A7ADB7]">{mt.noReviewsYet}</p>
            ) : (
              reviews.map((rev) => (
                <article key={rev.id} className="border border-[#2D3138] bg-[#0B0C0E] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#F5F0E8]">{rev.authorName}</span>
                    <div className="flex gap-0.5 text-[#C9A661]">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="h-3 w-3 fill-current" />
                      ))}
                    </div>
                  </div>
                  {rev.title && (
                    <h4 className="mt-1.5 text-sm font-medium text-[#DFC080]">{rev.title}</h4>
                  )}
                  <p className="mt-1 text-xs leading-relaxed text-[#C2C8D0]">{rev.comment}</p>
                </article>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-14">
          <h2 className="font-display border-b border-[#2D3138] pb-4 text-3xl font-semibold text-[#F5F0E8]">
            {mt.relatedProductsTitle}
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            {relatedProducts.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                locale={locale}
                isWishlisted={wishlistIds.includes(item.id)}
                onToggleWishlist={onToggleWishlist}
                onQuickView={onQuickView}
                onViewProduct={onViewProduct}
                onAddToCart={(p) => onAddToCart(p, p.variants[0] || '', '', 1)}
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
};
