export interface ZghCategoryTranslation {
  name: string;
  description: string;
}

export interface ZghProductTranslation {
  title: string;
  subtitle: string;
  description: string;
  silverPurity: string;
  dimensionsSummary: string;
  origin: string;
  craftsmanshipNote: string;
}

export const ZGH_CATEGORY_TRANSLATIONS: Record<string, ZghCategoryTranslation> = {
  rings: {
    name: 'ⵜⵉⵅⴰⵜⴰⵎⵉⵏ ⵏ ⵓⴼⵓⵙ',
    description:
      'ⵜⵉⵅⴰⵜⴰⵎⵉⵏ ⵏ ⵓⵥⵕⴼ ⵏ ⵜⵉⵣⵏⵉⵜ ⵉⵜⵜⵓⵣⵏⴳⵣⵏ ⵙ ⵓⴼⵓⵙ ⴷ ⵡⴰⴽⵜⵓ ⵉⵏⵖⴷⵏ ⵙ ⵓⵎⵉⵍⵉⵎⵉⵜⵔ.',
  },
  bracelets: {
    name: 'ⵜⵉⵏⴱⴰⵍⵉⵏ ⵜⵉⵎⴰⵣⵉⵖⵉⵏ',
    description:
      'ⵜⵉⵏⴱⴰⵍⵉⵏ ⵜⵉⵅⴰⵜⴰⵔⵉⵏ ⵏ ⵡⴰⵟⵍⴰⵙ ⴰⵎⵥⵢⴰⵏ ⵉⵜⵜⵓⵏⵇⴰⵛⵏ ⵙ ⵓⴼⵓⵙ ⴷ ⵓⵎⵢⴰⴳ ⵉⴼⵓⵍⴽⵉⵏ.',
  },
  necklaces: {
    name: 'ⵉⵣⵔⴰⵔⵏ ⵉⵇⴱⵓⵔⵏ',
    description:
      'ⵉⵣⵔⴰⵔⵏ ⵏ ⵍⴽⴰⵀⵔⴰⵎⴰⵏ, ⵍⵎⵓⵔⵊⴰⵏ ⴷ ⵓⵥⵕⴼ ⵏ ⵜⴰⵣⵔⵣⵉⵜ ⵜⴰⵎⴰⵣⵉⵖⵜ ⵜⴰⵎⵖⵔⵉⴱⵉⵜ.',
  },
  earrings: {
    name: 'ⵜⵉⵣⴰⵎⵉⵏ ⵜⵉⵇⴱⵓⵔⵉⵏ',
    description:
      'ⵜⵉⵣⴰⵎⵉⵏ ⵏ ⵓⵥⵕⴼ ⵉⵜⵜⵓⵥⴹⴰⵏ ⵙ ⵜⵓⵔⴽⵡⴰⵣ ⴷ ⵉⴼⴰⵍⴰⵏ ⵏ ⵓⵥⵕⴼ.',
  },
  'heritage-accessories': {
    name: 'ⵜⵉⵥⵓⵣⴰⴼ ⵏ ⵜⴰⵢⵙⵉ',
    description:
      'ⵜⵉⵣⵔⵣⴰⵢ ⵜⵉⵇⴱⵓⵔⵉⵏ, ⵜⵉⵣⵉⴱⴰⵜⵉⵏ ⴷ ⵜⵖⴰⵡⵙⵉⵡⵉⵏ ⵏ ⵓⵙⵎⵓⵏ ⵉⵖⵓⴷⴰⵏ.',
  },
  'bridal-sets': {
    name: 'ⵉⴳⵔⴰⵡⵏ ⵏ ⵓⵥⵕⴼ ⵉⵖⵓⴷⴰⵏ',
    description:
      'ⵉⴳⵔⴰⵡⵏ ⵏ ⵜⵎⵖⵔⵉⵡⵉⵏ ⵉⵜⵜⵓⵙⴽⴰⵔⵏ ⵙ ⵓⴼⵓⵙ ⵉ ⵉⵙⴼⵓⴳⵍⵓⵜⵏ ⵉⵎⵇⵇⵔⴰⵏⵏ.',
  },
};

export const ZGH_COLLECTION_TRANSLATIONS: Record<string, ZghCategoryTranslation> = {
  'tiznit-sovereign': {
    name: 'ⵜⴰⵥⵓⵕⵉ ⵜⴰⴳⵍⴷⴰⵏⵜ ⵏ ⵜⵉⵣⵏⵉⵜ',
    description:
      'ⴰⵙⵏⵖⵎⵙ ⵉⴷⵓⵙⵏ ⵏ ⵓⵥⵕⴼ 925 ⴷ ⵡⵓⵔⵖ 18k ⵣⵉ ⵜⵎⴰⵥⵓⵏⵜ ⵏ ⵓⵥⵕⴼ ⴰⵎⵖⵔⵉⴱⵉ.',
  },
  'anti-atlas-cuffs': {
    name: 'ⴰⴳⵔⵓ ⵏ ⵡⴰⵟⵍⴰⵙ ⴰⵎⵥⵢⴰⵏ',
    description:
      'ⵜⵉⵏⴱⴰⵍⵉⵏ ⵜⵉⵅⴰⵜⴰⵔⵉⵏ ⵏ ⵓⵥⵕⴼ ⵉⵜⵜⵓⵏⵇⴰⵛⵏ ⵙ ⵜⴰⵖⴰⵔⴰⵙⵜ ⵜⴰⵎⴰⵣⵉⵖⵜ.',
  },
  'tafraout-amber-coral': {
    name: 'ⵍⴽⴰⵀⵔⴰⵎⴰⵏ ⴷ ⵍⵎⵓⵔⵊⴰⵏ ⵏ ⵜⴰⴼⵔⴰⵡⵜ',
    description:
      'ⵍⴽⴰⵀⵔⴰⵎⴰⵏ ⴰⵡⵔⴰⵖ, ⵍⵎⵓⵔⵊⴰⵏ ⴰⵣⴳⴳⵯⴰⵖ ⴷ ⵜⵓⵔⴽⵡⴰⵣ ⴳ ⵓⵥⵕⴼ 925.',
  },
  'khenifra-fibula': {
    name: 'ⵜⵉⵣⵔⵣⴰⵢ ⵜⵉⵇⴱⵓⵔⵉⵏ ⵏ ⵅⵏⵉⴼⵔⴰ',
    description:
      'ⵜⵉⵣⵔⵣⴰⵢ ⵜⵉⵎⴽⵕⴰⴹⵉⵏ ⵏ ⵡⴰⵟⵍⴰⵙ ⴰⵏⴰⵎⵎⴰⵙ ⴷ ⵜⵣⵉⴱⴰⵜⵉⵏ ⵏⵏⵙⵏⵜ.',
  },
};

export const ZGH_PRODUCT_TRANSLATIONS: Record<string, ZghProductTranslation> = {
  'takhwimt-tiznit': {
    title: 'ⵜⴰⵅⵡⵉⵎⵜ ⵏ ⵜⵉⵣⵏⵉⵜ ⵉⵜⵜⵓⵏⵇⴰⵛⵏ',
    subtitle: 'ⴰⵥⵕⴼ 925 ⵉⵜⵜⵓⵣⵏⴳⵣⵏ ⵙ ⵓⴼⵓⵙ · ⵡⵓⵔⵖ ⴰⵇⴱⵓⵔ 18k',
    description:
      'ⵜⵉⵅⵡⵉⵎⵜ ⵜⴰⵎⴰⵣⵉⵖⵜ ⵉⵙⵎⵓⵏⵏ ⴰⵥⵕⴼ 925 ⴷ ⵡⵓⵔⵖ ⴰⵇⴱⵓⵔ ⵙ ⵓⵥⵕⵓ ⵏ ⵍⵄⵇⵉⵇ ⴷ ⵉⵣⵏⵉⴳⵏ ⵉⵎⴰⵣⵉⵖⵏ.',
    silverPurity: 'ⴰⵥⵕⴼ ⵉⵖⵓⴷⴰⵏ 925 · ⵡⵓⵔⵖ 18k',
    dimensionsSummary: 'ⵜⴰⵜⵜⵓⵢⵜ ⵏ ⵓⴷⵎ 22 ⵎⵎ · ⵜⴰⵅⴰⵜⴰⵎⵜ ⵜⴰⵎⵉⵔⵉⵡⵜ',
    origin: 'ⴰⵙⴰⵢⵔⴰⵔ ⵏ ⵜⵉⵣⵏⵉⵜ, ⵍⵎⵖⵔⵉⴱ',
    craftsmanshipNote:
      'ⵙ ⵜⵅⴰⵜⴰⵔⵜ ⵏ ⵓⴼⴰⵙⵉ ⵏ 12 ⵎⵎ, ⴰⵔ ⵜⵜⵉⵏⵉⵏ ⵉⵎⵙⴽⴰⵔⵏ ⵏ ⵜⴰⵣⵔⵣⵉⵜ ⴰⴷ ⵜⵔⵏⵓⵎ +0.40 ⵎⵎ ⵉ ⵜⴰⴼⵙⵙⵉ.',
  },
  'tanbalt-anti-atlas': {
    title: 'ⵜⴰⵏⴱⴰⵍⵜ ⵏ ⵡⴰⵟⵍⴰⵙ ⴰⵎⵥⵢⴰⵏ ⵉⵕⵥⵎⵏ',
    subtitle: 'ⴰⵥⵕⴼ ⴰⵥⴰⵢⴰⵏ ⵉⵜⵜⵓⵏⵇⴰⵛⵏ · ⴰⵥⵟⵟⴰ ⴰⵎⴰⵣⵉⵖ',
    description:
      'ⵜⴰⵏⴱⴰⵍⵜ ⵜⴰⵅⴰⵜⴰⵔⵜ ⵏ ⵓⵥⵕⴼ ⵉⵜⵜⵓⵏⵇⴰⵛⵏ ⵙ ⵓⴼⵓⵙ ⵙ ⵉⵙⴽⴽⵉⵍⵏ ⵉⵎⴰⵣⵉⵖⵏ ⴷ ⵉⴳⵓⴷⵉⵜⵏ ⵏ ⵡⵓⵔⵖ.',
    silverPurity: 'ⴰⵥⵕⴼ ⵉⴷⵓⵙⵏ 925 · ⵉⴳⵓⴷⵉⵜⵏ ⵏ ⵡⵓⵔⵖ',
    dimensionsSummary: 'ⵜⵓⵔⵓⵜ 26 ⵎⵎ · ⵜⵉⵣⵉ 3.2 ⵎⵎ',
    origin: 'ⵜⴰⴼⵔⴰⵡⵜ ⴷ ⵜⵉⵣⵏⵉⵜ, ⵍⵎⵖⵔⵉⴱ',
    craftsmanshipNote:
      'ⵓⵔ ⵉⵅⵚⵚⵉ ⴰⴷ ⵜⴻⵜⵜⵓⵄⵡⴰⵊ ⵜⴰⵏⴱⴰⵍⵜ; ⵙⵜⵉ ⴰⴽⵜⵓ ⵏ ⵓⴼⵓⵙ ⴷ ⵓⵕⵥⴰⵎ ⵏ 24–31 ⵎⵎ.',
  },
  'tazrzit-amber-fibula-necklace': {
    title: 'ⵉⵣⵔⵉ ⴰⴳⵍⴷⴰⵏ ⵏ ⵜⴰⵣⵔⵣⵉⵜ ⵙ ⵍⴽⴰⵀⵔⴰⵎⴰⵏ ⴷ ⵍⵎⵓⵔⵊⴰⵏ',
    subtitle: 'ⵜⴰⵥⵓⵣⴰⴼⵜ ⵏ ⵓⵥⵕⴼ ⵉⵜⵜⵓⵥⴹⴰⵏ · ⵍⴽⴰⵀⵔⴰⵎⴰⵏ ⴷ ⵍⵎⵓⵔⵊⴰⵏ',
    description:
      'ⵜⴰⵥⵓⵣⴰⴼⵜ ⵜⴰⵎⴽⵕⴰⴹⵜ ⵏ ⵜⵎⴰⵣⵉⵖⵜ ⵙ ⵍⴽⴰⵀⵔⴰⵎⴰⵏ ⴰⵡⵔⴰⵖ ⴷ ⵍⵎⵓⵔⵊⴰⵏ ⴰⵣⴳⴳⵯⴰⵖ ⵉⵙⵎⵓⵏⵏ ⵉⴳⵉⵏ ⵏ ⵓⵥⵕⴼ.',
    silverPurity: 'ⴰⵥⵕⴼ 925 · ⵡⵓⵔⵖ 18k',
    dimensionsSummary: 'ⵜⵉⵖⵣⵉ 48 ⵙⵎ · ⵜⴰⵥⵓⵣⴰⴼⵜ 64 ⵎⵎ',
    origin: 'ⵜⴰⴼⵔⴰⵡⵜ, ⴰⵟⵍⴰⵙ ⴰⵎⵥⵢⴰⵏ, ⵍⵎⵖⵔⵉⴱ',
    craftsmanshipNote:
      'ⴽⵓ ⴰⵥⵟⵟⴰ ⵏ ⵓⵥⵕⴼ ⵉⵜⵜⵓⵙⴽⴰⵔ ⵙ ⵓⴼⵓⵙ ⵓⵇⴱⵍ ⴰⴷ ⵉⵜⵜⵓⵙⵔⵙ ⵍⴽⴰⵀⵔⴰⵎⴰⵏ ⴷ ⵍⵎⵓⵔⵊⴰⵏ.',
  },
  'tafraout-turquoise-ring': {
    title: 'ⵜⴰⵅⵡⵉⵎⵜ ⵏ ⵜⴰⴼⵔⴰⵡⵜ ⵙ ⵜⵓⵔⴽⵡⴰⵣ',
    subtitle: 'ⴰⵥⵕⴼ 925 ⵉⵜⵜⵓⵏⵇⴰⵛⵏ · ⵜⵓⵔⴽⵡⴰⵣ ⵜⴰⴳⴰⵎⴰⵏⵜ',
    description:
      'ⵜⴻⵜⵜⵓⵙⴽⴰⵔ ⴳ ⵡⴰⵟⵍⴰⵙ ⴰⵎⵥⵢⴰⵏ ⵙ ⵜⵓⵔⴽⵡⴰⵣ ⵜⴰⵥⵖⵓⵕⴰⵏⵜ ⴷ ⵉⵏⵇⴰⵛⵏ ⵉⵎⴰⵣⵉⵖⵏ.',
    silverPurity: 'ⴰⵥⵕⴼ 925 · ⵜⵓⵔⴽⵡⴰⵣ',
    dimensionsSummary: 'ⵓⴷⵎ 18 ⵎⵎ · ⵜⴰⵅⴰⵜⴰⵎⵜ ⵉⴼⵙⵙⵓⵙⵏ',
    origin: 'ⴰⵙⴰⵢⵔⴰⵔ ⵏ ⵜⴰⴼⵔⴰⵡⵜ, ⵍⵎⵖⵔⵉⴱ',
    craftsmanshipNote:
      'ⵙⵜⵉ ⴰⴽⵜⵓ ⵉⵏⵖⴷⵏ ⵏ ⵓⴹⴰⴹ ⵏⵉⵖ ⵜⵔⵏⵓⴷ +0.20 ⵎⵎ ⵉ ⵜⴰⴼⵙⵙⵉ.',
  },
  'tiznit-shield-earrings': {
    title: 'ⵜⵉⵣⴰⵎⵉⵏ ⵜⵉⵎⵏⵣⴰⴳⵉⵏ ⵏ ⵜⵉⵣⵏⵉⵜ ⵙ ⵜⵓⵔⴽⵡⴰⵣ',
    subtitle: 'ⴰⵥⵟⵟⴰ ⵏ ⵓⵥⵕⴼ 925 · ⵜⵉⵎⵇⵇⴰ ⵏ ⵜⵓⵔⴽⵡⴰⵣ',
    description:
      'ⵜⵉⵣⴰⵎⵉⵏ ⵉⴼⵙⵙⵓⵙⵏ ⵙ ⵓⵎⵏⵣⴰⴳ ⴰⵎⴰⵣⵉⵖ ⴷ ⵜⵣⵉⴱⴰⵜⵉⵏ ⵏ ⵓⵥⵕⴼ ⴷ ⵜⵓⵔⴽⵡⴰⵣ.',
    silverPurity: 'ⴰⵥⵕⴼ 925 · ⵉⵙⵔⵉⵏ ⵏ ⵡⵓⵔⵖ 18k',
    dimensionsSummary: 'ⵜⵉⵖⵣⵉ 58 ⵎⵎ · ⵜⵓⵔⵓⵜ 22 ⵎⵎ',
    origin: 'ⵜⵉⵣⵏⵉⵜ, ⵍⵎⵖⵔⵉⴱ',
    craftsmanshipNote:
      'ⵜⵉⵅⵔⵚⵉⵏ ⵏ ⵓⵙⵔⴳ ⵉⴼⵙⵙⵓⵙⵏ ⵃⵎⴰ ⴰⴷ ⴼⴽⵉⵏⵜ ⵜⴰⴼⵙⵙⵉ ⴽⵓ ⴰⵙⵙ.',
  },
  'khenifra-twin-fibula': {
    title: 'ⵜⵉⵣⵔⵣⴰⵢ ⵜⵉⴽⵏⴰⵜⵉⵏ ⵏ ⵅⵏⵉⴼⵔⴰ',
    subtitle: 'ⵜⵉⵣⵔⵣⴰⵢ ⵏ ⵓⵙⵎⵓⵏ · ⵍⵎⵓⵔⵊⴰⵏ ⴷ ⵍⵎⵉⵏⴰ',
    description:
      'ⵙⵏⴰⵜ ⵜⵣⵔⵣⴰⵢ ⵜⵉⵎⴰⵣⵉⵖⵉⵏ ⵉⵎⵢⴰⵡⴰⴹⵏ ⵙ ⵜⵣⵉⴱⵉⵜ ⵏ ⵓⵥⵕⴼ ⵉⵜⵜⵓⵙⴽⴰⵔⵏ ⵙ ⵓⴼⵓⵙ ⴷ ⵍⵎⵓⵔⵊⴰⵏ.',
    silverPurity: 'ⴰⵥⵕⴼ ⵉⴷⵓⵙⵏ 925 · ⵍⵎⵓⵔⵊⴰⵏ ⴷ ⵍⵎⵉⵏⴰ',
    dimensionsSummary: 'ⵜⴰⵜⵜⵓⵢⵜ 95 ⵎⵎ · ⵜⴰⵣⵉⴱⵉⵜ 34 ⵙⵎ',
    origin: 'ⵅⵏⵉⴼⵔⴰ ⴷ ⵜⵉⵣⵏⵉⵜ, ⵍⵎⵖⵔⵉⴱ',
    craftsmanshipNote:
      'ⵉⵜⵜⵓⵙⴽⴰⵔ ⵉ ⵓⵙⴼⵓⴳⵍⵓ ⵏ ⵓⵇⴼⵟⴰⵏ ⴰⵎⵖⵔⵉⴱⵉ ⵏⵉⵖ ⵉ ⵓⵙⵎⵓⵏ ⵏ ⵜⴰⵢⵙⵉ.',
  },
  'anti-atlas-parure-set': {
    title: 'ⴰⴳⵔⴰⵡ ⴰⴳⵍⴷⴰⵏ ⵏ ⵡⴰⵟⵍⴰⵙ ⴰⵎⵥⵢⴰⵏ',
    subtitle: 'ⵜⴰⵏⴱⴰⵍⵜ, ⵜⴰⵅⵡⵉⵎⵜ ⴷ ⵓⵣⵔⵉ ⵏ ⵜⴰⵣⵔⵣⵉⵜ',
    description:
      'ⴰⴳⵔⴰⵡ ⵏ ⴽⵕⴰⴹⵜ ⵜⵖⴰⵡⵙⵉⵡⵉⵏ ⵜⵉⵎⴰⵣⵉⵖⵉⵏ ⵉ ⵉⵙⴼⵓⴳⵍⵓⵜⵏ: ⵜⴰⵏⴱⴰⵍⵜ, ⵜⴰⵅⵡⵉⵎⵜ ⴷ ⵜⴰⵣⵔⵣⵉⵜ.',
    silverPurity: 'ⴰⵥⵕⴼ ⵉⴷⵓⵙⵏ 925 · ⵜⵓⵔⴽⵡⴰⵣ ⴷ ⵍⵎⵓⵔⵊⴰⵏ',
    dimensionsSummary: 'ⴰⴳⵔⴰⵡ ⵉⵜⵜⵓⵣⵏⴳⵣⵏ ⵙ ⵓⴽⵜⵓ · ⵜⴰⴼⵏⵉⵇⵜ ⵏ ⵓⵔⵣ',
    origin: 'ⵜⵉⵣⵏⵉⵜ, ⵍⵎⵖⵔⵉⴱ',
    craftsmanshipNote:
      'ⴽⵓ ⵜⴰⵖⴰⵡⵙⴰ ⴳ ⵓⴳⵔⴰⵡ ⴰⴷ ⵜⴻⵜⵜⵓⵙⴽⴰⵔ ⵙ ⵓⴽⵜⵓ ⵉⵏⵖⴷⵏ ⵏ ⵓⴼⵓⵙ ⴷ ⵓⴹⴰⴹ.',
  },
  'pdf-01-multi-strand-coral-amber-necklace': {
    title: 'ⵉⵣⵔⵉ ⵏ ⵜⴰⵔⵓⴷⴰⵏⵜ ⵙ ⵍⵎⵓⵔⵊⴰⵏ ⴷ ⵍⴽⴰⵀⵔⴰⵎⴰⵏ',
    subtitle: 'ⵉⴼⴰⵍⴰⵏ ⵏ ⵍⵎⵓⵔⵊⴰⵏ ⴰⵣⴳⴳⵯⴰⵖ · ⵍⴽⴰⵀⵔⴰⵎⴰⵏ ⴷ ⵜⵓⵔⴽⵡⴰⵣ',
    description:
      'ⵉⵣⵔⵉ ⴰⵇⴱⵓⵔ ⵏ ⵉⴼⴼⵓⵙ ⵏ ⵍⵎⵖⵔⵉⴱ ⵉⵙⵎⵓⵏⵏ ⵉⴼⴰⵍⴰⵏ ⵏ ⵍⵎⵓⵔⵊⴰⵏ ⴷ ⵉⵇⵇⴰⵢⵏ ⵏ ⵍⴽⴰⵀⵔⴰⵎⴰⵏ ⴷ ⵜⵓⵔⴽⵡⴰⵣ.',
    silverPurity: 'ⵍⴽⴰⵀⵔⴰⵎⴰⵏ · ⵍⵎⵓⵔⵊⴰⵏ ⴰⵣⴳⴳⵯⴰⵖ',
    dimensionsSummary: 'ⵜⵉⵖⵣⵉ 54 ⵙⵎ · ⴰⵇⵇⴰⵢ ⴰⵏⴰⵎⵎⴰⵙ 34 ⵎⵎ',
    origin: 'ⵜⴰⵔⵓⴷⴰⵏⵜ ⴷ ⵙⵓⵙ, ⵍⵎⵖⵔⵉⴱ',
    craftsmanshipNote: 'ⵉⵜⵜⵓⵥⴹⴰ ⵙ ⵓⴼⵓⵙ ⴳ ⵉⵙⴼⵉⵍⵏ ⵉⵎⵢⴰⵡⴰⴹⵏ.',
  },
  'pdf-02-atlas-bridal-amber-parure': {
    title: 'ⴰⴳⵔⴰⵡ ⵏ ⵡⴰⵟⵍⴰⵙ ⵙ ⵍⴽⴰⵀⵔⴰⵎⴰⵏ ⴷ ⵉⵇⵇⴰⵢⵏ ⵏ ⵓⵥⵕⴼ',
    subtitle: 'ⵍⴽⴰⵀⵔⴰⵎⴰⵏ ⴰⵡⵔⴰⵖ · ⵜⵉⴼⵉⵍⵉⵏ ⵏ ⵓⵥⵕⴼ ⵉⵜⵜⵓⵏⵇⴰⵛⵏ',
    description:
      'ⴰⴳⵔⴰⵡ ⴰⵅⴰⵜⴰⵔ ⵏ ⵜⵎⵖⵔⴰ ⵜⴰⵎⴰⵣⵉⵖⵜ ⵙ ⵍⴽⴰⵀⵔⴰⵎⴰⵏ, ⵉⵅⵍⴰⵍⵏ ⴷ ⵜⵉⴼⵉⵍⵉⵏ ⵏ ⵓⵥⵕⴼ 925.',
    silverPurity: 'ⴰⵥⵕⴼ 925 · ⵍⴽⴰⵀⵔⴰⵎⴰⵏ ⴰⵡⵔⴰⵖ',
    dimensionsSummary: 'ⵉⵣⵔⵉ ⵏ ⵜⵎⵉⴷⴰⵢⵉⵏ + ⵜⴰⵣⵉⴱⵉⵜ ⵏ ⵓⴷⵎⴰⵔ',
    origin: 'ⵜⴰⴼⵔⴰⵡⵜ ⴷ ⵡⴰⵟⵍⴰⵙ ⴰⵏⴰⵎⵎⴰⵙ, ⵍⵎⵖⵔⵉⴱ',
    craftsmanshipNote: 'ⵜⵉⵎⵉⴷⴰⵢⵉⵏ ⵏ ⵓⵥⵕⴼ ⵉⵜⵜⵓⵏⵇⴰⵛⵏ ⵙ ⵓⴼⵓⵙ ⵉ ⵉⵙⴼⵓⴳⵍⵓⵜⵏ.',
  },
  'pdf-03-souss-coin-medal-parure': {
    title: 'ⴰⴳⵔⴰⵡ ⵏ ⵙⵓⵙ ⵙ ⵉⴼⵕⴷⴰⵙ ⵏ ⵓⵥⵕⴼ ⴷ ⵜⴰⴳⴳⵓⵙⵜ',
    subtitle: 'ⵜⴰⵙⴼⵉⴼⵜ ⵏ ⵓⵥⵕⴼ, ⵜⴰⵥⵓⵣⴰⴼⵜ ⴷ ⵜⴰⴳⴳⵓⵙⵜ ⵉⵜⵜⵓⵏⵇⴰⵛⵏ',
    description:
      'ⴰⴳⵔⴰⵡ ⴰⵙⵍⵟⴰⵏ ⵏ ⵙⵓⵙ ⵙ ⵜⵎⵉⴷⴰⵢⵉⵏ ⵏ ⵓⵥⵕⴼ ⴷ ⵜⴰⵙⴼⵉⴼⵜ ⵜⴰⵎⴰⵣⵉⵖⵜ ⴷ ⵜⴰⴳⴳⵓⵙⵜ.',
    silverPurity: 'ⴰⵥⵕⴼ 925 · ⵜⴰⴳⴳⵓⵙⵜ ⵏ ⵡⵓⵔⵖ',
    dimensionsSummary: 'ⵜⴰⵣⵉⴱⵉⵜ 32 ⵙⵎ · ⵜⴰⴳⴳⵓⵙⵜ ⵜⴰⵎⵙⴰⵙⴰⵜ',
    origin: 'ⵙⵓⵙ ⵎⴰⵙⵙⴰ ⴷ ⵜⵉⵣⵏⵉⵜ, ⵍⵎⵖⵔⵉⴱ',
    craftsmanshipNote: 'ⴽⵓ ⵜⴰⵎⵉⴷⴰⵢⵜ ⵜⵜⵓⵙⵎⵓⵏ ⵙ ⵜⵅⵔⵚⵜ ⵏ ⵓⴼⵓⵙ.',
  },
  'pdf-04-high-atlas-stone-necklace': {
    title: 'ⵉⵣⵔⵉ ⵏ ⵡⴰⵟⵍⴰⵙ ⴰⵎⵇⵇⵔⴰⵏ ⵙ ⵍⴽⴰⵀⵔⴰⵎⴰⵏ ⴷ ⵜⵓⵔⴽⵡⴰⵣ',
    subtitle: 'ⵉⵥⵕⴰⵏ ⵉⴳⴰⵎⴰⵏⵏ · ⵍⴽⴰⵀⵔⴰⵎⴰⵏ ⴷ ⵜⵣⴰⵎⵉⵏ',
    description:
      'ⵉⵣⵔⵉ ⵏ ⵡⴰⵟⵍⴰⵙ ⴰⵎⵇⵇⵔⴰⵏ ⵉⵙⵎⵓⵏⵏ ⵍⴽⴰⵀⵔⴰⵎⴰⵏ ⴷ ⵉⵥⵕⴰⵏ ⵏ ⵜⵓⵔⴽⵡⴰⵣ ⴷ ⵍⵍⴰⵣⵓⵔⴷ.',
    silverPurity: 'ⵉⵥⵕⴰⵏ ⵉⴳⴰⵎⴰⵏⵏ · ⵍⴽⴰⵀⵔⴰⵎⴰⵏ ⴷ ⵓⵥⵕⴼ',
    dimensionsSummary: 'ⵜⵉⵖⵣⵉ 50 ⵙⵎ · ⴰⵥⵕⵓ ⴰⵏⴰⵎⵎⴰⵙ 38 ⵎⵎ',
    origin: 'ⵡⴰⵔⵣⴰⵣⴰⵜ ⴷ ⵡⴰⵟⵍⴰⵙ ⴰⵎⵇⵇⵔⴰⵏ, ⵍⵎⵖⵔⵉⴱ',
    craftsmanshipNote: 'ⵉⵜⵜⵓⵙⵜⵉ ⴽⵓ ⴰⵥⵕⵓ ⵙ ⵓⴼⵓⵙ ⵃⵎⴰ ⴰⴷ ⵢⵉⵍⵉ ⵓⵎⵙⴰⵙⴰ.',
  },
  'pdf-05-coral-teardrop-4pc-set': {
    title: 'ⴰⴳⵔⴰⵡ ⵏ ⵜⵉⵣⵏⵉⵜ ⵙ ⵍⵎⵓⵔⵊⴰⵏ ⴰⵣⴳⴳⵯⴰⵖ (4 ⵜⵖⴰⵡⵙⵉⵡⵉⵏ)',
    subtitle: 'ⵉⵣⵔⵉ, ⵜⴰⵅⵡⵉⵎⵜ, ⵜⴰⵏⴱⴰⵍⵜ ⴷ ⵜⵣⴰⵎⵉⵏ',
    description:
      'ⴰⴳⵔⴰⵡ ⵏ ⴽⴽⵓⵥⵜ ⵜⵖⴰⵡⵙⵉⵡⵉⵏ ⵙ ⵍⵎⵓⵔⵊⴰⵏ ⴰⵣⴳⴳⵯⴰⵖ ⴷ ⵓⵥⵕⴼ 925 ⵉⵜⵜⵓⵏⵇⴰⵛⵏ ⵙ ⵍⵎⵉⵏⴰ.',
    silverPurity: 'ⴰⵥⵕⴼ 925 · ⵍⵎⵓⵔⵊⴰⵏ ⴰⴳⴰⵎⴰⵏ',
    dimensionsSummary: 'ⵉⵣⵔⵉ 46 ⵙⵎ · ⵜⴰⵏⴱⴰⵍⵜ 19 ⵙⵎ',
    origin: 'ⴰⵙⴰⵢⵔⴰⵔ ⵏ ⵜⵉⵣⵏⵉⵜ, ⵍⵎⵖⵔⵉⴱ',
    craftsmanshipNote: 'ⴰⴳⵔⴰⵡ ⵉⴽⵎⵍⵏ ⴳ ⵜⴼⵏⵉⵇⵜ ⵉⵖⵓⴷⴰⵏ.',
  },
  'pdf-06-enamel-rosette-4pc-parure': {
    title: 'ⴰⴳⵔⴰⵡ ⵏ ⵜⵊⴷⴷⵉⴳⵉⵏ ⵏ ⵓⵥⵕⴼ ⴷ ⵍⵎⵉⵏⴰ',
    subtitle: 'ⵉⵣⵔⵉ, ⵜⴰⵏⴱⴰⵍⵜ, ⵜⴰⵅⵡⵉⵎⵜ ⴷ ⵜⵣⴰⵎⵉⵏ',
    description:
      'ⵜⵉⵊⴷⴷⵉⴳⵉⵏ ⵏ ⵓⵥⵕⴼ 925 ⵉⵜⵜⵓⵍⵡⵏⵏ ⵙ ⵍⵎⵉⵏⴰ ⵜⴰⵣⴳⵣⴰⵡⵜ ⴷ ⵜⴰⵡⵔⴰⵖⵜ ⴷ ⵍⵎⵓⵔⵊⴰⵏ.',
    silverPurity: 'ⴰⵥⵕⴼ 925 · ⵍⵎⵉⵏⴰ ⵜⴰⵇⴱⵓⵔⵜ',
    dimensionsSummary: 'ⵉⵣⵔⵉ 48 ⵙⵎ · ⵜⴰⵏⴱⴰⵍⵜ ⵏ 5 ⵜⵊⴷⴷⵉⴳⵉⵏ',
    origin: 'ⵜⵉⵣⵏⵉⵜ, ⵍⵎⵖⵔⵉⴱ',
    craftsmanshipNote: 'ⴽⵓ ⵜⴰⵊⴷⴷⵉⴳⵜ ⵜⴻⵜⵜⵓⵥⴹⴰ ⵙ ⵓⴼⵉⵍⵓ ⵏ ⵓⵥⵕⴼ.',
  },
  'pdf-07-enamel-triple-drop-earrings': {
    title: 'ⵜⵉⵣⴰⵎⵉⵏ ⵏ ⵜⵉⵣⵏⵉⵜ ⵙ ⵍⵎⵉⵏⴰ ⴷ ⵍⵎⵓⵔⵊⴰⵏ',
    subtitle: 'ⴽⵕⴰⴹⵜ ⵜⵥⵓⵣⴰⴼⵉⵏ ⵏ ⵍⵎⵉⵏⴰ · ⵍⵎⵓⵔⵊⴰⵏ ⴰⵣⴳⴳⵯⴰⵖ',
    description:
      'ⵜⵉⵣⴰⵎⵉⵏ ⵏ ⵓⵥⵕⴼ 925 ⵙ ⴽⵕⴰⴹⵜ ⵜⵥⵓⵣⴰⴼⵉⵏ ⵏ ⵍⵎⵉⵏⴰ ⵉⵜⵜⵓⴼⴽⵉⵏ ⵙ ⵓⵥⵕⴼ ⵉⴼⵙⵙⵓⵙⵏ.',
    silverPurity: 'ⴰⵥⵕⴼ 925 · ⵍⵎⵉⵏⴰ ⴷ ⵍⵎⵓⵔⵊⴰⵏ',
    dimensionsSummary: 'ⵜⵉⵖⵣⵉ 74 ⵎⵎ · ⵜⵓⵔⵓⵜ 34 ⵎⵎ',
    origin: 'ⵜⵉⵣⵏⵉⵜ, ⵍⵎⵖⵔⵉⴱ',
    craftsmanshipNote: 'ⵜⵉⵣⵉⴱⴰⵜⵉⵏ ⵉⴼⵙⵙⵓⵙⵏ ⵉ ⵓⵎⵓⵙⵙⵓ ⵉⴼⵓⵍⴽⵉⵏ.',
  },
  'pdf-08-taghzout-sunburst-pendant': {
    title: 'ⵜⴰⵥⵓⵣⴰⴼⵜ ⵏ ⵜⴰⴼⵓⴽⵜ ⵏ ⵜⴰⵖⵣⵓⵜ',
    subtitle: 'ⵜⴰⴼⵉⵍⵜ ⵏ 16 ⵉⵣⵏⵉⴳⵏ · 7 ⵜⵎⵇⵇⴰ ⵏ ⵍⵎⵉⵏⴰ',
    description:
      'ⵜⴰⴼⵓⴽⵜ ⵏ ⵓⵥⵕⴼ 925 ⵙ 16 ⵉⵣⵏⵉⴳⵏ ⵏ ⵍⵎⵉⵏⴰ ⵜⴰⵣⴳⵣⴰⵡⵜ ⴷ ⵍⵎⵓⵔⵊⴰⵏ ⴰⵏⴰⵎⵎⴰⵙ.',
    silverPurity: 'ⴰⵥⵕⴼ ⵉⴷⵓⵙⵏ 925 · ⵍⵎⵉⵏⴰ',
    dimensionsSummary: 'ⵜⴰⵜⵜⵓⵢⵜ 92 ⵎⵎ · ⴰⵇⵓⵟⵟⵕ 62 ⵎⵎ',
    origin: 'ⵜⵉⵣⵏⵉⵜ ⴷ ⵡⴰⵟⵍⴰⵙ ⴰⵎⵥⵢⴰⵏ, ⵍⵎⵖⵔⵉⴱ',
    craftsmanshipNote: 'ⵜⴰⴼⵓⴽⵜ ⵜⴰⵎⴰⵣⵉⵖⵜ ⵉⵜⵜⵓⵍⵙⴰⵏ ⵙ ⵜⵣⵉⴱⵉⵜ ⵏ ⵓⵥⵕⴼ.',
  },
  'pdf-09-crimson-agate-parure-set': {
    title: 'ⴰⴳⵔⴰⵡ ⵏ ⵡⴰⵟⵍⴰⵙ ⴰⵎⵥⵢⴰⵏ ⵙ ⵍⵄⵇⵉⵇ ⴰⵣⴳⴳⵯⴰⵖ',
    subtitle: 'ⵉⵣⵔⵉ, ⵜⴰⵏⴱⴰⵍⵜ, ⵜⴰⵅⵡⵉⵎⵜ ⴷ ⵜⵣⴰⵎⵉⵏ',
    description:
      'ⴰⴳⵔⴰⵡ ⵏ ⵓⵥⵕⴼ 925 ⵉⵜⵜⵓⵙⵎⵉⵇⵏ ⵙ ⵍⵄⵇⵉⵇ ⴰⵣⴳⴳⵯⴰⵖ ⴷ ⵍⵎⵓⵔⵊⴰⵏ.',
    silverPurity: 'ⴰⵥⵕⴼ 925 · ⵍⵄⵇⵉⵇ ⴰⵣⴳⴳⵯⴰⵖ',
    dimensionsSummary: 'ⵉⵣⵔⵉ 47 ⵙⵎ · ⵜⴰⵏⴱⴰⵍⵜ 19.5 ⵙⵎ',
    origin: 'ⴰⵟⵍⴰⵙ ⴰⵎⵥⵢⴰⵏ, ⵍⵎⵖⵔⵉⴱ',
    craftsmanshipNote: 'ⴰⵙⵏⵖⵎⵙ ⵉⴼⵙⵙⵓⵙⵏ ⵉⵜⵜⵓⵎⵙⴰⵙⴰⵏ ⴷ ⵓⵎⴳⴳⵔⴹ.',
  },
  'pdf-10-gemstone-signet-rings': {
    title: 'ⵜⵉⵅⵡⵉⵎⵉⵏ ⵏ ⵜⵉⵣⵏⵉⵜ ⵙ ⵉⵥⵕⴰⵏ ⵉⴳⴰⵎⴰⵏⵏ',
    subtitle: 'ⵍⵄⵇⵉⵇ, ⵍⵓⵏⵉⴽⵙ, ⵍⴽⴰⵀⵔⴰⵎⴰⵏ ⴷ ⵓⵥⵕⵓ ⵏ ⵡⴰⵢⵔⴰⴷ',
    description:
      'ⵜⵉⵅⵡⵉⵎⵉⵏ ⵏ ⵓⵥⵕⴼ 925 ⵉⵜⵜⵓⵏⵇⴰⵛⵏ ⵙ ⵓⴼⵓⵙ ⴷ ⵉⵥⵕⴰⵏ ⵉⴳⴰⵎⴰⵏⵏ ⵙ ⵓⴽⵜⵓ ⵏ ⵓⵎⵉⵍⵉⵎⵉⵜⵔ.',
    silverPurity: 'ⴰⵥⵕⴼ 925 · ⵉⵥⵕⴰⵏ ⵉⴳⴰⵎⴰⵏⵏ',
    dimensionsSummary: 'ⵓⴷⵎ 20 ⵎⵎ · ⵜⴰⵅⴰⵜⴰⵎⵜ ⵉⵜⵜⵓⵏⵇⴰⵛⵏ',
    origin: 'ⵜⵉⵣⵏⵉⵜ ⴷ ⵎⵕⵕⴰⴽⵛ, ⵍⵎⵖⵔⵉⴱ',
    craftsmanshipNote: 'ⵔⵏⵓ +0.40 ⵎⵎ ⵃⵎⴰ ⴰⴷ ⵉⵣⵔⵉ ⵉⴼⵙⵙⵓⵙ ⴼ ⵓⴹⴰⴹ.',
  },
  'pdf-11-enamel-hinged-cuff-chain': {
    title: 'ⵜⴰⵏⴱⴰⵍⵜ ⵏ ⵜⵉⵣⵏⵉⵜ ⵙ ⵍⵎⵉⵏⴰ ⴷ ⵜⵣⵉⴱⵉⵜ',
    subtitle: 'ⵜⴰⵏⴱⴰⵍⵜ ⵉⵎⵓⵏⵏ ⵙ ⵓⵎⵙⵎⴰⵔ · ⵍⵎⵓⵔⵊⴰⵏ ⴷ ⵍⵎⵉⵏⴰ',
    description:
      'ⵜⴰⵏⴱⴰⵍⵜ ⵜⴰⵅⴰⵜⴰⵔⵜ ⵏ ⵓⵥⵕⴼ 925 ⵙ ⵍⵎⵉⵏⴰ ⵜⴰⵣⴳⵣⴰⵡⵜ ⴷ ⵜⴰⵡⵔⴰⵖⵜ ⴷ ⵍⵎⵓⵔⵊⴰⵏ.',
    silverPurity: 'ⴰⵥⵕⴼ 925 · ⵍⵎⵉⵏⴰ ⵏ ⵓⴼⵓⵙ',
    dimensionsSummary: 'ⵜⵓⵔⵓⵜ 48 ⵎⵎ · ⴰⵇⵇⴰⵏ ⵙ ⵓⵎⵙⵎⴰⵔ',
    origin: 'ⴰⵙⴰⵢⵔⴰⵔ ⵏ ⵜⵉⵣⵏⵉⵜ, ⵍⵎⵖⵔⵉⴱ',
    craftsmanshipNote: 'ⵉⵜⵜⵓⵇⵇⴰⵏ ⵙ ⵓⵎⵙⵎⴰⵔ ⵏ ⵓⵥⵕⴼ; ⵙⵜⵉ ⴰⴽⵜⵓ ⵉⵏⵖⴷⵏ.',
  },
  'pdf-12-antique-engraved-tazerzit-fibula': {
    title: 'ⵜⴰⵣⵔⵣⵉⵜ ⵜⴰⵇⴱⵓⵔⵜ ⵉⵜⵜⵓⵏⵇⴰⵛⵏ ⴷ ⵜⵉⴼⵉⵍⵉⵏ ⵏ ⵍⵎⵉⵏⴰ',
    subtitle: 'ⵜⴰⵣⵔⵣⵉⵜ ⵜⴰⵎⴽⵕⴰⴹⵜ ⵏ ⵓⵥⵕⴼ · ⵜⵉⴼⵉⵍⵉⵏ ⵙ ⵉⴷⵔⵉⵎⵏ',
    description:
      'ⵜⴰⵣⵔⵣⵉⵜ ⵜⴰⵎⴰⵣⵉⵖⵜ ⵜⴰⵇⴱⵓⵔⵜ ⵉⵜⵜⵓⵏⵇⴰⵛⵏ ⵙ ⵓⴼⵓⵙ ⴷ ⵜⵉⴼⵉⵍⵉⵏ ⵏ ⵍⵎⵉⵏⴰ ⴷ ⵉⴷⵔⵉⵎⵏ ⵏ ⵓⵥⵕⴼ.',
    silverPurity: 'ⴰⵥⵕⴼ ⴰⵇⴱⵓⵔ ⵉⵖⵓⴷⴰⵏ · ⵍⵎⵉⵏⴰ ⴷ ⵍⵄⵇⵉⵇ',
    dimensionsSummary: 'ⵜⴰⵣⵔⵣⵉⵜ 145 ⵎⵎ · ⵜⴰⵣⵉⴱⵉⵜ 28 ⵙⵎ',
    origin: 'ⴰⵟⵍⴰⵙ ⴰⵎⵥⵢⴰⵏ ⴷ ⵅⵏⵉⴼⵔⴰ, ⵍⵎⵖⵔⵉⴱ',
    craftsmanshipNote: 'ⴽⵓ ⴰⵎⵉⵍⵉⵎⵉⵜⵔ ⵉⵜⵜⵓⵏⵇⴰⵛ ⵙ ⵜⵖⴰⵔⴰⵙⵜ ⵜⴰⵇⴱⵓⵔⵜ.',
  },
  'pdf-13-ceremonial-crown-amber-suite': {
    title: 'ⴰⴳⵔⴰⵡ ⵏ ⵜⴰⵡⵏⵣⴰ ⵜⴰⴳⵍⴷⴰⵏⵜ ⴷ ⵍⴽⴰⵀⵔⴰⵎⴰⵏ',
    subtitle: 'ⵜⴰⵡⵏⵣⴰ ⵏ ⵓⵥⵕⴼ · ⵉⵣⵔⵉ ⵏ ⵍⴽⴰⵀⵔⴰⵎⴰⵏ ⴷ ⵜⵣⵉⴱⴰⵜⵉⵏ',
    description:
      'ⵜⴰⵡⵏⵣⴰ ⵜⴰⵎⴰⵣⵉⵖⵜ ⵏ ⵜⵙⵍⵉⵜ ⵙ ⵍⵎⵉⵏⴰ ⴷ ⵓⵣⵔⵉ ⵏ ⵍⴽⴰⵀⵔⴰⵎⴰⵏ ⴷ ⵍⵎⵓⵔⵊⴰⵏ.',
    silverPurity: 'ⴰⵥⵕⴼ 925 · ⵍⴽⴰⵀⵔⴰⵎⴰⵏ ⴷ ⵍⵎⵓⵔⵊⴰⵏ',
    dimensionsSummary: 'ⵜⴰⵡⵏⵣⴰ 56 ⵙⵎ · ⵉⵣⵔⵉ 48 ⵙⵎ',
    origin: 'ⴰⵟⵍⴰⵙ ⴰⵏⴰⵎⵎⴰⵙ ⴷ ⵜⵉⵣⵏⵉⵜ, ⵍⵎⵖⵔⵉⴱ',
    craftsmanshipNote: 'ⵉⵙⵎⵓⵏ ⵉⴼⴰⵍⴰⵏ ⵉ ⵓⵙⵎⵙⴰⵙⴰ ⵉⴼⵙⵙⵓⵙⵏ ⵖⴼ ⵓⴳⴰⵢⵢⵓ.',
  },
  'pdf-14-enamel-coin-hinged-cuffs': {
    title: 'ⵜⵉⴷⴱⴰⵍⵉⵏ ⵏ ⵓⵥⵕⴼ ⵙ ⵍⵎⵉⵏⴰ ⴷ ⵉⴷⵔⵉⵎⵏ',
    subtitle: 'ⵉⵥⵕⴰⵏ ⵉⵣⴳⵣⴰⵡⵏ ⴷ ⵉⵣⴳⴳⵯⴰⵖⵏ · ⵉⴷⵔⵉⵎⵏ ⵏ ⵓⵥⵕⴼ',
    description:
      'ⵜⵉⴷⴱⴰⵍⵉⵏ ⵜⵉⵎⴰⵣⵉⵖⵉⵏ ⵙ ⵍⵎⵉⵏⴰ ⵜⴰⵣⴳⵣⴰⵡⵜ ⴷ ⵜⴰⵡⵔⴰⵖⵜ ⴷ ⵉⴷⵔⵉⵎⵏ ⵏ ⵓⵥⵕⴼ.',
    silverPurity: 'ⴰⵥⵕⴼ 925 · ⵍⵎⵉⵏⴰ ⴷ ⵉⵥⵕⴰⵏ',
    dimensionsSummary: 'ⵜⵓⵔⵓⵜ 34 ⵎⵎ · ⴰⵇⵇⴰⵏ ⵙ ⵓⵎⵙⵎⴰⵔ',
    origin: 'ⵜⵉⵣⵏⵉⵜ ⴷ ⵙⵓⵙ, ⵍⵎⵖⵔⵉⴱ',
    craftsmanshipNote: 'ⵉⵜⵜⵓⵇⵇⴰⵏ ⵙ ⵓⵎⵙⵎⴰⵔ ⴷ ⵜⵣⵉⴱⵉⵜ ⵏ ⵓⵥⵕⴼ.',
  },
  'pdf-15-pinlock-cloisonne-bracelets': {
    title: 'ⵜⵉⵏⴱⴰⵍⵉⵏ ⵏ ⵜⵉⵣⵏⵉⵜ ⵙ ⵓⵎⵙⵎⴰⵔ ⴰⵃⵍⵣⵓⵏ',
    subtitle: 'ⴰⵎⵙⵎⴰⵔ ⴰⵃⵍⵣⵓⵏ · ⵉⵥⵕⴰⵏ ⵉⵣⴳⵣⴰⵡⵏ ⴷ ⵍⵎⵉⵏⴰ',
    description:
      'ⵜⵉⵏⴱⴰⵍⵉⵏ ⵏ ⵓⵥⵕⴼ 925 ⵙ ⵍⵎⵉⵏⴰ ⵜⴰⵣⴳⵣⴰⵡⵜ ⴷ ⵍⴽⴰⵀⵔⴰⵎⴰⵏ ⴷ ⵓⵎⵙⵎⴰⵔ ⴰⵃⵍⵣⵓⵏ.',
    silverPurity: 'ⴰⵥⵕⴼ 925 · ⵍⵎⵉⵏⴰ ⵜⴰⵎⴰⵣⵉⵖⵜ',
    dimensionsSummary: 'ⵜⵓⵔⵓⵜ 36 ⵎⵎ · ⴰⵇⵓⵟⵟⵕ 58–64 ⵎⵎ',
    origin: 'ⵜⵉⵣⵏⵉⵜ, ⵍⵎⵖⵔⵉⴱ',
    craftsmanshipNote: 'ⴰⵎⵙⵎⴰⵔ ⵉⵜⵜⵓⵇⵇⵏ ⵙ ⵜⵣⵉⴱⵉⵜ ⵏ ⵓⵥⵕⴼ ⵃⵎⴰ ⵓⵔ ⵉⵜⵜⵉⵊⵍⵓ.',
  },
  'pdf-16-articulated-coin-filigree-bangle': {
    title: 'ⵜⴰⵏⴱⴰⵍⵜ ⵏ ⵓⵥⵟⵟⴰ ⵏ ⵓⵥⵕⴼ ⴷ ⵉⴷⵔⵉⵎⵏ',
    subtitle: 'ⴰⵥⵟⵟⴰ ⵉⵕⵥⵎⵏ · ⵙⵉⵏ ⵉⵥⵕⴰⵏ ⵉⵣⴳⵣⴰⵡⵏ ⴷ ⵉⵣⴳⴳⵯⴰⵖⵏ',
    description:
      'ⵜⴰⵏⴱⴰⵍⵜ ⵏ ⵓⵥⵕⴼ 925 ⵉⴼⵙⵙⵓⵙⵏ ⵉ ⴽⵓ ⴰⵙⵙ ⵙ ⵓⵥⵟⵟⴰ ⵏ ⵓⵥⵕⴼ ⴷ ⵉⴷⵔⵉⵎⵏ.',
    silverPurity: 'ⴰⵥⵕⴼ 925 · ⵉⵥⵕⴰⵏ ⵉⵎⵥⵢⴰⵏⵏ',
    dimensionsSummary: 'ⵜⵓⵔⵓⵜ 18 ⵎⵎ · ⴰⵇⵓⵟⵟⵕ ⵉⵎⵙⴰⵙⴰⵏ',
    origin: 'ⵜⵉⵣⵏⵉⵜ, ⵍⵎⵖⵔⵉⴱ',
    craftsmanshipNote: 'ⴰⴽⵜⵓ ⵉⵏⵖⴷⵏ ⴳ ⵓⵎⵏⴰⵔ ⵃⵎⴰ ⴰⴷ ⵜⵎⵙⴰⵙⴰ ⴷ ⵓⴼⵓⵙ.',
  },
  'pdf-17-heritage-coral-coin-tassel-necklace': {
    title: 'ⵉⵣⵔⵉ ⵏ ⵍⵎⵓⵔⵊⴰⵏ, ⵜⵓⵔⴽⵡⴰⵣ ⴷ ⵉⴷⵔⵉⵎⵏ ⵏ ⵓⵥⵕⴼ',
    subtitle: '7 ⵜⵎⵉⴷⴰⵢⵉⵏ ⵉⵜⵜⵓⵏⵇⴰⵛⵏ · ⵜⴰⵅⵎⵙⵜ ⴷ ⵍⵎⵓⵔⵊⴰⵏ',
    description:
      'ⵉⵣⵔⵉ ⴰⵇⴱⵓⵔ ⵉⵙⵎⵓⵏⵏ ⵍⵎⵓⵔⵊⴰⵏ ⴷ ⵜⵓⵔⴽⵡⴰⵣ ⴷ 7 ⵉⴷⵔⵉⵎⵏ ⵏ ⵓⵥⵕⴼ ⴷ ⵜⵅⵎⵙⵜ.',
    silverPurity: 'ⴰⵥⵕⴼ ⴰⵇⴱⵓⵔ · ⵍⵎⵓⵔⵊⴰⵏ ⴷ ⵜⵓⵔⴽⵡⴰⵣ',
    dimensionsSummary: 'ⵜⵉⵖⵣⵉ 48 ⵙⵎ · ⵜⴰⵎⵉⴷⴰⵢⵜ 85 ⵎⵎ',
    origin: 'ⵜⴰⴼⵔⴰⵡⵜ ⴷ ⴷⵔⵄⴰ, ⵍⵎⵖⵔⵉⴱ',
    craftsmanshipNote: 'ⴽⵓ ⴰⴷⵔⵉⵎ ⵉⵜⵜⵓⵏⵇⴰⵛ ⵙ ⵓⴼⵓⵙ ⵙ ⵉⵣⵏⵉⴳⵏ ⵉⵇⴱⵓⵔⵏ.',
  },
  'pdf-18-tafraout-coral-bead-necklace': {
    title: 'ⵉⵣⵔⵉ ⵏ ⵜⴰⴼⵔⴰⵡⵜ ⵙ ⵍⵎⵓⵔⵊⴰⵏ ⴷ ⵜⴰⵇⵇⴰⵢⵜ ⵏ ⵓⵥⵕⴼ',
    subtitle: 'ⵙⵉⵏ ⵉⵇⵇⴰⵢⵏ ⵏ ⵍⵎⵓⵔⵊⴰⵏ · ⵜⴰⴽⵓⵔⵜ ⵏ ⵍⵎⵉⵏⴰ ⴷ ⵉⴷⵔⵉⵎⵏ',
    description:
      'ⵉⵣⵔⵉ ⵏ ⵜⴰⵙⵖⵜ ⵏ ⵡⴰⵟⵍⴰⵙ ⴰⵎⵥⵢⴰⵏ ⵉⵜⵜⵓⵥⴹⴰⵏ ⵙ ⵓⴼⵉⵍⵓ ⴰⵣⴳⴳⵯⴰⵖ ⴷ ⵍⵎⵓⵔⵊⴰⵏ ⴷ ⵓⵥⵕⴼ.',
    silverPurity: 'ⴰⵥⵕⴼ 925 · ⵜⴰⵇⵇⴰⵢⵜ ⵏ ⵍⵎⵉⵏⴰ ⴷ ⵍⵎⵓⵔⵊⴰⵏ',
    dimensionsSummary: 'ⴰⴼⵉⵍⵓ ⵉⵎⵙⴰⵙⴰⵏ 52 ⵙⵎ · ⵜⴰⴽⵓⵔⵜ 36 ⵎⵎ',
    origin: 'ⵜⴰⴼⵔⴰⵡⵜ, ⴰⵟⵍⴰⵙ ⴰⵎⵥⵢⴰⵏ, ⵍⵎⵖⵔⵉⴱ',
    craftsmanshipNote: 'ⵉⵜⵜⵓⵥⴹⴰ ⵙ ⵓⴼⵉⵍⵓ ⴰⵣⴳⴳⵯⴰⵖ ⵉⵎⵙⴰⵙⴰⵏ ⵉ ⵜⵉⵖⵣⵉ ⴽⵓⵍⵍⵓ.',
  },
  'pdf-19-royal-enamel-taj-crown': {
    title: 'ⵜⴰⵡⵏⵣⴰ ⵜⴰⴳⵍⴷⴰⵏⵜ ⵏ ⵜⵉⵣⵏⵉⵜ ⵙ ⵍⵎⵉⵏⴰ',
    subtitle: 'ⵜⴰⵡⵏⵣⴰ ⵏ ⵓⵥⵕⴼ ⵉⵜⵜⵓⵥⴹⴰⵏ · ⵜⵉⵣⵉⴱⴰⵜⵉⵏ ⵏ ⵓⵥⵕⴼ',
    description:
      'ⵜⴰⵡⵏⵣⴰ ⵏ ⵜⵙⵍⵉⵜ ⵜⴰⵎⴰⵣⵉⵖⵜ ⵙ ⵓⵥⵕⴼ 925 ⵉⴼⴰⵡⵏ ⴷ ⵍⵎⵉⵏⴰ ⵜⴰⵣⴳⵣⴰⵡⵜ ⴷ ⵜⴰⵣⵔⵇⵉⵜ.',
    silverPurity: 'ⴰⵥⵕⴼ 925 ⵉⴼⴰⵡⵏ · ⵍⵎⵉⵏⴰ',
    dimensionsSummary: 'ⵜⴰⵜⵜⵓⵢⵜ 12 ⵙⵎ · ⵜⵉⵣⵉⴱⴰⵜⵉⵏ 24 ⵙⵎ',
    origin: 'ⴰⵙⴰⵢⵔⴰⵔ ⵏ ⵜⵉⵣⵏⵉⵜ, ⵍⵎⵖⵔⵉⴱ',
    craftsmanshipNote: 'ⵜⵉⵣⵉⴱⴰⵜⵉⵏ ⵏ ⵓⴼⵍⵍⴰ ⴰⵔ ⵜⵜⴰⵡⵙⵏⵜ ⴳ ⵓⵙⵔⵙ ⵏ ⵜⴰⵡⵏⵣⴰ ⵖⴼ ⵓⴳⴰⵢⵢⵓ.',
  },
  'pdf-20-antique-oxidized-taounza-crown': {
    title: 'ⵜⴰⵡⵏⵣⴰ ⵜⴰⵇⴱⵓⵔⵜ ⵏ ⵓⵥⵕⴼ ⵉⵜⵜⵓⵙⵎⵉⵇⵏ',
    subtitle: 'ⵜⴰⵡⵏⵣⴰ ⵏ ⵓⵥⵕⴼ ⴰⵇⴱⵓⵔ · ⵉⵥⵕⴰⵏ ⵉⵣⴳⵣⴰⵡⵏ ⴷ ⵉⵣⴳⴳⵯⴰⵖⵏ',
    description:
      'ⵜⴰⵡⵏⵣⴰ ⵜⴰⵇⴱⵓⵔⵜ ⵏ ⵓⵥⵕⴼ ⵉⵜⵜⵓⵙⵎⵉⵇⵏ ⵙ ⵉⵥⵕⴰⵏ ⵏ ⵣⵣⵓⵎⵓⵕⵕⵓⴷ ⴷ ⵍⵢⴰⵇⵓⵜ ⴷ ⵉⴷⵔⵉⵎⵏ.',
    silverPurity: 'ⴰⵥⵕⴼ ⴰⵇⴱⵓⵔ 925 · ⵉⵥⵕⴰⵏ ⵉⵜⵜⵓⴱⴱⵉⵏ',
    dimensionsSummary: 'ⵜⴰⵜⵜⵓⵢⵜ 11.5 ⵙⵎ · ⵜⵉⵣⵉⴱⴰⵜⵉⵏ 22 ⵙⵎ',
    origin: 'ⴰⵟⵍⴰⵙ ⴰⵏⴰⵎⵎⴰⵙ ⴷ ⵜⵉⵣⵏⵉⵜ, ⵍⵎⵖⵔⵉⴱ',
    craftsmanshipNote: 'ⴰⵙⵎⵉⵇ ⵏ ⵓⴼⵓⵙ ⴰⵔ ⵉⵙⴼⴰⵡ ⴽⵓ ⴰⵣⵏⵉⴳ ⵏ ⵓⵥⵕⴼ.',
  },
};

export function resolveCategoryZgh(slug: string, fallbackName: string, fallbackDesc: string): ZghCategoryTranslation {
  return (
    ZGH_CATEGORY_TRANSLATIONS[slug] || {
      name: fallbackName,
      description: fallbackDesc,
    }
  );
}

export function resolveCollectionZgh(slug: string, fallbackName: string, fallbackDesc: string): ZghCategoryTranslation {
  return (
    ZGH_COLLECTION_TRANSLATIONS[slug] || {
      name: fallbackName,
      description: fallbackDesc,
    }
  );
}

export function resolveProductZgh(
  idOrSlug: string,
  fallbacks: {
    title: string;
    subtitle: string;
    description: string;
    silverPurity: string;
    dimensionsSummary: string;
    origin: string;
    craftsmanshipNote: string;
  }
): ZghProductTranslation {
  return (
    ZGH_PRODUCT_TRANSLATIONS[idOrSlug] || {
      title: fallbacks.title,
      subtitle: fallbacks.subtitle,
      description: fallbacks.description,
      silverPurity: fallbacks.silverPurity,
      dimensionsSummary: fallbacks.dimensionsSummary,
      origin: fallbacks.origin,
      craftsmanshipNote: fallbacks.craftsmanshipNote,
    }
  );
}
