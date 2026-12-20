export type Locale = 'en' | 'fr' | 'ar' | 'zgh';

export type JewelryCategory = 'ring' | 'bracelet';

export type RingInputMode = 'diameter' | 'circumference';

export type AmazighRingTier = 'petite' | 'standard' | 'statement' | 'ceremonial';

export interface RingSizeEntry {
  id: string;
  diameterMm: number;
  circumferenceMm: number;
  us: string;
  uk: string;
  maFr: string;
  amazighTier: AmazighRingTier;
}

export type FitPreference = 'snug' | 'classic' | 'relaxed';

export type BraceletStyle = 'open-cuff' | 'hinged-bangle';

export type AmazighBraceletTier = 'petite' | 'standard' | 'ceremonial';

export interface BraceletTierSpec {
  id: AmazighBraceletTier;
  innerDiameterMinMm: number;
  innerDiameterMaxMm: number;
  wristMinMm: number;
  wristMaxMm: number;
  recommendedGapMm: number;
  typicalWidthMm: string;
  typicalWeightGrams: string;
  usEquivalent: string;
}

export interface AppliedRingSize {
  category: 'ring';
  measuredDiameterMm: number;
  recommendedDiameterMm: number;
  circumferenceMm: number;
  us: string;
  uk: string;
  maFr: string;
  amazighTier: AmazighRingTier;
  isWideBand: boolean;
}

export interface AppliedBraceletSize {
  category: 'bracelet';
  wristMm: number;
  fitPreference: FitPreference;
  style: BraceletStyle;
  innerDiameterMm: number;
  innerCircumferenceMm: number;
  cuffOpeningGapMm: number;
  amazighTier: AmazighBraceletTier;
}

export type AppliedSizeSelection = AppliedRingSize | AppliedBraceletSize;

export interface LocalizedText {
  en: string;
  fr: string;
  ar: string;
  zgh: string;
}

export interface JewelryPiece {
  id: string;
  sku: string;
  category: JewelryCategory;
  title: LocalizedText;
  subtitle: LocalizedText;
  description: LocalizedText;
  priceMad: number;
  silverPurity: LocalizedText;
  weightGrams: number;
  dimensionsSummary: LocalizedText;
  origin: LocalizedText;
  craftsmanshipNote: LocalizedText;
  imagePath: string;
  defaultWideBand?: boolean;
}

export interface BagItem {
  pieceId: string;
  sku: string;
  title: LocalizedText;
  priceMad: number;
  imagePath: string;
  sizeSummary: string;
  quantity: number;
}
