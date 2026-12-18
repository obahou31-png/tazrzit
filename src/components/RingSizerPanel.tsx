import React, { useEffect, useState } from 'react';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import {
  findClosestRingByCircumference,
  findClosestRingByDiameter,
  getRecommendedWideBandEntry,
  RING_SIZE_CHART,
} from '../data/sizingData';
import { TRANSLATIONS } from '../data/translations';
import { Locale, RingInputMode, RingSizeEntry } from '../types/sizing';

export type RingSubTab = 'converter' | 'sizer' | 'measure';

interface RingSizerPanelProps {
  locale: Locale;
  activeTab: RingSubTab;
  onChangeTab: (tab: RingSubTab) => void;
  measuredDiameterMm: number;
  onChangeDiameterMm: (mm: number) => void;
  isWideBand: boolean;
  onChangeWideBand: (wide: boolean) => void;
  pxPerMm: number;
  onChangePxPerMm: (ratio: number) => void;
  onResetCalibration: () => void;
}

export const RingSizerPanel: React.FC<RingSizerPanelProps> = ({
  locale,
  activeTab,
  onChangeTab,
  measuredDiameterMm,
  onChangeDiameterMm,
  isWideBand,
  onChangeWideBand,
  pxPerMm,
  onChangePxPerMm,
  onResetCalibration,
}) => {
  const t = TRANSLATIONS[locale];
  const [inputMode, setInputMode] = useState<RingInputMode>('diameter');

  const measuredEntry: RingSizeEntry = findClosestRingByDiameter(measuredDiameterMm);
  const recommendedEntry: RingSizeEntry = getRecommendedWideBandEntry(
    measuredDiameterMm,
    isWideBand
  );

  const displayedInputVal =
    inputMode === 'diameter'
      ? measuredDiameterMm.toFixed(2)
      : (measuredDiameterMm * Math.PI).toFixed(1);

  const [draftInput, setDraftInput] = useState<string>(displayedInputVal);

  useEffect(() => {
    setDraftInput(displayedInputVal);
  }, [displayedInputVal]);

  const commitDraftInput = (raw: string) => {
    const parsed = parseFloat(raw.replace(',', '.'));
    if (Number.isNaN(parsed)) {
      setDraftInput(displayedInputVal);
      return;
    }
    if (inputMode === 'diameter') {
      const clamped = Math.min(21.79, Math.max(14.07, parsed));
      onChangeDiameterMm(Number(clamped.toFixed(2)));
    } else {
      const clampedCirc = Math.min(68.46, Math.max(44.2, parsed));
      const nextDia = clampedCirc / Math.PI;
      onChangeDiameterMm(Number(Math.min(21.79, Math.max(14.07, nextDia)).toFixed(2)));
    }
  };

  const stepChartIndex = (delta: number) => {
    const currentIdx = RING_SIZE_CHART.findIndex((r) => r.id === measuredEntry.id);
    const nextIdx = Math.min(
      RING_SIZE_CHART.length - 1,
      Math.max(0, (currentIdx === -1 ? 6 : currentIdx) + delta)
    );
    onChangeDiameterMm(RING_SIZE_CHART[nextIdx].diameterMm);
  };

  const cardWidthPx = Math.round(85.6 * pxPerMm);
  const cardHeightPx = Math.round(53.98 * pxPerMm);
  const ringInnerPx = recommendedEntry.diameterMm * pxPerMm;
  const bandVisualStrokePx = isWideBand
    ? Math.max(4, pxPerMm * 1.45)
    : Math.max(2.5, pxPerMm * 0.75);

  return (
    <div className="space-y-6">
      {/* Sub-Tabs */}
      <div
        role="tablist"
        aria-label={t.modeRings}
        className="flex flex-wrap items-center gap-1 border border-[#2D3138] bg-[#131518] p-1"
      >
        {(
          [
            { id: 'converter', label: t.tabConverter },
            { id: 'sizer', label: t.tabScreenSizer },
            { id: 'measure', label: t.tabMeasureGuide },
          ] as Array<{ id: RingSubTab; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => onChangeTab(tab.id)}
            className={`cursor-pointer flex-1 whitespace-nowrap px-3 py-2 text-xs font-medium transition-colors ${
              activeTab === tab.id
                ? 'bg-[#F0F2F5] text-[#0B0C0E] font-semibold'
                : 'text-[#C2C8D0] hover:text-[#F0F2F5]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: MILLIMETER CONVERTER & MATRIX */}
      {activeTab === 'converter' && (
        <div className="space-y-6">
          {/* Controls Card */}
          <div className="border border-[#2D3138] bg-[#131518] p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              {/* Diameter vs Circumference Switch */}
              <div className="inline-flex border border-[#2D3138] bg-[#0B0C0E] p-1">
                <button
                  type="button"
                  onClick={() => setInputMode('diameter')}
                  className={`cursor-pointer whitespace-nowrap px-3 py-1.5 text-xs font-medium transition-colors ${
                    inputMode === 'diameter'
                      ? 'bg-[#C9A661] text-[#0B0C0E] font-semibold'
                      : 'text-[#C2C8D0] hover:text-[#F0F2F5]'
                  }`}
                >
                  {t.inputByDiameter}
                </button>
                <button
                  type="button"
                  onClick={() => setInputMode('circumference')}
                  className={`cursor-pointer whitespace-nowrap px-3 py-1.5 text-xs font-medium transition-colors ${
                    inputMode === 'circumference'
                      ? 'bg-[#C9A661] text-[#0B0C0E] font-semibold'
                      : 'text-[#C2C8D0] hover:text-[#F0F2F5]'
                  }`}
                >
                  {t.inputByCircumference}
                </button>
              </div>

              {/* Numeric Input + Stepper */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => stepChartIndex(-1)}
                  aria-label={t.decreaseSize}
                  className="cursor-pointer flex h-9 w-9 items-center justify-center border border-[#2D3138] bg-[#1B1D22] text-[#F0F2F5] transition-colors hover:border-[#C9A661]"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <div className="flex items-center border border-[#2D3138] bg-[#0B0C0E] px-3 py-1.5">
                  <input
                    type="text"
                    inputMode="decimal"
                    aria-label={
                      inputMode === 'diameter' ? t.inputByDiameter : t.inputByCircumference
                    }
                    value={draftInput}
                    onChange={(e) => setDraftInput(e.target.value)}
                    onBlur={(e) => commitDraftInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') commitDraftInput(draftInput);
                    }}
                    className="font-data w-16 bg-transparent text-center text-sm font-medium text-[#F0F2F5] focus:outline-none"
                  />
                  <span className="font-data text-xs text-[#DFC080]">mm</span>
                </div>
                <button
                  type="button"
                  onClick={() => stepChartIndex(1)}
                  aria-label={t.increaseSize}
                  className="cursor-pointer flex h-9 w-9 items-center justify-center border border-[#2D3138] bg-[#1B1D22] text-[#F0F2F5] transition-colors hover:border-[#C9A661]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Slider */}
            <div className="mt-5">
              {inputMode === 'diameter' ? (
                <input
                  type="range"
                  min={14.07}
                  max={21.79}
                  step={0.01}
                  value={measuredDiameterMm}
                  aria-label={t.inputByDiameter}
                  onChange={(e) => onChangeDiameterMm(parseFloat(e.target.value))}
                  className="tazrzit-slider"
                />
              ) : (
                <input
                  type="range"
                  min={44.2}
                  max={68.46}
                  step={0.1}
                  value={Number((measuredDiameterMm * Math.PI).toFixed(1))}
                  aria-label={t.inputByCircumference}
                  onChange={(e) => {
                    const circ = parseFloat(e.target.value);
                    const matched = findClosestRingByCircumference(circ);
                    const rawDia = Number((circ / Math.PI).toFixed(2));
                    onChangeDiameterMm(
                      Math.min(21.79, Math.max(14.07, rawDia || matched.diameterMm))
                    );
                  }}
                  className="tazrzit-slider"
                />
              )}
              <div className="font-data mt-2 flex justify-between text-[11px] text-[#8E95A0]">
                <span>{inputMode === 'diameter' ? '14.07 mm' : '44.2 mm'}</span>
                <span>{inputMode === 'diameter' ? '17.73 mm' : '55.7 mm'}</span>
                <span>{inputMode === 'diameter' ? '21.79 mm' : '68.5 mm'}</span>
              </div>
            </div>

            {/* Band Width / Traditional Amazigh Compensation Toggle */}
            <div className="mt-5 border-t border-[#2D3138] pt-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[#F0F2F5]">
                    {t.bandWidthToggleLabel}
                  </p>
                  {isWideBand && (
                    <p className="mt-0.5 text-xs text-[#DFC080]">{t.wideBandNote}</p>
                  )}
                </div>
                <div className="inline-flex border border-[#2D3138] bg-[#0B0C0E] p-1">
                  <button
                    type="button"
                    onClick={() => onChangeWideBand(false)}
                    className={`cursor-pointer whitespace-nowrap px-3 py-1.5 text-xs font-medium transition-colors ${
                      !isWideBand
                        ? 'bg-[#F0F2F5] text-[#0B0C0E] font-semibold'
                        : 'text-[#C2C8D0] hover:text-[#F0F2F5]'
                    }`}
                  >
                    {t.bandSlender}
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeWideBand(true)}
                    className={`cursor-pointer whitespace-nowrap px-3 py-1.5 text-xs font-medium transition-colors ${
                      isWideBand
                        ? 'bg-[#C9A661] text-[#0B0C0E] font-semibold'
                        : 'text-[#C2C8D0] hover:text-[#F0F2F5]'
                    }`}
                  >
                    {t.bandWideAmazigh}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Wide Band Comparison Callout when active */}
          {isWideBand && measuredEntry.id !== recommendedEntry.id && (
            <div className="flex flex-wrap items-center justify-between gap-2 border border-[#C9A661] bg-[#1B1D22] px-4 py-3 text-xs text-[#F0F2F5]">
              <span>
                <strong className="font-semibold text-[#C2C8D0]">
                  {t.measuredFingerLabel}:
                </strong>{' '}
                <span className="font-data">
                  {measuredEntry.diameterMm.toFixed(2)} mm (US {measuredEntry.us})
                </span>
              </span>
              <span>
                <strong className="font-semibold text-[#DFC080]">
                  {t.recommendedOrderLabel}:
                </strong>{' '}
                <span className="font-data font-semibold">
                  {recommendedEntry.diameterMm.toFixed(2)} mm (US {recommendedEntry.us} · UK{' '}
                  {recommendedEntry.uk})
                </span>
              </span>
            </div>
          )}

          {/* 4-Column Standard Readout Grid */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="border border-[#2D3138] bg-[#131518] p-4">
              <p className="text-[11px] font-medium text-[#A7ADB7]">{t.statDiameter}</p>
              <p className="font-data mt-1.5 text-xl font-semibold text-[#F0F2F5]">
                {recommendedEntry.diameterMm.toFixed(2)} mm
              </p>
              <p className="font-data mt-1 text-[11px] text-[#DFC080]">
                {t.statCircumference}: {recommendedEntry.circumferenceMm.toFixed(1)} mm
              </p>
            </div>

            <div className="border border-[#2D3138] bg-[#131518] p-4">
              <p className="text-[11px] font-medium text-[#A7ADB7]">{t.statUs}</p>
              <p className="font-data mt-1.5 text-xl font-semibold text-[#F0F2F5]">
                US {recommendedEntry.us}
              </p>
              <p className="font-data mt-1 text-[11px] text-[#8E95A0]">
                {t.statMaFr}: {recommendedEntry.maFr}
              </p>
            </div>

            <div className="border border-[#2D3138] bg-[#131518] p-4">
              <p className="text-[11px] font-medium text-[#A7ADB7]">{t.statUk}</p>
              <p className="font-data mt-1.5 text-xl font-semibold text-[#F0F2F5]">
                UK {recommendedEntry.uk}
              </p>
              <p className="mt-1 text-[11px] text-[#8E95A0]">Commonwealth</p>
            </div>

            <div className="border border-[#C9A661]/60 bg-[#1B1D22] p-4 text-[#F0F2F5]">
              <p className="text-[11px] font-medium text-[#DFC080]">{t.statAmazigh}</p>
              <p className="font-display mt-1 text-lg font-semibold leading-snug text-[#F0F2F5]">
                {t.ringTiers[recommendedEntry.amazighTier].label}
              </p>
              <p className="mt-1 text-[11px] text-[#C2C8D0]">
                {t.ringTiers[recommendedEntry.amazighTier].note}
              </p>
            </div>
          </div>

          {/* Synchronized Conversion Matrix Table */}
          <div className="border border-[#2D3138] bg-[#131518]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2D3138] bg-[#1B1D22] px-4 py-3">
              <h3 className="text-xs font-semibold text-[#F0F2F5]">{t.ringChartTitle}</h3>
              <span className="text-[11px] text-[#A7ADB7]">{t.ringChartHint}</span>
            </div>
            <div className="max-h-60 overflow-y-auto">
              <table className="w-full border-collapse text-start text-xs">
                <thead className="sticky top-0 bg-[#1B1D22] text-[#C2C8D0]">
                  <tr>
                    <th className="px-3 py-2.5 text-start font-semibold">{t.statDiameter}</th>
                    <th className="px-3 py-2.5 text-start font-semibold">
                      {t.statCircumference}
                    </th>
                    <th className="px-3 py-2.5 text-start font-semibold">{t.statUs}</th>
                    <th className="px-3 py-2.5 text-start font-semibold">{t.statUk}</th>
                    <th className="px-3 py-2.5 text-start font-semibold">{t.statMaFr}</th>
                    <th className="px-3 py-2.5 text-start font-semibold">{t.statAmazigh}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2D3138]">
                  {RING_SIZE_CHART.map((row) => {
                    const isRecommended = row.id === recommendedEntry.id;
                    const isBase = isWideBand && row.id === measuredEntry.id && !isRecommended;
                    return (
                      <tr
                        key={row.id}
                        onClick={() => onChangeDiameterMm(row.diameterMm)}
                        className={`cursor-pointer transition-colors ${
                          isRecommended
                            ? 'bg-[#C9A661] text-[#0B0C0E] font-semibold'
                            : isBase
                              ? 'bg-[#1B1D22] text-[#DFC080]'
                              : 'text-[#C2C8D0] hover:bg-[#1B1D22]/80 hover:text-[#F0F2F5]'
                        }`}
                      >
                        <td className="font-data px-3 py-2 font-medium">
                          {row.diameterMm.toFixed(2)} mm
                        </td>
                        <td className="font-data px-3 py-2">
                          {row.circumferenceMm.toFixed(2)} mm
                        </td>
                        <td className="font-data px-3 py-2">{row.us}</td>
                        <td className="font-data px-3 py-2">{row.uk}</td>
                        <td className="font-data px-3 py-2">{row.maFr}</td>
                        <td className="px-3 py-2">
                          {t.ringTiers[row.amazighTier].label}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ON-SCREEN CALIBRATED RING SIZER */}
      {activeTab === 'sizer' && (
        <div className="space-y-6">
          {/* Step 1: Card Calibration */}
          <div className="border border-[#2D3138] bg-[#131518] p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold text-[#F0F2F5]">{t.calibrationTitle}</h3>
                <p className="mt-1 max-w-xl text-xs leading-relaxed text-[#C2C8D0]">
                  {t.calibrationInstructions}
                </p>
              </div>
              <button
                type="button"
                onClick={onResetCalibration}
                className="cursor-pointer inline-flex items-center gap-1.5 border border-[#2D3138] bg-[#1B1D22] px-3 py-1.5 text-xs font-medium text-[#F0F2F5] transition-colors hover:border-[#C9A661]"
              >
                <RotateCcw className="h-3 w-3 text-[#C9A661]" aria-hidden="true" />
                <span>{t.resetCalibration}</span>
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-4">
              <div className="min-w-[200px] flex-1">
                <input
                  type="range"
                  min={2.6}
                  max={5.6}
                  step={0.02}
                  value={pxPerMm}
                  aria-label={t.calibrationTitle}
                  onChange={(e) => onChangePxPerMm(parseFloat(e.target.value))}
                  className="tazrzit-slider"
                />
              </div>
              <span className="font-data text-xs text-[#DFC080]">
                {t.calibrationScaleLabel}: {pxPerMm.toFixed(2)} px/mm
              </span>
            </div>

            {/* Virtual ISO/IEC 7810 ID-1 Card (85.60 mm x 53.98 mm) */}
            <div className="mt-5 overflow-x-auto pb-2">
              <div
                style={{
                  width: `${cardWidthPx}px`,
                  height: `${cardHeightPx}px`,
                }}
                className="relative flex flex-col justify-between border-2 border-dashed border-[#C9A661] bg-[#1B1D22] p-3 transition-transform"
              >
                <div className="flex items-center justify-between text-[10px] font-medium text-[#F0F2F5]">
                  <span>{t.brand}</span>
                  <span className="font-data text-[#DFC080]">85.60 mm</span>
                </div>
                <div className="flex items-center justify-between border-t border-[#2D3138] pt-1.5">
                  <span className="text-[10px] text-[#C2C8D0]">
                    {t.calibrationCardLabel}
                  </span>
                  <span className="font-data text-[10px] text-[#F0F2F5]">
                    ↔ {cardWidthPx} px
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Step 2: Live Calibrated Concentric Ring Circle */}
          <div className="border border-[#2D3138] bg-[#131518] p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold text-[#F0F2F5]">{t.placeRingTitle}</h3>
                <p className="mt-1 max-w-xl text-xs leading-relaxed text-[#C2C8D0]">
                  {t.placeRingInstructions}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => stepChartIndex(-1)}
                  className="cursor-pointer inline-flex items-center gap-1 border border-[#2D3138] bg-[#1B1D22] px-3 py-1.5 text-xs font-medium text-[#F0F2F5] hover:border-[#C9A661]"
                >
                  <Minus className="h-3 w-3" />
                  <span>{t.decreaseSize}</span>
                </button>
                <button
                  type="button"
                  onClick={() => stepChartIndex(1)}
                  className="cursor-pointer inline-flex items-center gap-1 border border-[#2D3138] bg-[#1B1D22] px-3 py-1.5 text-xs font-medium text-[#F0F2F5] hover:border-[#C9A661]"
                >
                  <Plus className="h-3 w-3" />
                  <span>{t.increaseSize}</span>
                </button>
              </div>
            </div>

            <div className="mt-6 flex flex-col items-center justify-center border border-[#2D3138] bg-[#0B0C0E] px-4 py-8 text-[#F0F2F5]">
              <div
                style={{
                  width: `${Math.max(150, ringInnerPx + 56)}px`,
                  height: `${Math.max(150, ringInnerPx + 56)}px`,
                }}
                className="relative flex items-center justify-center"
              >
                <svg
                  width={Math.max(150, ringInnerPx + 56)}
                  height={Math.max(150, ringInnerPx + 56)}
                  className="overflow-visible"
                  aria-label={`${recommendedEntry.diameterMm.toFixed(2)} mm`}
                >
                  {/* Outer Silver Band Silhouette */}
                  <circle
                    cx="50%"
                    cy="50%"
                    r={ringInnerPx / 2 + bandVisualStrokePx / 2}
                    fill="none"
                    stroke="#C2C8D0"
                    strokeOpacity="0.35"
                    strokeWidth={bandVisualStrokePx}
                  />
                  {/* Exact Inner Diameter Calibration Circle */}
                  <circle
                    cx="50%"
                    cy="50%"
                    r={ringInnerPx / 2}
                    fill="none"
                    stroke="#DFC080"
                    strokeWidth="2"
                  />
                  {/* Inner Crosshair */}
                  <line
                    x1={`calc(50% - ${ringInnerPx / 2}px)`}
                    y1="50%"
                    x2={`calc(50% + ${ringInnerPx / 2}px)`}
                    y2="50%"
                    stroke="#F0F2F5"
                    strokeOpacity="0.55"
                    strokeDasharray="3 3"
                    strokeWidth="1"
                  />
                </svg>

                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-data text-xs font-semibold text-[#F0F2F5]">
                    {recommendedEntry.diameterMm.toFixed(2)} mm
                  </span>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-xs text-[#C2C8D0]">
                <span className="font-data text-[#DFC080]">US {recommendedEntry.us}</span>
                <span aria-hidden="true">·</span>
                <span className="font-data">UK {recommendedEntry.uk}</span>
                <span aria-hidden="true">·</span>
                <span className="font-data">
                  {t.statMaFr} {recommendedEntry.maFr}
                </span>
                <span aria-hidden="true">·</span>
                <span>{t.ringTiers[recommendedEntry.amazighTier].label}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: HOW TO MEASURE */}
      {activeTab === 'measure' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="border border-[#2D3138] bg-[#131518] p-5">
              <h3 className="font-display text-xl font-semibold text-[#F0F2F5]">
                {t.measureMethodStringTitle}
              </h3>
              <ol className="mt-4 space-y-3 text-xs leading-relaxed text-[#C2C8D0]">
                {t.measureMethodStringSteps.map((step, i) => (
                  <li key={step} className="flex gap-3">
                    <span className="font-data shrink-0 font-semibold text-[#DFC080]">
                      0{i + 1}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="border border-[#2D3138] bg-[#131518] p-5">
              <h3 className="font-display text-xl font-semibold text-[#F0F2F5]">
                {t.measureMethodExistingTitle}
              </h3>
              <ol className="mt-4 space-y-3 text-xs leading-relaxed text-[#C2C8D0]">
                {t.measureMethodExistingSteps.map((step, i) => (
                  <li key={step} className="flex gap-3">
                    <span className="font-data shrink-0 font-semibold text-[#DFC080]">
                      0{i + 1}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="border border-[#2D3138] bg-[#1B1D22] p-5">
            <h3 className="text-xs font-semibold tracking-wide text-[#DFC080]">
              {t.measureTipsTitle}
            </h3>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#C2C8D0]">
              {t.measureTips.map((tip) => (
                <li key={tip} className="flex gap-2">
                  <span className="text-[#C9A661]" aria-hidden="true">
                    ·
                  </span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
