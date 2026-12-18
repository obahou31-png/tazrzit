import React, { useEffect, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { BRACELET_TIERS, computeBraceletMetrics } from '../data/sizingData';
import { TRANSLATIONS } from '../data/translations';
import { BraceletStyle, FitPreference, Locale } from '../types/sizing';

export type BraceletSubTab = 'calculator' | 'cuff' | 'measure';

interface BraceletSizerPanelProps {
  locale: Locale;
  activeTab: BraceletSubTab;
  onChangeTab: (tab: BraceletSubTab) => void;
  wristMm: number;
  onChangeWristMm: (mm: number) => void;
  fitPreference: FitPreference;
  onChangeFitPreference: (fit: FitPreference) => void;
  style: BraceletStyle;
  onChangeStyle: (style: BraceletStyle) => void;
  cuffGapMm: number;
  onChangeCuffGapMm: (mm: number) => void;
}

export const BraceletSizerPanel: React.FC<BraceletSizerPanelProps> = ({
  locale,
  activeTab,
  onChangeTab,
  wristMm,
  onChangeWristMm,
  fitPreference,
  onChangeFitPreference,
  style,
  onChangeStyle,
  cuffGapMm,
  onChangeCuffGapMm,
}) => {
  const t = TRANSLATIONS[locale];
  const [draftWrist, setDraftWrist] = useState<string>(String(wristMm));

  useEffect(() => {
    setDraftWrist(String(wristMm));
  }, [wristMm]);

  const metrics = computeBraceletMetrics(wristMm, fitPreference, style, cuffGapMm);

  const commitWristInput = (raw: string) => {
    const parsed = parseFloat(raw.replace(',', '.'));
    if (Number.isNaN(parsed)) {
      setDraftWrist(String(wristMm));
      return;
    }
    const clamped = Math.round(Math.min(215, Math.max(130, parsed)));
    onChangeWristMm(clamped);
  };

  const rx = 52 + ((metrics.innerDiameterMm - 45) / 30) * 26;
  const ry = rx * 0.78;
  const gapAngleRad =
    style === 'hinged-bangle' ? 0 : Math.min(1.05, Math.max(0.32, cuffGapMm / 42));
  const startAngle = gapAngleRad / 2;
  const endAngle = Math.PI * 2 - gapAngleRad / 2;

  const polarPoint = (angle: number, radiusX: number, radiusY: number) => ({
    x: 130 + radiusX * Math.cos(angle),
    y: 100 + radiusY * Math.sin(angle),
  });

  const pStart = polarPoint(startAngle, rx, ry);
  const pEnd = polarPoint(endAngle, rx, ry);
  const cuffArcPath =
    style === 'hinged-bangle'
      ? `M ${130 + rx} 100 A ${rx} ${ry} 0 1 1 ${130 + rx} 99.9 Z`
      : `M ${pStart.x.toFixed(1)} ${pStart.y.toFixed(1)} A ${rx.toFixed(1)} ${ry.toFixed(1)} 0 1 1 ${pEnd.x.toFixed(1)} ${pEnd.y.toFixed(1)}`;

  return (
    <div className="space-y-6">
      {/* Sub-Tabs */}
      <div
        role="tablist"
        aria-label={t.modeBracelets}
        className="flex flex-wrap items-center gap-1 border border-[#2D3138] bg-[#131518] p-1"
      >
        {(
          [
            { id: 'calculator', label: t.tabWristCalculator },
            { id: 'cuff', label: t.tabCuffGuide },
            { id: 'measure', label: t.tabMeasureGuide },
          ] as Array<{ id: BraceletSubTab; label: string }>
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

      {/* TAB 1: WRIST & FIT CALCULATOR */}
      {activeTab === 'calculator' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Left Controls */}
            <div className="space-y-5 border border-[#2D3138] bg-[#131518] p-5 lg:col-span-7">
              {/* Wrist Circumference Slider */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="wrist-mm-input"
                    className="text-xs font-semibold text-[#F0F2F5]"
                  >
                    {t.wristCircumferenceLabel}
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onChangeWristMm(Math.max(130, wristMm - 1))}
                      aria-label={t.decreaseSize}
                      className="cursor-pointer flex h-8 w-8 items-center justify-center border border-[#2D3138] bg-[#1B1D22] text-[#F0F2F5] hover:border-[#C9A661]"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <div className="flex items-center border border-[#2D3138] bg-[#0B0C0E] px-2.5 py-1">
                      <input
                        id="wrist-mm-input"
                        type="text"
                        inputMode="numeric"
                        value={draftWrist}
                        onChange={(e) => setDraftWrist(e.target.value)}
                        onBlur={(e) => commitWristInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') commitWristInput(draftWrist);
                        }}
                        className="font-data w-12 bg-transparent text-center text-sm font-medium text-[#F0F2F5] focus:outline-none"
                      />
                      <span className="font-data text-xs text-[#DFC080]">mm</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onChangeWristMm(Math.min(215, wristMm + 1))}
                      aria-label={t.increaseSize}
                      className="cursor-pointer flex h-8 w-8 items-center justify-center border border-[#2D3138] bg-[#1B1D22] text-[#F0F2F5] hover:border-[#C9A661]"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>
                <div className="mt-3">
                  <input
                    type="range"
                    min={130}
                    max={215}
                    step={1}
                    value={wristMm}
                    aria-label={t.wristCircumferenceLabel}
                    onChange={(e) => onChangeWristMm(parseInt(e.target.value, 10))}
                    className="tazrzit-slider"
                  />
                  <div className="font-data mt-1.5 flex justify-between text-[11px] text-[#8E95A0]">
                    <span>130 mm</span>
                    <span>170 mm</span>
                    <span>215 mm</span>
                  </div>
                </div>
              </div>

              {/* Fit Preference */}
              <div className="border-t border-[#2D3138] pt-4">
                <p className="text-xs font-semibold text-[#F0F2F5]">{t.fitPreferenceLabel}</p>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {(['snug', 'classic', 'relaxed'] as FitPreference[]).map((fit) => (
                    <button
                      key={fit}
                      type="button"
                      onClick={() => onChangeFitPreference(fit)}
                      className={`cursor-pointer border p-3 text-start transition-colors ${
                        fitPreference === fit
                          ? 'border-[#C9A661] bg-[#C9A661] text-[#0B0C0E]'
                          : 'border-[#2D3138] bg-[#0B0C0E] text-[#F0F2F5] hover:border-[#8E95A0]'
                      }`}
                    >
                      <div className="text-xs font-semibold">{t.fitOptions[fit].label}</div>
                      <div
                        className={`mt-1 text-[11px] ${
                          fitPreference === fit ? 'text-[#0B0C0E]/80' : 'text-[#A7ADB7]'
                        }`}
                      >
                        {t.fitOptions[fit].desc}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Bracelet Construction & Gap */}
              <div className="border-t border-[#2D3138] pt-4">
                <p className="text-xs font-semibold text-[#F0F2F5]">{t.braceletStyleLabel}</p>
                <div className="mt-2 inline-flex w-full border border-[#2D3138] bg-[#0B0C0E] p-1">
                  <button
                    type="button"
                    onClick={() => onChangeStyle('open-cuff')}
                    className={`cursor-pointer flex-1 whitespace-nowrap px-3 py-1.5 text-xs font-medium transition-colors ${
                      style === 'open-cuff'
                        ? 'bg-[#F0F2F5] text-[#0B0C0E] font-semibold'
                        : 'text-[#C2C8D0] hover:text-[#F0F2F5]'
                    }`}
                  >
                    {t.styleOpenCuff}
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeStyle('hinged-bangle')}
                    className={`cursor-pointer flex-1 whitespace-nowrap px-3 py-1.5 text-xs font-medium transition-colors ${
                      style === 'hinged-bangle'
                        ? 'bg-[#F0F2F5] text-[#0B0C0E] font-semibold'
                        : 'text-[#C2C8D0] hover:text-[#F0F2F5]'
                    }`}
                  >
                    {t.styleHingedBangle}
                  </button>
                </div>

                {style === 'open-cuff' && (
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#F0F2F5]">{t.cuffOpeningLabel}</span>
                      <span className="font-data font-semibold text-[#DFC080]">
                        {cuffGapMm} mm
                      </span>
                    </div>
                    <input
                      type="range"
                      min={22}
                      max={34}
                      step={1}
                      value={cuffGapMm}
                      aria-label={t.cuffOpeningLabel}
                      onChange={(e) => onChangeCuffGapMm(parseInt(e.target.value, 10))}
                      className="tazrzit-slider mt-2"
                    />
                    <p className="mt-1.5 text-[11px] text-[#A7ADB7]">{t.cuffOpeningHint}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Right Live SVG Cuff Geometry */}
            <div className="flex flex-col justify-between border border-[#2D3138] bg-[#131518] p-5 text-[#F0F2F5] lg:col-span-5">
              <div>
                <p className="text-xs font-medium text-[#DFC080]">{t.braceletDiagramTitle}</p>
              </div>
              <div className="my-4 flex items-center justify-center bg-[#0B0C0E] py-2 border border-[#2D3138]">
                <svg
                  viewBox="0 0 260 200"
                  className="h-48 w-full max-w-[260px]"
                  aria-label={t.braceletDiagramTitle}
                >
                  {/* Inner wrist silhouette */}
                  <ellipse
                    cx="130"
                    cy="100"
                    rx={rx * 0.78}
                    ry={ry * 0.74}
                    fill="#C2C8D0"
                    fillOpacity="0.1"
                    stroke="#C2C8D0"
                    strokeOpacity="0.45"
                    strokeDasharray="3 3"
                    strokeWidth="1"
                  />
                  {/* Silver cuff arc */}
                  <path
                    d={cuffArcPath}
                    fill="none"
                    stroke="#C2C8D0"
                    strokeWidth="9"
                    strokeLinecap="round"
                  />
                  <path
                    d={cuffArcPath}
                    fill="none"
                    stroke="#DFC080"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  {/* Inner diameter horizontal indicator */}
                  <line
                    x1={130 - rx}
                    y1="100"
                    x2={130 + rx}
                    y2="100"
                    stroke="#C9A661"
                    strokeOpacity="0.65"
                    strokeDasharray="2 3"
                    strokeWidth="1"
                  />
                  <text
                    x="130"
                    y="93"
                    textAnchor="middle"
                    fill="#F0F2F5"
                    fontSize="11"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    Ø {metrics.innerDiameterMm.toFixed(1)} mm
                  </text>
                  {/* Cuff Gap annotation */}
                  {style === 'open-cuff' && (
                    <g>
                      <line
                        x1={pStart.x}
                        y1={pStart.y}
                        x2={pEnd.x}
                        y2={pEnd.y}
                        stroke="#DFC080"
                        strokeWidth="1.5"
                      />
                      <text
                        x={pStart.x + 14}
                        y="104"
                        fill="#DFC080"
                        fontSize="10"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        {cuffGapMm}mm
                      </text>
                    </g>
                  )}
                </svg>
              </div>
              <div className="border-t border-[#2D3138] pt-3 text-xs text-[#A7ADB7]">
                <span>{t.cuffWidthLabel}: </span>
                <span className="font-data text-[#F0F2F5]">
                  {metrics.tierSpec.typicalWidthMm}
                </span>
                <span aria-hidden="true"> · </span>
                <span className="font-data text-[#F0F2F5]">
                  {metrics.tierSpec.typicalWeightGrams}
                </span>
              </div>
            </div>
          </div>

          {/* 4-Column Readout Grid */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="border border-[#2D3138] bg-[#131518] p-4">
              <p className="text-[11px] font-medium text-[#A7ADB7]">
                {t.innerDiameterOut}
              </p>
              <p className="font-data mt-1.5 text-xl font-semibold text-[#F0F2F5]">
                {metrics.innerDiameterMm.toFixed(1)} mm
              </p>
              <p className="font-data mt-1 text-[11px] text-[#DFC080]">
                {metrics.tierSpec.usEquivalent}
              </p>
            </div>

            <div className="border border-[#2D3138] bg-[#131518] p-4">
              <p className="text-[11px] font-medium text-[#A7ADB7]">
                {t.innerCircumferenceOut}
              </p>
              <p className="font-data mt-1.5 text-xl font-semibold text-[#F0F2F5]">
                {metrics.innerCircumferenceMm.toFixed(0)} mm
              </p>
              <p className="font-data mt-1 text-[11px] text-[#8E95A0]">
                +{metrics.allowance} mm
              </p>
            </div>

            <div className="border border-[#2D3138] bg-[#131518] p-4">
              <p className="text-[11px] font-medium text-[#A7ADB7]">{t.cuffGapOut}</p>
              <p className="font-data mt-1.5 text-xl font-semibold text-[#F0F2F5]">
                {style === 'hinged-bangle' ? t.closedHingeValue : `${cuffGapMm} mm`}
              </p>
              <p className="mt-1 text-[11px] text-[#8E95A0]">
                {style === 'hinged-bangle' ? t.styleHingedBangle : t.styleOpenCuff}
              </p>
            </div>

            <div className="border border-[#C9A661]/60 bg-[#1B1D22] p-4 text-[#F0F2F5]">
              <p className="text-[11px] font-medium text-[#DFC080]">{t.amazighTierOut}</p>
              <p className="font-display mt-1 text-lg font-semibold leading-snug text-[#F0F2F5]">
                {t.braceletTiers[metrics.amazighTier].label}
              </p>
              <p className="mt-1 text-[11px] text-[#C2C8D0]">
                {t.braceletTiers[metrics.amazighTier].region}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CUFF OPENING & TRADITIONAL MOROCCAN TIERS */}
      {activeTab === 'cuff' && (
        <div className="space-y-5">
          <div className="border border-[#2D3138] bg-[#131518]">
            <div className="border-b border-[#2D3138] bg-[#1B1D22] px-4 py-3">
              <h3 className="text-xs font-semibold text-[#F0F2F5]">{t.braceletTableTitle}</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-start text-xs">
                <thead className="bg-[#1B1D22] text-[#C2C8D0]">
                  <tr>
                    <th className="px-4 py-2.5 text-start font-semibold">{t.colTier}</th>
                    <th className="px-4 py-2.5 text-start font-semibold">
                      {t.colInnerDiameter}
                    </th>
                    <th className="px-4 py-2.5 text-start font-semibold">{t.colWristRange}</th>
                    <th className="px-4 py-2.5 text-start font-semibold">{t.colGap}</th>
                    <th className="px-4 py-2.5 text-start font-semibold">
                      {t.colWidthWeight}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2D3138]">
                  {BRACELET_TIERS.map((tier) => {
                    const isActive = tier.id === metrics.amazighTier;
                    const midWrist = Math.round((tier.wristMinMm + tier.wristMaxMm) / 2);
                    return (
                      <tr
                        key={tier.id}
                        onClick={() => {
                          onChangeWristMm(midWrist);
                          onChangeCuffGapMm(tier.recommendedGapMm);
                        }}
                        className={`cursor-pointer transition-colors ${
                          isActive
                            ? 'bg-[#C9A661] text-[#0B0C0E] font-semibold'
                            : 'text-[#C2C8D0] hover:bg-[#1B1D22]/80 hover:text-[#F0F2F5]'
                        }`}
                      >
                        <td className="px-4 py-3 font-medium">
                          <div>{t.braceletTiers[tier.id].label}</div>
                          <div
                            className={`text-[11px] ${
                              isActive ? 'text-[#0B0C0E]/75' : 'text-[#8E95A0]'
                            }`}
                          >
                            {t.braceletTiers[tier.id].region}
                          </div>
                        </td>
                        <td className="font-data px-4 py-3">
                          {tier.innerDiameterMinMm}–{tier.innerDiameterMaxMm} mm
                        </td>
                        <td className="font-data px-4 py-3">
                          {tier.wristMinMm}–{tier.wristMaxMm} mm
                        </td>
                        <td className="font-data px-4 py-3">{tier.recommendedGapMm} mm</td>
                        <td className="font-data px-4 py-3">
                          {tier.typicalWidthMm} · {tier.typicalWeightGrams}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="border border-[#2D3138] bg-[#1B1D22] p-5">
            <h4 className="text-xs font-semibold text-[#DFC080]">{t.cuffOpeningLabel}</h4>
            <p className="mt-2 text-xs leading-relaxed text-[#C2C8D0]">
              {t.cuffOpeningHint}
            </p>
          </div>
        </div>
      )}

      {/* TAB 3: HOW TO MEASURE WRIST */}
      {activeTab === 'measure' && (
        <div className="space-y-4">
          <div className="border border-[#2D3138] bg-[#131518] p-5">
            <h3 className="font-display text-xl font-semibold text-[#F0F2F5]">
              {t.wristCircumferenceLabel}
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

          <div className="border border-[#2D3138] bg-[#1B1D22] p-5">
            <h3 className="text-xs font-semibold text-[#DFC080]">{t.measureTipsTitle}</h3>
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
