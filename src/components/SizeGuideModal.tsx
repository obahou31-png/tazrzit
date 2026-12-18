import React, { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { computeBraceletMetrics, getRecommendedWideBandEntry } from '../data/sizingData';
import { TRANSLATIONS } from '../data/translations';
import {
  AppliedSizeSelection,
  BraceletStyle,
  FitPreference,
  JewelryCategory,
  Locale,
} from '../types/sizing';
import { BraceletSizerPanel, BraceletSubTab } from './BraceletSizerPanel';
import { BrandLogo } from './BrandLogo';
import { RingSizerPanel, RingSubTab } from './RingSizerPanel';

interface SizeGuideModalProps {
  isOpen: boolean;
  locale: Locale;
  initialCategory: JewelryCategory;
  pxPerMm: number;
  onChangePxPerMm: (ratio: number) => void;
  onResetCalibration: () => void;
  onClose: () => void;
  onApplySize: (selection: AppliedSizeSelection) => void;
}

export const SizeGuideModal: React.FC<SizeGuideModalProps> = ({
  isOpen,
  locale,
  initialCategory,
  pxPerMm,
  onChangePxPerMm,
  onResetCalibration,
  onClose,
  onApplySize,
}) => {
  const t = TRANSLATIONS[locale];

  const [mode, setMode] = useState<JewelryCategory>(initialCategory);
  const [ringTab, setRingTab] = useState<RingSubTab>('converter');
  const [braceletTab, setBraceletTab] = useState<BraceletSubTab>('calculator');

  // Ring state
  const [measuredDiameterMm, setMeasuredDiameterMm] = useState<number>(17.32);
  const [isWideBand, setIsWideBand] = useState<boolean>(true);

  // Bracelet state
  const [wristMm, setWristMm] = useState<number>(168);
  const [fitPreference, setFitPreference] = useState<FitPreference>('classic');
  const [braceletStyle, setBraceletStyle] = useState<BraceletStyle>('open-cuff');
  const [cuffGapMm, setCuffGapMm] = useState<number>(27);

  useEffect(() => {
    if (isOpen) {
      setMode(initialCategory);
    }
  }, [isOpen, initialCategory]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const recommendedRing = getRecommendedWideBandEntry(measuredDiameterMm, isWideBand);
  const braceletMetrics = computeBraceletMetrics(
    wristMm,
    fitPreference,
    braceletStyle,
    cuffGapMm
  );

  const footerSummary =
    mode === 'ring'
      ? `${recommendedRing.diameterMm.toFixed(2)} mm · US ${recommendedRing.us} · UK ${recommendedRing.uk} · ${t.ringTiers[recommendedRing.amazighTier].label}`
      : `${braceletMetrics.innerDiameterMm.toFixed(1)} mm Ø · ${braceletMetrics.innerCircumferenceMm.toFixed(0)} mm · ${t.braceletTiers[braceletMetrics.amazighTier].label}`;

  const handleApply = () => {
    if (mode === 'ring') {
      onApplySize({
        category: 'ring',
        measuredDiameterMm,
        recommendedDiameterMm: recommendedRing.diameterMm,
        circumferenceMm: recommendedRing.circumferenceMm,
        us: recommendedRing.us,
        uk: recommendedRing.uk,
        maFr: recommendedRing.maFr,
        amazighTier: recommendedRing.amazighTier,
        isWideBand,
      });
    } else {
      onApplySize({
        category: 'bracelet',
        wristMm,
        fitPreference,
        style: braceletStyle,
        innerDiameterMm: braceletMetrics.innerDiameterMm,
        innerCircumferenceMm: braceletMetrics.innerCircumferenceMm,
        cuffOpeningGapMm: braceletMetrics.effectiveGapMm,
        amazighTier: braceletMetrics.amazighTier,
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0C0E]/80 p-3 backdrop-blur-[2px] sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tazrzit-size-guide-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col border border-[#C9A661]/55 bg-[#131518] text-[#F0F2F5] shadow-2xl">
        {/* Seamless Dark Obsidian Modal Header */}
        <div className="border-b border-[#2D3138] bg-[#111215] px-5 py-4 text-[#F0F2F5] sm:px-7 sm:py-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="hidden sm:block shrink-0">
                <BrandLogo alt={t.brand} size="modal" />
              </div>
              <div>
                <h2
                  id="tazrzit-size-guide-title"
                  className="font-display text-2xl font-semibold text-[#F0F2F5] sm:text-3xl"
                >
                  {t.modalTitle}
                </h2>
                <p className="mt-1 text-xs text-[#C2C8D0]">{t.modalSubtitle}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.closeLabel}
              className="cursor-pointer flex h-10 w-10 shrink-0 items-center justify-center border border-[#2D3138] text-[#C2C8D0] transition-colors hover:border-[#C9A661] hover:text-[#F0F2F5]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Ring vs Bracelet Mode Switcher */}
          <div
            role="tablist"
            aria-label={t.modalTitle}
            className="mt-4 inline-flex border border-[#2D3138] bg-[#0B0C0E] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'ring'}
              onClick={() => setMode('ring')}
              className={`cursor-pointer whitespace-nowrap px-4 py-2 text-xs font-semibold transition-colors ${
                mode === 'ring'
                  ? 'bg-[#C9A661] text-[#0B0C0E]'
                  : 'text-[#C2C8D0] hover:text-[#F0F2F5]'
              }`}
            >
              {t.modeRings}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'bracelet'}
              onClick={() => setMode('bracelet')}
              className={`cursor-pointer whitespace-nowrap px-4 py-2 text-xs font-semibold transition-colors ${
                mode === 'bracelet'
                  ? 'bg-[#C9A661] text-[#0B0C0E]'
                  : 'text-[#C2C8D0] hover:text-[#F0F2F5]'
              }`}
            >
              {t.modeBracelets}
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto bg-[#0B0C0E] px-5 py-6 sm:px-7">
          {mode === 'ring' ? (
            <RingSizerPanel
              locale={locale}
              activeTab={ringTab}
              onChangeTab={setRingTab}
              measuredDiameterMm={measuredDiameterMm}
              onChangeDiameterMm={setMeasuredDiameterMm}
              isWideBand={isWideBand}
              onChangeWideBand={setIsWideBand}
              pxPerMm={pxPerMm}
              onChangePxPerMm={onChangePxPerMm}
              onResetCalibration={onResetCalibration}
            />
          ) : (
            <BraceletSizerPanel
              locale={locale}
              activeTab={braceletTab}
              onChangeTab={setBraceletTab}
              wristMm={wristMm}
              onChangeWristMm={setWristMm}
              fitPreference={fitPreference}
              onChangeFitPreference={setFitPreference}
              style={braceletStyle}
              onChangeStyle={setBraceletStyle}
              cuffGapMm={cuffGapMm}
              onChangeCuffGapMm={setCuffGapMm}
            />
          )}
        </div>

        {/* Sticky Modal Footer: Apply Size Directly to Product */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#2D3138] bg-[#131518] px-5 py-4 sm:px-7">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-[#DFC080]">
              {t.selectedSummaryPrefix}
            </p>
            <p className="font-data truncate text-xs font-semibold text-[#F0F2F5] sm:text-sm">
              {footerSummary}
            </p>
          </div>

          <button
            type="button"
            onClick={handleApply}
            className="cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0 border border-[#C9A661] bg-[#C9A661] px-5 py-3 text-xs font-semibold tracking-wide text-[#0B0C0E] uppercase transition-colors hover:bg-[#DFC080] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DFC080]"
          >
            <Check className="h-4 w-4 text-[#0B0C0E]" aria-hidden="true" />
            <span>{t.applySizeCta}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
