import React, { useState } from 'react';
import {
  Check,
  Clock,
  Mail,
  MapPin,
  Ruler,
  Send,
  ShoppingBag,
  SlidersHorizontal,
  Star,
} from 'lucide-react';
import {
  ATELIER_CRAFT_IMAGE,
  BEST_SELLER_PIECES,
  formatMad,
} from '../data/sizingData';
import { TRANSLATIONS } from '../data/translations';
import { AppliedSizeSelection, JewelryCategory, JewelryPiece, Locale } from '../types/sizing';
import { WhatsAppIcon } from './WhatsAppButton';

interface AtelierShowcaseProps {
  locale: Locale;
  onChangeLocale: (locale: Locale) => void;
  pieces: JewelryPiece[];
  activePiece: JewelryPiece;
  onSelectPiece: (category: JewelryCategory) => void;
  appliedSizes: Record<string, AppliedSizeSelection | undefined>;
  onOpenSizeGuide: (category?: JewelryCategory) => void;
  onAddSizedPieceToBag: (piece: JewelryPiece, sizeSummary: string) => void;
  bagCount: number;
  onOpenBag: () => void;
}

export function formatAppliedSummary(
  selection: AppliedSizeSelection,
  locale: Locale
): string {
  const t = TRANSLATIONS[locale];
  if (selection.category === 'ring') {
    const tierLabel = t.ringTiers[selection.amazighTier].label;
    return `${selection.recommendedDiameterMm.toFixed(2)} mm · US ${selection.us} · UK ${selection.uk} · ${tierLabel}`;
  }
  const tierLabel = t.braceletTiers[selection.amazighTier].label;
  const gapPart =
    selection.style === 'hinged-bangle'
      ? t.closedHingeValue
      : `${selection.cuffOpeningGapMm} mm ${t.cuffGapOut}`;
  return `${selection.innerDiameterMm.toFixed(1)} mm Ø · ${selection.innerCircumferenceMm.toFixed(0)} mm · ${tierLabel} · ${gapPart}`;
}

export const AtelierShowcase: React.FC<AtelierShowcaseProps> = ({
  locale,
  onChangeLocale,
  activePiece,
  onSelectPiece,
  appliedSizes,
  onOpenSizeGuide,
  onAddSizedPieceToBag,
  bagCount,
  onOpenBag,
}) => {
  const t = TRANSLATIONS[locale];
  const [imageFailed, setImageFailed] = useState<Record<string, boolean>>({});
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  // Contact form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactTopicIdx, setContactTopicIdx] = useState(0);
  const [contactMessage, setContactMessage] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const currentApplied = appliedSizes[activePiece.id];

  const handleReserve = () => {
    if (!currentApplied) {
      onOpenSizeGuide(activePiece.category);
      return;
    }
    const summary = formatAppliedSummary(currentApplied, locale);
    onAddSizedPieceToBag(activePiece, summary);
    setJustAddedId(activePiece.id);
    window.setTimeout(() => {
      setJustAddedId((prev) => (prev === activePiece.id ? null : prev));
    }, 2400);
  };

  const handleBestSellerQuickAdd = (piece: JewelryPiece) => {
    const pieceApplied = appliedSizes[piece.id];
    const fallbackSummary =
      piece.category === 'ring'
        ? `17.32 mm · US 7 · UK N½ · ${t.ringTiers.standard.label}`
        : `58.9 mm Ø · 185 mm · ${t.braceletTiers.standard.label}`;
    const summary = pieceApplied
      ? formatAppliedSummary(pieceApplied, locale)
      : fallbackSummary;
    onAddSizedPieceToBag(piece, summary);
    setJustAddedId(piece.id);
    window.setTimeout(() => {
      setJustAddedId((prev) => (prev === piece.id ? null : prev));
    }, 2400);
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) {
      return;
    }
    setContactSubmitted(true);
  };

  return (
    <main id="top" className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      {/* Atelier Toolbar: Piece Switcher, Language Switcher, Bag */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#2D3138] pb-4">
        <div
          role="tablist"
          aria-label={t.selectPieceLabel}
          className="inline-flex items-center border border-[#2D3138] bg-[#131518] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activePiece.category === 'ring'}
            onClick={() => onSelectPiece('ring')}
            className={`cursor-pointer whitespace-nowrap shrink-0 px-4 py-2 text-xs font-medium transition-colors ${
              activePiece.category === 'ring'
                ? 'bg-[#C9A661] text-[#0B0C0E] font-semibold'
                : 'text-[#C2C8D0] hover:text-[#F0F2F5]'
            }`}
          >
            {t.pieceRingTab}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activePiece.category === 'bracelet'}
            onClick={() => onSelectPiece('bracelet')}
            className={`cursor-pointer whitespace-nowrap shrink-0 px-4 py-2 text-xs font-medium transition-colors ${
              activePiece.category === 'bracelet'
                ? 'bg-[#C9A661] text-[#0B0C0E] font-semibold'
                : 'text-[#C2C8D0] hover:text-[#F0F2F5]'
            }`}
          >
            {t.pieceBraceletTab}
          </button>
        </div>

        <div className="flex items-center gap-4">
          {/* Trilingual Language Switcher */}
          <div
            role="group"
            aria-label="Language"
            className="inline-flex items-center border border-[#2D3138] bg-[#131518] p-1"
          >
            {(['en', 'fr', 'ar', 'zgh'] as Locale[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onChangeLocale(code)}
                className={`cursor-pointer whitespace-nowrap shrink-0 px-2.5 py-1.5 font-data text-xs uppercase transition-colors ${
                  locale === code
                    ? 'bg-[#F0F2F5] text-[#0B0C0E] font-semibold'
                    : 'text-[#A7ADB7] hover:text-[#F0F2F5]'
                }`}
              >
                {code === 'ar' ? 'عربي' : code === 'zgh' ? 'ⵜⵎⵣ' : code.toUpperCase()}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenBag}
            className="apple-glass-icon inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 px-4 py-2 text-xs font-medium"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-[#DFC080]" aria-hidden="true" />
            <span>{t.bagLabel}</span>
            <span className="font-data text-[#DFC080]">({bagCount})</span>
          </button>
        </div>
      </div>

      {/* Hero Editorial Split: Product Photography + Contiguous Sizing & Purchase Module */}
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left: Luxury Macro Product Frame */}
        <div className="lg:col-span-7">
          <div className="relative h-full min-h-[340px] border border-[#2D3138] bg-[#131518] p-3 sm:p-4">
            {!imageFailed[activePiece.id] ? (
              <img
                src={activePiece.imagePath}
                alt={activePiece.title[locale]}
                referrerPolicy="no-referrer"
                onError={() =>
                  setImageFailed((prev) => ({ ...prev, [activePiece.id]: true }))
                }
                className="aspect-[4/3] h-full w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[4/3] h-full w-full flex-col items-center justify-center bg-[#131518] p-8 text-center">
                <svg
                  viewBox="0 0 120 120"
                  className="mb-4 h-24 w-24 text-[#C9A661]"
                  fill="none"
                  aria-hidden="true"
                >
                  <polygon
                    points="60,12 108,60 60,108 12,60"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                  <circle cx="60" cy="60" r="24" stroke="currentColor" strokeWidth="1.5" />
                </svg>
                <p className="font-display text-2xl text-[#F0F2F5]">
                  {activePiece.title[locale]}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right: Contiguous Product Spec & Applied Size Binding */}
        <div className="flex flex-col justify-between border border-[#2D3138] bg-[#131518] p-6 sm:p-8 lg:col-span-5">
          <div>
            <p className="text-xs font-medium tracking-wide text-[#DFC080]">
              {t.atelierEyebrow}
            </p>

            {/* Unboxed Metadata Line */}
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[#A7ADB7]">
              <span className="font-data text-[#C2C8D0]">{activePiece.sku}</span>
              <span aria-hidden="true">·</span>
              <span>{activePiece.silverPurity[locale]}</span>
              <span aria-hidden="true">·</span>
              <span className="font-data text-[#C2C8D0]">{activePiece.weightGrams} g</span>
            </div>

            <h1 className="font-display mt-3 text-3xl font-semibold leading-tight text-[#F0F2F5] sm:text-4xl">
              {activePiece.title[locale]}
            </h1>

            <p className="mt-1.5 text-sm font-medium text-[#C9A661]">
              {activePiece.subtitle[locale]}
            </p>

            <div className="mt-4 border-b border-[#2D3138] pb-4">
              <span className="font-data text-2xl font-medium text-[#DFC080]">
                {formatMad(activePiece.priceMad, locale)}
              </span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#C2C8D0]">
              {activePiece.description[locale]}
            </p>

            {/* Specifications List */}
            <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-[#2D3138] pt-4 text-xs">
              <div>
                <dt className="text-[#8E95A0]">{t.specsDimensions}</dt>
                <dd className="mt-0.5 font-medium text-[#F0F2F5]">
                  {activePiece.dimensionsSummary[locale]}
                </dd>
              </div>
              <div>
                <dt className="text-[#8E95A0]">{t.specsOrigin}</dt>
                <dd className="mt-0.5 font-medium text-[#F0F2F5]">
                  {activePiece.origin[locale]}
                </dd>
              </div>
            </dl>

            {/* Applied Size Module */}
            <div className="mt-6 border border-[#2D3138] bg-[#1B1D22] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold tracking-wide text-[#F0F2F5]">
                  {t.appliedSizeHeading}
                </span>
                {currentApplied && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#DFC080]">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.sizeConfirmedBadge}</span>
                  </span>
                )}
              </div>

              {currentApplied ? (
                <div className="mt-2.5 space-y-1.5">
                  <p className="font-data text-sm font-medium text-[#F0F2F5]">
                    {formatAppliedSummary(currentApplied, locale)}
                  </p>
                  {currentApplied.category === 'ring' ? (
                    <p className="text-xs text-[#C2C8D0]">
                      {t.statCircumference}:{' '}
                      <span className="font-data text-[#F0F2F5]">
                        {currentApplied.circumferenceMm.toFixed(1)} mm
                      </span>
                      <span aria-hidden="true"> · </span>
                      {t.statMaFr}:{' '}
                      <span className="font-data text-[#F0F2F5]">{currentApplied.maFr}</span>
                      {currentApplied.isWideBand && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span className="text-[#DFC080]">{t.bandWideAmazigh}</span>
                        </>
                      )}
                    </p>
                  ) : (
                    <p className="text-xs text-[#C2C8D0]">
                      {t.wristCircumferenceLabel}:{' '}
                      <span className="font-data text-[#F0F2F5]">
                        {currentApplied.wristMm} mm
                      </span>
                      <span aria-hidden="true"> · </span>
                      <span className="text-[#DFC080]">
                        {t.fitOptions[currentApplied.fitPreference].label}
                      </span>
                    </p>
                  )}
                </div>
              ) : (
                <p className="mt-2 text-xs leading-relaxed text-[#A7ADB7]">
                  {t.noSizeSelected}
                </p>
              )}
            </div>
          </div>

          {/* Primary Actions */}
          <div className="mt-6 space-y-3">
            <button
              type="button"
              onClick={() => onOpenSizeGuide(activePiece.category)}
              className="cursor-pointer flex w-full items-center justify-center gap-2 border border-[#C9A661] bg-[#C9A661] px-5 py-3 text-sm font-semibold text-[#0B0C0E] transition-colors hover:bg-[#DFC080] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DFC080]"
            >
              <Ruler className="h-4 w-4 text-[#0B0C0E]" aria-hidden="true" />
              <span>{currentApplied ? t.adjustSizeCta : t.launchSizeGuideCta}</span>
            </button>

            <button
              type="button"
              onClick={handleReserve}
              className="cursor-pointer flex w-full items-center justify-center gap-2 border border-[#8E95A0]/60 bg-[#1B1D22] px-5 py-3 text-sm font-medium text-[#F0F2F5] transition-colors hover:border-[#C9A661] hover:text-[#DFC080] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A661]"
            >
              <SlidersHorizontal className="h-4 w-4 text-[#C9A661]" aria-hidden="true" />
              <span>{t.reservePieceCta}</span>
            </button>

            {justAddedId === activePiece.id && (
              <p className="flex items-center justify-center gap-1.5 text-xs font-medium text-[#DFC080]">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.addedToBagMessage}</span>
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Craftsmanship & Artisanal Precision Section */}
      <section id="craftsmanship" className="mt-16 border-t border-[#2D3138] pt-12">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="text-xs font-medium tracking-wide text-[#DFC080]">
              {t.craftSectionEyebrow}
            </p>
            <h2 className="font-display mt-2 text-3xl font-semibold text-[#F0F2F5] sm:text-4xl">
              {t.craftSectionTitle}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#C2C8D0]">
              {activePiece.craftsmanshipNote[locale]}
            </p>

            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
              {t.craftCards.map((card) => (
                <div key={card.title} className="border-t border-[#2D3138] pt-4">
                  <h3 className="text-sm font-semibold text-[#F0F2F5]">{card.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#A7ADB7]">
                    {card.body}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="h-full border border-[#2D3138] bg-[#131518] p-3">
              {!imageFailed['atelier-craft'] ? (
                <img
                  src={ATELIER_CRAFT_IMAGE}
                  alt={t.craftSectionTitle}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setImageFailed((prev) => ({ ...prev, 'atelier-craft': true }))
                  }
                  className="aspect-[4/3] h-full w-full object-cover"
                />
              ) : (
                <div className="flex aspect-[4/3] h-full w-full items-center justify-center bg-[#131518] p-6 text-center text-sm text-[#DFC080]">
                  {t.craftSectionTitle}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Best Sellers Section */}
      <section id="best-sellers" className="mt-16 border-t border-[#2D3138] pt-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium tracking-wide text-[#DFC080]">
              {t.bestSellersEyebrow}
            </p>
            <h2 className="font-display mt-2 text-3xl font-semibold text-[#F0F2F5] sm:text-4xl">
              {t.bestSellersTitle}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#C2C8D0]">
              {t.bestSellersSubtitle}
            </p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {BEST_SELLER_PIECES.map(({ piece, rating, reviewCount }) => {
            const sized = appliedSizes[piece.id];
            return (
              <article
                key={piece.id}
                className="flex flex-col justify-between border border-[#2D3138] bg-[#131518] transition-transform duration-150 hover:-translate-y-0.5"
              >
                <div>
                  <div className="border-b border-[#2D3138] bg-[#0B0C0E] p-3">
                    <img
                      src={piece.imagePath}
                      alt={piece.title[locale]}
                      referrerPolicy="no-referrer"
                      className="aspect-[4/3] w-full object-cover"
                    />
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#A7ADB7]">
                      <span className="font-data text-[#C2C8D0]">{piece.sku}</span>
                      <span className="inline-flex items-center gap-1 font-data text-[#DFC080]">
                        <Star className="h-3 w-3 fill-[#C9A661] text-[#C9A661]" aria-hidden="true" />
                        <span>{rating}</span>
                        <span className="text-[#8E95A0]">
                          ({reviewCount} {t.bestSellerReviewsLabel})
                        </span>
                      </span>
                    </div>

                    <h3 className="font-display mt-2 text-xl font-semibold text-[#F0F2F5]">
                      {piece.title[locale]}
                    </h3>
                    <p className="mt-1 text-xs text-[#C2C8D0]">
                      {piece.silverPurity[locale]}
                    </p>

                    <div className="mt-3 flex items-baseline justify-between gap-2">
                      <span className="font-data text-base font-semibold text-[#DFC080]">
                        {formatMad(piece.priceMad, locale)}
                      </span>
                      {sized && (
                        <span className="font-data text-[11px] text-[#C2C8D0]">
                          {sized.category === 'ring'
                            ? `${sized.recommendedDiameterMm.toFixed(2)} mm`
                            : `${sized.innerDiameterMm.toFixed(1)} mm Ø`}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 border-t border-[#2D3138] p-4">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectPiece(piece.category);
                      onOpenSizeGuide(piece.category);
                    }}
                    className="cursor-pointer whitespace-nowrap border border-[#2D3138] bg-[#1B1D22] px-3 py-2 text-xs font-medium text-[#F0F2F5] transition-colors hover:border-[#C9A661]"
                  >
                    {t.bestSellerMeasureBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBestSellerQuickAdd(piece)}
                    className="cursor-pointer whitespace-nowrap border border-[#C9A661] bg-[#C9A661] px-3 py-2 text-xs font-semibold text-[#0B0C0E] transition-colors hover:bg-[#DFC080]"
                  >
                    {justAddedId === piece.id ? t.sizeConfirmedBadge : t.bestSellerAddBtn}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Contact Us Section */}
      <section id="contact" className="mt-16 border-t border-[#2D3138] pt-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Atelier Concierge Details */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="text-xs font-medium tracking-wide text-[#DFC080]">
                {t.contactEyebrow}
              </p>
              <h2 className="font-display mt-2 text-3xl font-semibold text-[#F0F2F5] sm:text-4xl">
                {t.contactTitle}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#C2C8D0]">
                {t.contactSubtitle}
              </p>

              <dl className="mt-8 space-y-4 border-t border-[#2D3138] pt-6 text-xs">
                <div className="flex items-start gap-3">
                  <span className="apple-glass-squircle flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px]" aria-hidden="true">
                    <MapPin className="h-4 w-4 text-[#DFC080]" aria-hidden="true" />
                  </span>
                  <div>
                    <dt className="text-[#8E95A0]">{t.contactWorkshopLabel}</dt>
                    <dd className="mt-0.5 font-medium text-[#F0F2F5]">
                      {t.contactWorkshopValue}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="apple-glass-squircle flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px]" aria-hidden="true">
                    <MapPin className="h-4 w-4 text-[#DFC080]" aria-hidden="true" />
                  </span>
                  <div>
                    <dt className="text-[#8E95A0]">{t.contactSalonLabel}</dt>
                    <dd className="mt-0.5 font-medium text-[#F0F2F5]">
                      {t.contactSalonValue}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="apple-glass-squircle flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px]" aria-hidden="true">
                    <Mail className="h-4 w-4 text-[#DFC080]" aria-hidden="true" />
                  </span>
                  <div>
                    <dt className="text-[#8E95A0]">{t.contactEmailLabel}</dt>
                    <dd className="font-data mt-0.5 font-medium text-[#DFC080]">
                      concierge@tazrzit.ma
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="apple-glass-squircle flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px]" aria-hidden="true">
                    <Clock className="h-4 w-4 text-[#DFC080]" aria-hidden="true" />
                  </span>
                  <div>
                    <dt className="text-[#8E95A0]">{t.contactHoursLabel}</dt>
                    <dd className="mt-0.5 font-medium text-[#F0F2F5]">
                      {t.contactHoursValue}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="apple-glass-squircle flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px]" aria-hidden="true">
                    <WhatsAppIcon variant="silver" className="h-4 w-4 shrink-0" />
                  </span>
                  <div>
                    <dt className="text-[#8E95A0]">{t.whatsappLabel}</dt>
                    <dd className="mt-0.5">
                      <a
                        href={`https://wa.me/212528860000?text=${encodeURIComponent(
                          `${t.whatsappGreeting} ${activePiece.title[locale]}`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-[#DFC080] underline-offset-4 hover:underline"
                      >
                        {t.whatsappOpenChat}
                      </a>
                    </dd>
                  </div>
                </div>
              </dl>
            </div>
          </div>

          {/* Right: Interactive Inquiry Form */}
          <div className="border border-[#2D3138] bg-[#131518] p-6 sm:p-8 lg:col-span-7">
            {contactSubmitted ? (
              <div className="flex h-full flex-col justify-center py-6">
                <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#DFC080]">
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>{t.contactSuccessTitle}</span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#C2C8D0]">
                  {t.contactSuccessBody}
                </p>
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => {
                      setContactSubmitted(false);
                      setContactMessage('');
                    }}
                    className="cursor-pointer border border-[#2D3138] bg-[#1B1D22] px-4 py-2.5 text-xs font-medium text-[#F0F2F5] transition-colors hover:border-[#C9A661]"
                  >
                    {t.contactReset}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-medium text-[#C2C8D0]"
                    >
                      {t.contactFormName}
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      className="mt-1.5 w-full border border-[#2D3138] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-[#F0F2F5] focus:border-[#C9A661] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-medium text-[#C2C8D0]"
                    >
                      {t.contactFormEmail}
                    </label>
                    <input
                      id="contact-email"
                      type="text"
                      required
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      className="mt-1.5 w-full border border-[#2D3138] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-[#F0F2F5] focus:border-[#C9A661] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-topic"
                    className="block text-xs font-medium text-[#C2C8D0]"
                  >
                    {t.contactFormTopic}
                  </label>
                  <select
                    id="contact-topic"
                    value={contactTopicIdx}
                    onChange={(e) => setContactTopicIdx(Number(e.target.value))}
                    className="mt-1.5 w-full border border-[#2D3138] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-[#F0F2F5] focus:border-[#C9A661] focus:outline-none"
                  >
                    {t.contactTopics.map((topic, idx) => (
                      <option key={topic} value={idx}>
                        {topic}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-medium text-[#C2C8D0]"
                  >
                    {t.contactFormMessage}
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    placeholder={t.contactFormMessagePlaceholder}
                    className="mt-1.5 w-full border border-[#2D3138] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-[#F0F2F5] placeholder:text-[#8E95A0] focus:border-[#C9A661] focus:outline-none"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="cursor-pointer inline-flex items-center justify-center gap-2 border border-[#C9A661] bg-[#C9A661] px-6 py-3 text-xs font-semibold tracking-wider text-[#0B0C0E] uppercase transition-colors hover:bg-[#DFC080] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DFC080]"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.contactSubmit}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Quiet Editorial Footer */}
      <footer className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-[#2D3138] pt-6 text-xs text-[#8E95A0]">
        <span>{t.footerNote}</span>
        <span className="text-[#C2C8D0]">{t.footerAtelier}</span>
      </footer>
    </main>
  );
};
