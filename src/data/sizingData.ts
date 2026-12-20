import {
  AmazighBraceletTier,
  BraceletStyle,
  BraceletTierSpec,
  FitPreference,
  JewelryPiece,
  Locale,
  RingSizeEntry,
} from '../types/sizing';
import { ZGH_PRODUCT_TRANSLATIONS } from './tamazightCatalog';

export const RING_SIZE_CHART: RingSizeEntry[] = [
  { id: 'r-3', diameterMm: 14.07, circumferenceMm: 44.20, us: '3', uk: 'F½', maFr: '44', amazighTier: 'petite' },
  { id: 'r-3.5', diameterMm: 14.47, circumferenceMm: 45.47, us: '3½', uk: 'G½', maFr: '45.5', amazighTier: 'petite' },
  { id: 'r-4', diameterMm: 14.88, circumferenceMm: 46.75, us: '4', uk: 'H½', maFr: '47', amazighTier: 'petite' },
  { id: 'r-4.5', diameterMm: 15.29, circumferenceMm: 48.03, us: '4½', uk: 'I½', maFr: '48', amazighTier: 'petite' },
  { id: 'r-5', diameterMm: 15.69, circumferenceMm: 49.30, us: '5', uk: 'J½', maFr: '49.5', amazighTier: 'petite' },
  { id: 'r-5.5', diameterMm: 16.10, circumferenceMm: 50.58, us: '5½', uk: 'K½', maFr: '50.5', amazighTier: 'standard' },
  { id: 'r-6', diameterMm: 16.51, circumferenceMm: 51.86, us: '6', uk: 'L½', maFr: '52', amazighTier: 'standard' },
  { id: 'r-6.5', diameterMm: 16.91, circumferenceMm: 53.13, us: '6½', uk: 'M½', maFr: '53', amazighTier: 'standard' },
  { id: 'r-7', diameterMm: 17.32, circumferenceMm: 54.40, us: '7', uk: 'N½', maFr: '54.5', amazighTier: 'standard' },
  { id: 'r-7.5', diameterMm: 17.73, circumferenceMm: 55.69, us: '7½', uk: 'O½', maFr: '55.5', amazighTier: 'standard' },
  { id: 'r-8', diameterMm: 18.13, circumferenceMm: 56.96, us: '8', uk: 'P½', maFr: '57', amazighTier: 'statement' },
  { id: 'r-8.5', diameterMm: 18.54, circumferenceMm: 58.24, us: '8½', uk: 'Q½', maFr: '58', amazighTier: 'statement' },
  { id: 'r-9', diameterMm: 18.95, circumferenceMm: 59.52, us: '9', uk: 'R½', maFr: '59.5', amazighTier: 'statement' },
  { id: 'r-9.5', diameterMm: 19.35, circumferenceMm: 60.79, us: '9½', uk: 'S½', maFr: '61', amazighTier: 'statement' },
  { id: 'r-10', diameterMm: 19.76, circumferenceMm: 62.07, us: '10', uk: 'T½', maFr: '62', amazighTier: 'statement' },
  { id: 'r-10.5', diameterMm: 20.16, circumferenceMm: 63.35, us: '10½', uk: 'U½', maFr: '63.5', amazighTier: 'ceremonial' },
  { id: 'r-11', diameterMm: 20.57, circumferenceMm: 64.63, us: '11', uk: 'V½', maFr: '64.5', amazighTier: 'ceremonial' },
  { id: 'r-11.5', diameterMm: 20.98, circumferenceMm: 65.90, us: '11½', uk: 'W½', maFr: '66', amazighTier: 'ceremonial' },
  { id: 'r-12', diameterMm: 21.38, circumferenceMm: 67.18, us: '12', uk: 'X½', maFr: '67', amazighTier: 'ceremonial' },
  { id: 'r-12.5', diameterMm: 21.79, circumferenceMm: 68.46, us: '12½', uk: 'Z', maFr: '68.5', amazighTier: 'ceremonial' },
];

export const BRACELET_TIERS: BraceletTierSpec[] = [
  {
    id: 'petite',
    innerDiameterMinMm: 50,
    innerDiameterMaxMm: 55,
    wristMinMm: 135,
    wristMaxMm: 158,
    recommendedGapMm: 24,
    typicalWidthMm: '16 – 22 mm',
    typicalWeightGrams: '82 – 105 g',
    usEquivalent: 'XS – S',
  },
  {
    id: 'standard',
    innerDiameterMinMm: 58,
    innerDiameterMaxMm: 62,
    wristMinMm: 159,
    wristMaxMm: 182,
    recommendedGapMm: 27,
    typicalWidthMm: '22 – 28 mm',
    typicalWeightGrams: '110 – 145 g',
    usEquivalent: 'M – L',
  },
  {
    id: 'ceremonial',
    innerDiameterMinMm: 65,
    innerDiameterMaxMm: 70,
    wristMinMm: 183,
    wristMaxMm: 215,
    recommendedGapMm: 31,
    typicalWidthMm: '28 – 36 mm',
    typicalWeightGrams: '150 – 210 g',
    usEquivalent: 'XL – Ceremonial',
  },
];

export const FIT_ALLOWANCE_MM: Record<FitPreference, number> = {
  snug: 10,
  classic: 15,
  relaxed: 20,
};

export const ATELIER_PIECES: JewelryPiece[] = [
  {
    id: 'takhwimt-tiznit',
    sku: 'TZ-RNG-019',
    category: 'ring',
    title: {
      en: 'Takhwimt Tiznit Signet Ring',
      fr: 'Bague Chevalière Takhwimt Tiznit',
      ar: 'خاتم تاخويمت تيزنيت',
      zgh: ZGH_PRODUCT_TRANSLATIONS['takhwimt-tiznit'].title,
    },
    subtitle: {
      en: 'Hand-Chiseled 925 Silver & Antique Gold Bezel',
      fr: 'Argent 925 Ciselé à la Main & Sertissage Or Antique',
      ar: 'فضة 925 منقوشة يدوياً وإطار ذهب عتيق',
      zgh: ZGH_PRODUCT_TRANSLATIONS['takhwimt-tiznit'].subtitle,
    },
    description: {
      en: 'Inspired by Anti-Atlas fibula geometry, this wide architectural ring features a stepped carnelian cabochon framed in granulated antique gold and hand-engraved silver triangles.',
      fr: 'Inspirée de la géométrie des fibules de l’Anti-Atlas, cette bague architecturale associe un cabochon de cornaline serti d’or antique granulé à des gravures triangulaires en argent.',
      ar: 'مستوحى من هندسة الحلي الأمازيغية في الأطلس الصغير، يجمع هذا الخاتم بين حجر العقيق الطبيعي وإطار من الذهب العتيق والفضة المنقوشة يدوياً.',
      zgh: ZGH_PRODUCT_TRANSLATIONS['takhwimt-tiznit'].description,
    },
    priceMad: 2850,
    silverPurity: {
      en: '925 Sterling Silver · 18k Gold Trim',
      fr: 'Argent Massif 925 · Rebord Or 18k',
      ar: 'فضة خالصة 925 · تطعيم ذهب 18 قيراط',
      zgh: ZGH_PRODUCT_TRANSLATIONS['takhwimt-tiznit'].silverPurity,
    },
    weightGrams: 19,
    dimensionsSummary: {
      en: '22 mm Bezel Height · Wide Engraved Shank',
      fr: 'Hauteur du Plateau 22 mm · Anneau Large Gravé',
      ar: 'ارتفاع الواجهة 22 مم · حلقة عريضة منقوشة',
      zgh: ZGH_PRODUCT_TRANSLATIONS['takhwimt-tiznit'].dimensionsSummary,
    },
    origin: {
      en: 'Tiznit Atelier, Morocco',
      fr: 'Atelier de Tiznit, Maroc',
      ar: 'محترف تيزنيت، المغرب',
      zgh: ZGH_PRODUCT_TRANSLATIONS['takhwimt-tiznit'].origin,
    },
    craftsmanshipNote: {
      en: 'Because of its 12 mm lower shank and 22 mm face height, TAZRZIT artisans recommend +0.40 mm (half US size) above a slender band fit.',
      fr: 'En raison de son anneau de 12 mm et de son plateau de 22 mm, nos maîtres-artisans recommandent +0,40 mm (une demi-taille US) par rapport à un anneau fin.',
      ar: 'نظراً لعرض الحلقة (12 مم) وارتفاع الواجهة (22 مم)، يوصي حرفيو تزر زيت بإضافة 0.40 مم (نصف مقاس أمريكي) لضمان راحة الارتداء.',
      zgh: ZGH_PRODUCT_TRANSLATIONS['takhwimt-tiznit'].craftsmanshipNote,
    },
    imagePath: '/src/assets/images/tazrzit_amazigh_ring_1797540786873.jpg',
    defaultWideBand: true,
  },
  {
    id: 'tanbalt-anti-atlas',
    sku: 'TZ-BRC-042',
    category: 'bracelet',
    title: {
      en: 'Tanbalt Anti-Atlas Open Cuff',
      fr: 'Manchette Ouverte Tanbalt Anti-Atlas',
      ar: 'سوار تانبالت الأطلس الصغير المفتوح',
      zgh: ZGH_PRODUCT_TRANSLATIONS['tanbalt-anti-atlas'].title,
    },
    subtitle: {
      en: 'Heavy Engraved Silver & Niello Filigree',
      fr: 'Argent Massif Gravé & Niellage Traditionnel',
      ar: 'فضة ثقيلة منقوشة وتطعيم بالنييلو والذهب',
      zgh: ZGH_PRODUCT_TRANSLATIONS['tanbalt-anti-atlas'].subtitle,
    },
    description: {
      en: 'Forged from solid silver sheet in the Anti-Atlas tradition, featuring chiseled lozenge rosettes, oxidized niello depth, and subtle gold rivets. Designed to slip onto the wrist without flexing.',
      fr: 'Forgée dans une plaque d’argent massif selon la tradition de l’Anti-Atlas, ornée de rosaces losangées ciselées, de niellage oxydé et de rivets dorés.',
      ar: 'مصنوع يدوياً من الفضة الصلبة وفق تقاليد الأطلس الصغير، مزين بزخارف هندسية محفورة ومسامير ذهبية دقيقة مصممة للانزلاق بسلاسة على المعصم.',
      zgh: ZGH_PRODUCT_TRANSLATIONS['tanbalt-anti-atlas'].description,
    },
    priceMad: 4600,
    silverPurity: {
      en: '925 Solid Silver · Gold Rivets',
      fr: 'Argent Massif 925 · Rivets Or',
      ar: 'فضة صلبة 925 · تطعيمات ذهبية',
      zgh: ZGH_PRODUCT_TRANSLATIONS['tanbalt-anti-atlas'].silverPurity,
    },
    weightGrams: 118,
    dimensionsSummary: {
      en: '26 mm Cuff Width · 3.2 mm Wall Thickness',
      fr: 'Largeur 26 mm · Épaisseur 3,2 mm',
      ar: 'عرض السوار 26 مم · سماكة 3.2 مم',
      zgh: ZGH_PRODUCT_TRANSLATIONS['tanbalt-anti-atlas'].dimensionsSummary,
    },
    origin: {
      en: 'Tafraout & Tiznit, Morocco',
      fr: 'Tafraout & Tiznit, Maroc',
      ar: 'تافراوت وتيزنيت، المغرب',
      zgh: ZGH_PRODUCT_TRANSLATIONS['tanbalt-anti-atlas'].origin,
    },
    craftsmanshipNote: {
      en: 'Rigid chiseled silver should never be bent daily. Select your exact wrist circumference and preferred opening gap (24–31 mm) for effortless lateral wear.',
      fr: 'L’argent ciselé rigide ne doit pas être plié au quotidien. Choisissez votre tour de poignet exact et l’ouverture idéale (24–31 mm) pour un passage latéral aisé.',
      ar: 'لا يُنصح بثني الفضة المنقوشة يومياً؛ اختر محيط معصمك الدقيق وفتحة السوار المناسبة (24–31 مم) لارتداء جانبي مريح دون إجهاد المعدن.',
      zgh: ZGH_PRODUCT_TRANSLATIONS['tanbalt-anti-atlas'].craftsmanshipNote,
    },
    imagePath: '/src/assets/images/tazrzit_amazigh_cuff_1797540786854.jpg',
  },
];

export const ATELIER_CRAFT_IMAGE = '/src/assets/images/tazrzit_atelier_craft_1797540787165.jpg';

export interface BestSellerEntry {
  piece: JewelryPiece;
  rating: string;
  reviewCount: number;
}

export const BEST_SELLER_PIECES: BestSellerEntry[] = [
  {
    piece: ATELIER_PIECES[0],
    rating: '4.9',
    reviewCount: 42,
  },
  {
    piece: ATELIER_PIECES[1],
    rating: '5.0',
    reviewCount: 31,
  },
  {
    piece: {
      id: 'tafraout-turquoise-ring',
      sku: 'TZ-RNG-027',
      category: 'ring',
      title: {
        en: 'Tafraout Turquoise Heritage Ring',
        fr: 'Bague Héritage Turquoise Tafraout',
        ar: 'خاتم تافراوت التراثي بالفيروز',
        zgh: ZGH_PRODUCT_TRANSLATIONS['tafraout-turquoise-ring'].title,
      },
      subtitle: {
        en: 'Engraved 925 Silver & Natural Turquoise',
        fr: 'Argent 925 Gravé & Turquoise Naturelle',
        ar: 'فضة 925 منقوشة وفيروز طبيعي',
        zgh: ZGH_PRODUCT_TRANSLATIONS['tafraout-turquoise-ring'].subtitle,
      },
      description: {
        en: 'Handcrafted in the Anti-Atlas with delicate granulation framing an authentic turquoise cabochon.',
        fr: 'Façonnée dans l’Anti-Atlas avec une fine granulation encadrant un cabochon de turquoise véritable.',
        ar: 'مصاغ يدوياً في الأطلس الصغير بزخارف حبيبية دقيقة تحيط بحجر الفيروز الأصيل.',
        zgh: ZGH_PRODUCT_TRANSLATIONS['tafraout-turquoise-ring'].description,
      },
      priceMad: 3150,
      silverPurity: {
        en: '925 Sterling Silver · Turquoise',
        fr: 'Argent Massif 925 · Turquoise',
        ar: 'فضة 925 · حجر الفيروز',
        zgh: ZGH_PRODUCT_TRANSLATIONS['tafraout-turquoise-ring'].silverPurity,
      },
      weightGrams: 16,
      dimensionsSummary: {
        en: '18 mm Bezel · Comfort-Fit Shank',
        fr: 'Plateau 18 mm · Anneau Confort',
        ar: 'واجهة 18 مم · حلقة مريحة',
        zgh: ZGH_PRODUCT_TRANSLATIONS['tafraout-turquoise-ring'].dimensionsSummary,
      },
      origin: {
        en: 'Tafraout Atelier, Morocco',
        fr: 'Atelier de Tafraout, Maroc',
        ar: 'محترف تافراوت، المغرب',
        zgh: ZGH_PRODUCT_TRANSLATIONS['tafraout-turquoise-ring'].origin,
      },
      craftsmanshipNote: {
        en: 'Slightly narrower than the Takhwimt signet; select exact finger millimeters or +0.20 mm for warm climates.',
        fr: 'Légèrement plus fine que la chevalière Takhwimt ; choisissez votre diamètre exact ou +0,20 mm.',
        ar: 'أكثر نعومة من خاتم تاخويمت؛ اختر القطر الدقيق أو أضف 0.20 مم للراحة.',
        zgh: ZGH_PRODUCT_TRANSLATIONS['tafraout-turquoise-ring'].craftsmanshipNote,
      },
      imagePath: '/src/assets/images/tazrzit_atelier_craft_1797540787165.jpg',
      defaultWideBand: true,
    },
    rating: '4.9',
    reviewCount: 28,
  },
];

export function findClosestRingByDiameter(diameterMm: number): RingSizeEntry {
  return RING_SIZE_CHART.reduce((best, entry) =>
    Math.abs(entry.diameterMm - diameterMm) < Math.abs(best.diameterMm - diameterMm) ? entry : best
  );
}

export function findClosestRingByCircumference(circumferenceMm: number): RingSizeEntry {
  return RING_SIZE_CHART.reduce((best, entry) =>
    Math.abs(entry.circumferenceMm - circumferenceMm) < Math.abs(best.circumferenceMm - circumferenceMm)
      ? entry
      : best
  );
}

export function getRecommendedWideBandEntry(measuredDiameterMm: number, isWideBand: boolean): RingSizeEntry {
  const targetDiameter = isWideBand ? measuredDiameterMm + 0.4 : measuredDiameterMm;
  return findClosestRingByDiameter(Math.min(21.79, Math.max(14.07, targetDiameter)));
}

export function computeBraceletMetrics(
  wristMm: number,
  fitPreference: FitPreference,
  style: BraceletStyle,
  customGapMm: number
) {
  const allowance = FIT_ALLOWANCE_MM[fitPreference];
  const innerCircumferenceMm = Math.round((wristMm + allowance) * 10) / 10;
  const innerDiameterMm = Math.round((innerCircumferenceMm / Math.PI) * 10) / 10;

  let amazighTier: AmazighBraceletTier = 'standard';
  if (innerDiameterMm < 56.5) {
    amazighTier = 'petite';
  } else if (innerDiameterMm >= 63.5) {
    amazighTier = 'ceremonial';
  }

  const tierSpec = BRACELET_TIERS.find((t) => t.id === amazighTier) ?? BRACELET_TIERS[1];
  const effectiveGapMm = style === 'hinged-bangle' ? 0 : customGapMm;

  return {
    innerCircumferenceMm,
    innerDiameterMm,
    amazighTier,
    tierSpec,
    effectiveGapMm,
    allowance,
  };
}

export function formatMad(amount: number, locale: Locale): string {
  if (locale === 'ar') {
    return `${amount.toLocaleString('en-US')} د.م.`;
  }
  if (locale === 'zgh') {
    return `${amount.toLocaleString('en-US')} ⴷⵔ`;
  }
  if (locale === 'fr') {
    return `${amount.toLocaleString('fr-FR')} MAD`;
  }
  return `${amount.toLocaleString('en-US')} MAD`;
}
