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
import {
  LoopstackEditorialBar,
  LoopstackPillButton,
  LoopstackWordReveal,
} from './LoopstackPrimitives';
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
  const available = product.inStock && product.stockQuantity > 0;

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
    <main className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <div className="mb-6 flex items-center justify-between gap-4 border-b border-white/18 pb-4">
        <button
          type="button"
          onClick={onBack}
          className="loopstack-pill-btn px-3.5 py-2 text-xs font-medium"
        >
          <span className="apple-glass-icon flex h-6 w-6 items-center justify-center" aria-hidden="true">
            <ArrowLeft className="h-3.5 w-3.5" />
          </span>
          <span>{mt.backToShop}</span>
        </button>
        <span className="font-data text-xs text-white/55">{product.sku}</span>
      </div>

      {/* Main Split: Media Stage + Purchase Box */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left: Interactive Media Stage (strictly solid black background for WebGL safety) */}
        <div className="lg:col-span-7">
          {(hasReal3D || hasRealVideo) && (
            <div className="mb-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setMediaTab('gallery')}
                className={`apple-glass-icon inline-flex cursor-pointer items-center gap-2 px-4 py-2 text-xs font-medium ${
                  mediaTab === 'gallery' ? 'apple-glass-active' : ''
                }`}
              >
                <ImageIcon className="h-3.5 w-3.5" />
                <span>{mt.tabGallery}</span>
              </button>

              {hasReal3D && (
                <button
                  type="button"
                  onClick={() => setMediaTab('3d')}
                  className={`apple-glass-icon inline-flex cursor-pointer items-center gap-2 px-4 py-2 text-xs font-medium ${
                    mediaTab === '3d' ? 'apple-glass-active' : ''
                  }`}
                >
                  <Box className="h-3.5 w-3.5 text-[#39FF14]" />
                  <span>{mt.tab3DView}</span>
                </button>
              )}

              {hasRealVideo && (
                <button
                  type="button"
                  onClick={() => setMediaTab('video')}
                  className={`apple-glass-icon inline-flex cursor-pointer items-center gap-2 px-4 py-2 text-xs font-medium ${
                    mediaTab === 'video' ? 'apple-glass-active' : ''
                  }`}
                >
                  <Play className="h-3.5 w-3.5 text-[#39FF14]" />
                  <span>{mt.tabVideo}</span>
                </button>
              )}
            </div>
          )}

          {mediaTab === '3d' && hasReal3D ? (
            <div className="overflow-hidden rounded-2xl border border-white/18 bg-black">
              <ModelViewer3D
                modelUrl={product.model3dUrl}
                locale={locale}
                title={product.title[locale]}
              />
            </div>
          ) : mediaTab === 'video' && hasRealVideo ? (
            <div className="rounded-2xl border border-white/18 bg-black p-3">
              <video
                src={product.videoUrl}
                controls
                playsInline
                className="aspect-[4/3] w-full rounded-xl bg-black object-contain"
              />
            </div>
          ) : (
            <div className="rounded-2xl border border-white/18 bg-black/85 p-3">
              <div
                onClick={() => setZoomed((prev) => !prev)}
                onMouseMove={handleImageMouseMove}
                onMouseLeave={() => setZoomed(false)}
                className={`relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#050506] ${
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
                <div className="apple-glass-badge pointer-events-none absolute bottom-3 start-3 inline-flex items-center gap-1.5 px-3 py-1.5 font-ls-outfit text-[11px]">
                  <ZoomIn className="h-3.5 w-3.5 text-[#39FF14]" />
                  <span>{zoomed ? mt.zoomActive : mt.zoomHint}</span>
                </div>
              </div>

              {product.images.length > 1 && (
                <div className="mt-3 flex gap-2.5 overflow-x-auto">
                  {product.images.map((img, idx) => (
                    <button
                      key={`${img}-${idx}`}
                      type="button"
                      onClick={() => setSelectedImgIdx(idx)}
                      className={`h-20 w-20 shrink-0 cursor-pointer overflow-hidden rounded-xl border p-0.5 transition-colors ${
                        selectedImgIdx === idx ? 'border-white' : 'border-white/20 hover:border-white/50'
                      }`}
                    >
                      <img
                        src={img}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="h-full w-full rounded-lg object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Product Info & Pill Actions */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/18 bg-black/80 p-6 sm:p-8 lg:col-span-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-data text-white/60">{product.origin[locale]}</span>
              <span className="inline-flex items-center gap-1 font-data text-white">
                <Star className="h-3.5 w-3.5 fill-[#39FF14] text-[#39FF14]" />
                {product.ratingAvg.toFixed(1)} ({product.reviewCount})
              </span>
            </div>

            <LoopstackWordReveal
              key={product.id}
              as="h1"
              text={product.title[locale]}
              staggerSec={0.08}
              className="font-ls-serif mt-3 text-3xl font-normal leading-[1.15] text-white sm:text-4xl"
            />
            <p className="mt-2 font-ls-outfit text-sm text-white/65">{product.subtitle[locale]}</p>

            <div className="mt-5 flex items-baseline gap-3 border-b border-white/18 pb-4">
              <span className="font-ls-general text-3xl font-normal text-white tabular-nums">
                {formatMad(activePrice, locale)}
              </span>
              {hasDiscount && (
                <span className="font-data text-base text-white/40 line-through">
                  {formatMad(product.priceMad, locale)}
                </span>
              )}
            </div>

            <p className="mt-4 font-ls-outfit text-sm leading-relaxed text-white/75">
              {product.description[locale]}
            </p>

            {/* Specifications */}
            <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-white/15 pt-4 text-xs">
              <div>
                <dt className="font-ls-outfit text-white/45">Materials</dt>
                <dd className="mt-0.5 font-ls-outfit font-medium text-white">{product.silverPurity[locale]}</dd>
              </div>
              <div>
                <dt className="font-ls-outfit text-white/45">Weight</dt>
                <dd className="font-data mt-0.5 font-medium text-white">{product.weightGrams} g</dd>
              </div>
              <div>
                <dt className="font-ls-outfit text-white/45">Dimensions</dt>
                <dd className="mt-0.5 font-ls-outfit font-medium text-white">{product.dimensionsSummary[locale]}</dd>
              </div>
              <div>
                <dt className="font-ls-outfit text-white/45">Availability</dt>
                <dd className="font-data mt-0.5 flex items-center gap-1.5 font-medium text-white">
                  {available && <span className="h-1.5 w-1.5 rounded-full bg-[#39FF14]" />}
                  <span>
                    {available ? `${product.stockQuantity} in atelier` : mt.outOfStockLabel}
                  </span>
                </dd>
              </div>
            </dl>

            {/* Variants */}
            {product.variants.length > 0 && (
              <div className="mt-5">
                <label className="block font-ls-outfit text-xs font-medium text-white/80">
                  {mt.variantLabel}
                </label>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {product.variants.map((variant) => (
                    <button
                      key={variant}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`px-3.5 py-2 text-xs font-medium ${
                        selectedVariant === variant
                          ? 'loopstack-pill-btn-inverted'
                          : 'loopstack-pill-btn'
                      }`}
                    >
                      {variant}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Interactive Millimeter Size Guide Binding */}
            {product.sizingCategory !== 'none' && (
              <div className="mt-5 rounded-2xl border border-white/18 bg-[#070709] p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-ls-outfit text-xs font-medium text-white">
                    {appliedSize ? formatAppliedSummary(appliedSize, locale) : 'Default Standard Fit'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenSizeGuide(product.sizingCategory as JewelryCategory, product.id)}
                    className="apple-glass-badge inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 font-ls-outfit text-xs font-medium"
                  >
                    <Ruler className="h-3.5 w-3.5 text-[#39FF14]" />
                    <span>{mt.navSizeGuide}</span>
                  </button>
                </div>
              </div>
            )}

            {/* Quantity & Pill Action Buttons */}
            <div className="mt-6 space-y-3">
              <div className="flex items-center gap-3">
                <span className="font-ls-outfit text-xs font-medium text-white/60">{mt.quantityLabel}:</span>
                <div className="inline-flex items-center rounded-full border border-white/18 bg-black/70 p-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="apple-glass-icon flex h-8 w-8 cursor-pointer items-center justify-center"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="font-data px-3.5 text-sm text-white">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stockQuantity), q + 1))}
                    className="apple-glass-icon flex h-8 w-8 cursor-pointer items-center justify-center"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <LoopstackPillButton
                  type="button"
                  disabled={!available}
                  onClick={() => {
                    onAddToCart(product, selectedVariant, sizeSummary, quantity);
                    setAddedFeedback(true);
                    window.setTimeout(() => setAddedFeedback(false), 2000);
                  }}
                  label={addedFeedback ? mt.addedToCart : mt.addToCart}
                  icon={<ShoppingBag className="h-4 w-4" />}
                  showNeonDot={available}
                  className="flex-1"
                />

                <button
                  type="button"
                  onClick={() => onToggleWishlist(product.id)}
                  aria-label={mt.addToWishlist}
                  className={`apple-glass-icon flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center ${
                    isWishlisted ? 'apple-glass-active text-white' : ''
                  }`}
                >
                  <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
                </button>
              </div>

              <LoopstackPillButton
                type="button"
                inverted
                compact
                disabled={!available}
                onClick={() => onBuyNow(product, selectedVariant, sizeSummary, quantity)}
                label={mt.buyNow}
                className="w-full py-3.5"
              />
            </div>
          </div>

          <div className="mt-6 space-y-2.5 border-t border-white/15 pt-4 font-ls-outfit text-xs text-white/65">
            <div className="flex items-center gap-2.5">
              <span className="apple-glass-squircle flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px]" aria-hidden="true">
                <Truck className="h-4 w-4 text-[#39FF14]" />
              </span>
              <span>{mt.deliveryEstimateValue}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="apple-glass-squircle flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px]" aria-hidden="true">
                <ShieldCheck className="h-4 w-4 text-white/85" />
              </span>
              <span>{mt.shippingReturnsBody}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Craftsmanship Story */}
      <section className="mt-12 rounded-2xl border border-white/18 bg-black/80 p-6 sm:p-8">
        <LoopstackEditorialBar leftLabel={mt.craftStoryTitle} rightLabel={product.origin[locale]} />
        <p className="font-ls-outfit text-sm leading-relaxed text-white/75">
          {product.craftsmanshipNote[locale]}
        </p>
      </section>

      {/* Customer Reviews */}
      <section className="mt-12 rounded-2xl border border-white/18 bg-black/80 p-6 sm:p-8">
        <LoopstackEditorialBar leftLabel={mt.reviewsTitle} rightLabel={`${reviews.length} Verified`} />

        <div className="mt-4 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="rounded-2xl border border-white/15 bg-[#060608] p-5 lg:col-span-5">
            <h3 className="font-ls-outfit text-sm font-medium text-white">{mt.writeReviewTitle}</h3>
            {!currentUser ? (
              <div className="mt-3 space-y-4">
                <p className="font-ls-outfit text-xs text-white/60">{mt.signInToReview}</p>
                <LoopstackPillButton
                  type="button"
                  compact
                  onClick={() => onNavigate('auth')}
                  label={mt.navSignIn}
                  showNeonDot
                />
              </div>
            ) : !currentUser.emailVerified ? (
              <p className="mt-3 font-ls-outfit text-xs text-white/70">{mt.verifyEmailToReview}</p>
            ) : (
              <form onSubmit={handleSubmitReview} className="mt-4 space-y-3">
                <div>
                  <label className="block font-ls-outfit text-xs text-white/60">{mt.reviewRatingLabel}</label>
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
                            n <= reviewRating ? 'fill-[#39FF14] text-[#39FF14]' : 'text-white/25'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block font-ls-outfit text-xs text-white/60">{mt.reviewTitleLabel}</label>
                  <input
                    type="text"
                    required
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/18 bg-black px-3.5 py-2 font-ls-outfit text-xs text-white focus:border-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-ls-outfit text-xs text-white/60">{mt.reviewCommentLabel}</label>
                  <textarea
                    rows={3}
                    required
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/18 bg-black px-3.5 py-2 font-ls-outfit text-xs text-white focus:border-white focus:outline-none"
                  />
                </div>
                {reviewError && <p className="text-xs text-[#E07A7A]">{reviewError}</p>}
                <LoopstackPillButton
                  type="submit"
                  compact
                  disabled={reviewSubmitting}
                  label={mt.submitReview}
                  icon={<Check className="h-3.5 w-3.5" />}
                  showNeonDot
                />
              </form>
            )}
          </div>

          <div className="space-y-4 lg:col-span-7">
            {reviewsLoading ? (
              <p className="font-ls-outfit text-xs text-white/55">Loading reviews...</p>
            ) : reviews.length === 0 ? (
              <p className="font-ls-outfit text-xs text-white/55">{mt.noReviewsYet}</p>
            ) : (
              reviews.map((rev) => (
                <article key={rev.id} className="rounded-2xl border border-white/15 bg-[#060608] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-ls-outfit text-xs font-medium text-white">{rev.authorName}</span>
                    <div className="flex gap-0.5 text-[#39FF14]">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="h-3 w-3 fill-current" />
                      ))}
                    </div>
                  </div>
                  {rev.title && (
                    <h4 className="mt-1.5 font-ls-serif text-base text-white">{rev.title}</h4>
                  )}
                  <p className="mt-1 font-ls-outfit text-xs leading-relaxed text-white/65">{rev.comment}</p>
                </article>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-14">
          <LoopstackEditorialBar leftLabel={mt.relatedProductsTitle} rightLabel="TAZRZIT" />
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
