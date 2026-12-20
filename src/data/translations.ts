import { AmazighBraceletTier, AmazighRingTier, FitPreference, Locale } from '../types/sizing';

interface TranslationBundle {
  brand: string;
  navRings: string;
  navBracelets: string;
  navBestSellers: string;
  navCraft: string;
  navContact: string;
  openSizeGuide: string;
  atelierEyebrow: string;
  heroHeadline: string;
  heroSubheadline: string;
  bagLabel: string;
  selectPieceLabel: string;
  pieceRingTab: string;
  pieceBraceletTab: string;
  appliedSizeHeading: string;
  noSizeSelected: string;
  sizeConfirmedBadge: string;
  launchSizeGuideCta: string;
  adjustSizeCta: string;
  reservePieceCta: string;
  addedToBagMessage: string;
  specsMaterial: string;
  specsDimensions: string;
  specsWeight: string;
  specsOrigin: string;
  craftSectionEyebrow: string;
  craftSectionTitle: string;
  craftCards: Array<{ title: string; body: string }>;
  bestSellersEyebrow: string;
  bestSellersTitle: string;
  bestSellersSubtitle: string;
  bestSellerReviewsLabel: string;
  bestSellerMeasureBtn: string;
  bestSellerAddBtn: string;
  contactEyebrow: string;
  contactTitle: string;
  contactSubtitle: string;
  contactWorkshopLabel: string;
  contactWorkshopValue: string;
  contactSalonLabel: string;
  contactSalonValue: string;
  contactEmailLabel: string;
  contactHoursLabel: string;
  contactHoursValue: string;
  contactFormName: string;
  contactFormEmail: string;
  contactFormTopic: string;
  contactTopics: string[];
  contactFormMessage: string;
  contactFormMessagePlaceholder: string;
  contactSubmit: string;
  contactSuccessTitle: string;
  contactSuccessBody: string;
  contactReset: string;
  whatsappLabel: string;
  whatsappTitle: string;
  whatsappSubtitle: string;
  whatsappOpenChat: string;
  whatsappCopy: string;
  whatsappCopied: string;
  whatsappGreeting: string;
  footerNote: string;
  footerAtelier: string;

  // Modal general
  modalTitle: string;
  modalSubtitle: string;
  closeLabel: string;
  modeRings: string;
  modeBracelets: string;
  tabConverter: string;
  tabScreenSizer: string;
  tabMeasureGuide: string;
  tabWristCalculator: string;
  tabCuffGuide: string;

  // Ring converter
  inputByDiameter: string;
  inputByCircumference: string;
  measuredFingerLabel: string;
  recommendedOrderLabel: string;
  bandWidthToggleLabel: string;
  bandSlender: string;
  bandWideAmazigh: string;
  wideBandNote: string;
  statDiameter: string;
  statCircumference: string;
  statUs: string;
  statUk: string;
  statAmazigh: string;
  statMaFr: string;
  ringChartTitle: string;
  ringChartHint: string;

  // On-screen calibrated ring sizer
  calibrationTitle: string;
  calibrationInstructions: string;
  calibrationCardLabel: string;
  calibrationScaleLabel: string;
  resetCalibration: string;
  placeRingTitle: string;
  placeRingInstructions: string;
  decreaseSize: string;
  increaseSize: string;

  // Measure guide
  measureMethodStringTitle: string;
  measureMethodStringSteps: string[];
  measureMethodExistingTitle: string;
  measureMethodExistingSteps: string[];
  measureTipsTitle: string;
  measureTips: string[];

  // Bracelet & cuff
  wristCircumferenceLabel: string;
  fitPreferenceLabel: string;
  fitOptions: Record<FitPreference, { label: string; desc: string }>;
  braceletStyleLabel: string;
  styleOpenCuff: string;
  styleHingedBangle: string;
  cuffOpeningLabel: string;
  cuffOpeningHint: string;
  braceletDiagramTitle: string;
  cuffWidthLabel: string;
  innerDiameterOut: string;
  innerCircumferenceOut: string;
  amazighTierOut: string;
  cuffGapOut: string;
  closedHingeValue: string;
  braceletTableTitle: string;
  colTier: string;
  colInnerDiameter: string;
  colWristRange: string;
  colGap: string;
  colWidthWeight: string;

  // Apply footer
  applySizeCta: string;
  selectedSummaryPrefix: string;

  // Amazigh tiers
  ringTiers: Record<AmazighRingTier, { label: string; note: string }>;
  braceletTiers: Record<AmazighBraceletTier, { label: string; region: string }>;

  // Bag drawer
  bagTitle: string;
  bagEmpty: string;
  bagTotal: string;
  bagRemove: string;
  bagClear: string;
  bagCheckoutNote: string;
}

export const TRANSLATIONS: Record<Locale, TranslationBundle> = {
  en: {
    brand: 'TAZRZIT',
    navRings: 'Rings',
    navBracelets: 'Bracelets',
    navBestSellers: 'Best Sellers',
    navCraft: 'Craftsmanship',
    navContact: 'Contact Us',
    openSizeGuide: 'Open Size Guide',
    atelierEyebrow: 'Tiznit & Anti-Atlas Silver Atelier',
    heroHeadline: 'Precision Sizing for Handcrafted Amazigh Silver',
    heroSubheadline:
      'Calibrate your exact millimeter diameter, compare US, UK, and Moroccan artisanal references, and apply your verified fit directly to each piece.',
    bagLabel: 'Atelier Bag',
    selectPieceLabel: 'Select Atelier Piece',
    pieceRingTab: 'Ring · Takhwimt',
    pieceBraceletTab: 'Bracelet · Tanbalt',
    appliedSizeHeading: 'Your Verified Size',
    noSizeSelected: 'No size calibrated yet — open the guide to measure in mm.',
    sizeConfirmedBadge: 'Size Applied',
    launchSizeGuideCta: 'Measure & Select Size',
    adjustSizeCta: 'Adjust Size in Guide',
    reservePieceCta: 'Add Sized Piece to Bag',
    addedToBagMessage: 'Added to your Atelier Bag with verified sizing.',
    specsMaterial: 'Material',
    specsDimensions: 'Proportions',
    specsWeight: 'Weight',
    specsOrigin: 'Origin',
    craftSectionEyebrow: 'Artisanal Fit Principles',
    craftSectionTitle: 'Why Millimeters Matter in Amazigh Jewelry',
    craftCards: [
      {
        title: '01. Hand-Chiseled Tolerance',
        body: 'Each Tiznit ring and Tafraout cuff is hammered and engraved by hand. Specifying your true inner millimeter diameter ensures authentic proportions without compromising bezel geometry.',
      },
      {
        title: '02. Wide-Bezel Compensation',
        body: 'Traditional Amazigh statement rings rise 18 to 35 mm along the finger. A +0.40 mm (+½ US) allowance prevents constriction over the lower knuckle.',
      },
      {
        title: '03. Lateral Open-Cuff Wear',
        body: 'Heavy silver cuffs should be slipped sideways across the narrow edge of the wrist through a 24–31 mm opening rather than flexed open each day.',
      },
    ],
    bestSellersEyebrow: 'Signature Pieces',
    bestSellersTitle: 'Best Sellers',
    bestSellersSubtitle:
      'Most-requested Anti-Atlas silver creations, hand-finished to your exact millimeter specification.',
    bestSellerReviewsLabel: 'reviews',
    bestSellerMeasureBtn: 'Measure Size',
    bestSellerAddBtn: 'Add to Bag',
    contactEyebrow: 'Private Atelier Concierge',
    contactTitle: 'Contact Us',
    contactSubtitle:
      'Need millimeter sizing guidance, custom bezel proportions, or a bespoke Tiznit commission? Reach our silversmith concierge directly.',
    contactWorkshopLabel: 'Silversmith Atelier',
    contactWorkshopValue: 'Quartier Artisanat, Tiznit 85000, Morocco',
    contactSalonLabel: 'Private Showroom',
    contactSalonValue: 'Racine District, Casablanca, Morocco',
    contactEmailLabel: 'Direct Email',
    contactHoursLabel: 'Atelier Hours',
    contactHoursValue: 'Mon – Sat · 10:00 – 19:00 (GMT+1)',
    contactFormName: 'Full Name',
    contactFormEmail: 'Email or Phone',
    contactFormTopic: 'Inquiry Subject',
    contactTopics: [
      'Ring & Bracelet Millimeter Sizing',
      'Bespoke Amazigh Commission',
      'Existing Reservation & Delivery',
    ],
    contactFormMessage: 'Your Message',
    contactFormMessagePlaceholder: 'Share your wrist or finger measurement, or piece SKU...',
    contactSubmit: 'Send Inquiry',
    contactSuccessTitle: 'Inquiry Received',
    contactSuccessBody:
      'Thank you. A TAZRZIT sizing specialist will respond to you shortly with artisanal guidance.',
    contactReset: 'Send Another Message',
    whatsappLabel: 'WhatsApp Concierge',
    whatsappTitle: 'TAZRZIT WhatsApp Concierge',
    whatsappSubtitle: 'Message our Tiznit sizing advisor directly with your piece and millimeter measurement.',
    whatsappOpenChat: 'Continue to WhatsApp',
    whatsappCopy: 'Copy Message',
    whatsappCopied: 'Copied',
    whatsappGreeting: 'Hello TAZRZIT Atelier, I would like sizing guidance for:',
    footerNote: 'TAZRZIT Moroccan Heritage Jewelry · All prices in Moroccan Dirham (MAD)',
    footerAtelier: 'Handcrafted in Tiznit & Casablanca',

    modalTitle: 'Interactive Ring & Bracelet Size Guide',
    modalSubtitle: 'Millimeter precision · US, UK & Amazigh artisanal standards',
    closeLabel: 'Close',
    modeRings: 'Rings (Takhwimt)',
    modeBracelets: 'Bracelets & Cuffs (Tanbalt)',
    tabConverter: 'Millimeter Converter',
    tabScreenSizer: 'On-Screen Ring Sizer',
    tabMeasureGuide: 'How to Measure',
    tabWristCalculator: 'Wrist & Fit Calculator',
    tabCuffGuide: 'Cuff Opening & Tiers',

    inputByDiameter: 'Inner Diameter (mm)',
    inputByCircumference: 'Circumference (mm)',
    measuredFingerLabel: 'Measured Finger Dimension',
    recommendedOrderLabel: 'Recommended Order Size',
    bandWidthToggleLabel: 'Ring Shank Profile',
    bandSlender: 'Slender Band (< 6 mm)',
    bandWideAmazigh: 'Wide Amazigh Band (12–32 mm)',
    wideBandNote: 'Includes +0.40 mm artisanal allowance for wide statement shanks.',
    statDiameter: 'Inner Diameter',
    statCircumference: 'Circumference',
    statUs: 'US / Canada',
    statUk: 'UK / Australia',
    statAmazigh: 'Amazigh Tier',
    statMaFr: 'Moroccan / EU',
    ringChartTitle: 'International & Artisanal Ring Matrix',
    ringChartHint: 'Select any row to lock that measurement',

    calibrationTitle: 'Step 1 · Calibrate Screen Scale (85.6 mm Card)',
    calibrationInstructions:
      'Hold a standard bank or ID card against your screen and adjust the slider until this outline matches its exact width.',
    calibrationCardLabel: 'Standard Card Width · 85.60 mm',
    calibrationScaleLabel: 'Scale',
    resetCalibration: 'Reset',
    placeRingTitle: 'Step 2 · Place an Existing Ring on the Circle',
    placeRingInstructions:
      'Align the inside edge of a well-fitting ring with the gold circle below. Adjust size until the inner metallic rim kisses the circle.',
    decreaseSize: 'Smaller',
    increaseSize: 'Larger',

    measureMethodStringTitle: 'Paper Strip or Thread Method (Circumference)',
    measureMethodStringSteps: [
      'Cut a non-stretch paper strip 6 mm wide and wrap it comfortably around the base of your finger.',
      'Mark the overlap cleanly with a fine pen, keeping enough ease to clear the knuckle.',
      'Lay the strip flat against a millimeter ruler to read your inner circumference (44–68 mm).',
    ],
    measureMethodExistingTitle: 'Existing Ring Method (Inner Diameter)',
    measureMethodExistingSteps: [
      'Select a ring that fits the intended finger comfortably—especially one with a similar band width.',
      'Measure strictly from inside edge to inside edge across the widest center point in millimeters.',
      'Exclude the silver wall thickness; enter the inner millimeter span into the converter.',
    ],
    measureTipsTitle: 'Tiznit Atelier Fit Notes',
    measureTips: [
      'Measure in the evening when fingers are warm; cold mornings reduce circumference by up to 1.5 mm.',
      'Wide Amazigh bezels naturally anchor higher on the phalanx—step up +0.40 mm if between sizes.',
      'For thumb or index wear, confirm knuckle width before finalizing your ring diameter.',
    ],

    wristCircumferenceLabel: 'Bare Wrist Circumference',
    fitPreferenceLabel: 'Fit Preference',
    fitOptions: {
      snug: { label: 'Snug (+10 mm)', desc: 'Close architectural contour' },
      classic: { label: 'Classic (+15 mm)', desc: 'Balanced everyday drape' },
      relaxed: { label: 'Relaxed (+20 mm)', desc: 'Fluid ceremonial movement' },
    },
    braceletStyleLabel: 'Bracelet Construction',
    styleOpenCuff: 'Open Cuff (Tanbalt)',
    styleHingedBangle: 'Hinged / Closed Bangle (Deblij)',
    cuffOpeningLabel: 'Cuff Opening Gap',
    cuffOpeningHint: '24–31 mm enables sideways slip-on without bending engraved silver.',
    braceletDiagramTitle: 'Live Wrist & Open-Cuff Geometry',
    cuffWidthLabel: 'Artisanal Width',
    innerDiameterOut: 'Inner Diameter',
    innerCircumferenceOut: 'Inner Circumference',
    amazighTierOut: 'Moroccan Artisanal Tier',
    cuffGapOut: 'Cuff Gap Opening',
    closedHingeValue: 'Closed Hinge',
    braceletTableTitle: 'Traditional Amazigh Cuff & Bangle Reference',
    colTier: 'Artisanal Tier',
    colInnerDiameter: 'Inner Diameter',
    colWristRange: 'Wrist Span',
    colGap: 'Opening Gap',
    colWidthWeight: 'Width & Weight',

    applySizeCta: 'Apply Size to Product',
    selectedSummaryPrefix: 'Selected Specification',

    ringTiers: {
      petite: { label: 'Main Fine · Petite', note: 'Delicate fingers · Tiznit fine gauge' },
      standard: { label: 'Atelier Standard', note: 'Classic ring & middle finger fit' },
      statement: { label: 'Statement · Index', note: 'Carved bezel & unisex proportions' },
      ceremonial: { label: 'Grand · Thumb / Ceremonial', note: 'Full sovereign Anti-Atlas signet' },
    },
    braceletTiers: {
      petite: { label: 'Main Fine · Petite', region: 'Tiznit slender wrist gauge' },
      standard: { label: 'Standard · Moyen', region: 'Classic Anti-Atlas cuff proportion' },
      ceremonial: { label: 'Ceremonial · Grand', region: 'Khenifra & Tafraout heirloom gauge' },
    },

    bagTitle: 'Atelier Reservation Bag',
    bagEmpty: 'Your reservation bag is currently empty. Measure and apply a size to reserve a piece.',
    bagTotal: 'Estimated Total',
    bagRemove: 'Remove',
    bagClear: 'Clear Bag',
    bagCheckoutNote: 'Hand-finished to your applied millimeter specification in Tiznit before dispatch.',
  },

  fr: {
    brand: 'TAZRZIT',
    navRings: 'Bagues',
    navBracelets: 'Bracelets',
    navBestSellers: 'Meilleures Ventes',
    navCraft: 'Savoir-Faire',
    navContact: 'Contactez-nous',
    openSizeGuide: 'Guide des Tailles',
    atelierEyebrow: 'Atelier d’Orfèvrerie · Tiznit & Anti-Atlas',
    heroHeadline: 'Précision de Mesure pour l’Argent Amazigh',
    heroSubheadline:
      'Calibrez votre diamètre exact en millimètres, convertissez entre standards US, UK et mesures artisanales marocaines, et appliquez votre taille à la pièce.',
    bagLabel: 'Sélection',
    selectPieceLabel: 'Choisir une Pièce',
    pieceRingTab: 'Bague · Takhwimt',
    pieceBraceletTab: 'Manchette · Tanbalt',
    appliedSizeHeading: 'Votre Taille Vérifiée',
    noSizeSelected: 'Aucune taille calibrée — ouvrez le guide pour mesurer en mm.',
    sizeConfirmedBadge: 'Taille Appliquée',
    launchSizeGuideCta: 'Mesurer & Choisir la Taille',
    adjustSizeCta: 'Modifier dans le Guide',
    reservePieceCta: 'Ajouter la Pièce à la Sélection',
    addedToBagMessage: 'Ajouté à votre sélection avec vos dimensions vérifiées.',
    specsMaterial: 'Matière',
    specsDimensions: 'Proportions',
    specsWeight: 'Poids',
    specsOrigin: 'Origine',
    craftSectionEyebrow: 'Principes de Mesure Artisanale',
    craftSectionTitle: 'L’Importance du Millimètre dans le Bijou Amazigh',
    craftCards: [
      {
        title: '01. Tolérance Ciselée à la Main',
        body: 'Chaque bague de Tiznit et manchette de Tafraout est martelée et gravée à la main. Le millimètre intérieur garantit un ajustement fidèle sans altérer le décor.',
      },
      {
        title: '02. Compensation des Plateaux Larges',
        body: 'Les bagues amazighes traditionnelles s’élèvent sur 18 à 35 mm. Une marge de +0,40 mm (+½ taille US) évite toute pression sur l’articulation.',
      },
      {
        title: '03. Port Latéral des Manchettes',
        body: 'Une manchette en argent massif ne doit jamais être tordue quotidiennement : une ouverture de 24 à 31 mm permet de la glisser par le côté du poignet.',
      },
    ],
    bestSellersEyebrow: 'Pièces Signatures',
    bestSellersTitle: 'Meilleures Ventes',
    bestSellersSubtitle:
      'Nos créations en argent de l’Anti-Atlas les plus prisées, ajustées au millimètre près.',
    bestSellerReviewsLabel: 'avis',
    bestSellerMeasureBtn: 'Mesurer la Taille',
    bestSellerAddBtn: 'Ajouter',
    contactEyebrow: 'Conciergerie de l’Atelier',
    contactTitle: 'Contactez-nous',
    contactSubtitle:
      'Besoin d’un conseil millimétrique, d’un ajustement sur mesure ou d’une commande spéciale de Tiznit ? Écrivez à notre équipe.',
    contactWorkshopLabel: 'Atelier d’Orfèvrerie',
    contactWorkshopValue: 'Quartier Artisanat, Tiznit 85000, Maroc',
    contactSalonLabel: 'Salon Privé',
    contactSalonValue: 'Quartier Racine, Casablanca, Maroc',
    contactEmailLabel: 'E-mail Direct',
    contactHoursLabel: 'Horaires',
    contactHoursValue: 'Lun – Sam · 10:00 – 19:00 (GMT+1)',
    contactFormName: 'Nom Complet',
    contactFormEmail: 'E-mail ou Téléphone',
    contactFormTopic: 'Objet de la Demande',
    contactTopics: [
      'Conseil de Taille Bague & Manchette',
      'Commande Amazighe Sur Mesure',
      'Suivi de Réservation & Livraison',
    ],
    contactFormMessage: 'Votre Message',
    contactFormMessagePlaceholder: 'Indiquez votre tour de poignet, diamètre ou référence SKU...',
    contactSubmit: 'Envoyer la Demande',
    contactSuccessTitle: 'Demande Transmise',
    contactSuccessBody:
      'Merci. Un conseiller TAZRZIT vous répondra rapidement avec nos recommandations artisanales.',
    contactReset: 'Nouveau Message',
    whatsappLabel: 'WhatsApp Atelier',
    whatsappTitle: 'Conciergerie WhatsApp TAZRZIT',
    whatsappSubtitle: 'Écrivez directement à notre conseiller de Tiznit avec votre pièce et votre mesure en mm.',
    whatsappOpenChat: 'Ouvrir WhatsApp',
    whatsappCopy: 'Copier le message',
    whatsappCopied: 'Copié',
    whatsappGreeting: 'Bonjour Atelier TAZRZIT, je souhaite un conseil de taille pour :',
    footerNote: 'TAZRZIT Haute Joaillerie Amazighe · Tarifs en Dirham Marocain (MAD)',
    footerAtelier: 'Façonné à la main à Tiznit & Casablanca',

    modalTitle: 'Guide Interactif Bagues & Bracelets',
    modalSubtitle: 'Précision millimétrique · Références US, UK & artisanales amazighes',
    closeLabel: 'Fermer',
    modeRings: 'Bagues (Takhwimt)',
    modeBracelets: 'Bracelets & Manchettes (Tanbalt)',
    tabConverter: 'Convertisseur mm',
    tabScreenSizer: 'Baguier à l’Écran',
    tabMeasureGuide: 'Comment Mesurer',
    tabWristCalculator: 'Calculateur Poignet',
    tabCuffGuide: 'Ouverture & Gabarits',

    inputByDiameter: 'Diamètre Intérieur (mm)',
    inputByCircumference: 'Circonférence (mm)',
    measuredFingerLabel: 'Mesure Brute du Doigt',
    recommendedOrderLabel: 'Taille Recommandée',
    bandWidthToggleLabel: 'Profil de l’Anneau',
    bandSlender: 'Anneau Fin (< 6 mm)',
    bandWideAmazigh: 'Anneau Large Amazigh (12–32 mm)',
    wideBandNote: 'Inclut +0,40 mm de confort artisanal pour les anneaux larges.',
    statDiameter: 'Diamètre Int.',
    statCircumference: 'Circonférence',
    statUs: 'US / Canada',
    statUk: 'UK / Australie',
    statAmazigh: 'Gabarit Amazigh',
    statMaFr: 'Maroc / EU',
    ringChartTitle: 'Tableau de Correspondance International & Artisanal',
    ringChartHint: 'Cliquez sur une ligne pour sélectionner cette mesure',

    calibrationTitle: 'Étape 1 · Calibrer l’Échelle de l’Écran (Carte 85,6 mm)',
    calibrationInstructions:
      'Placez une carte bancaire ou pièce d’identité standard sur l’écran et ajustez le curseur jusqu’à faire correspondre sa largeur exacte.',
    calibrationCardLabel: 'Largeur Carte Standard · 85,60 mm',
    calibrationScaleLabel: 'Échelle',
    resetCalibration: 'Réinitialiser',
    placeRingTitle: 'Étape 2 · Posez une Bague Existante sur le Cercle',
    placeRingInstructions:
      'Alignez le bord intérieur d’une bague à votre taille avec le cercle doré ci-dessous jusqu’à épouser exactement l’intérieur de l’anneau.',
    decreaseSize: 'Réduire',
    increaseSize: 'Agrandir',

    measureMethodStringTitle: 'Méthode du Ruban Papier (Circonférence)',
    measureMethodStringSteps: [
      'Découpez une bandelette de papier non extensible de 6 mm et enroulez-la à la base du doigt.',
      'Marquez le point de jonction au stylo fin en veillant à pouvoir passer l’articulation.',
      'Mesurez la longueur à plat sur une règle graduée en millimètres (44–68 mm).',
    ],
    measureMethodExistingTitle: 'Méthode de la Bague Existante (Diamètre Intérieur)',
    measureMethodExistingSteps: [
      'Choisissez une bague confortable portée au même doigt et de largeur comparable.',
      'Mesurez uniquement l’espace intérieur d’un bord à l’autre au centre exact en millimètres.',
      'N’incluez pas l’épaisseur du métal ; saisissez la valeur obtenue dans le convertisseur.',
    ],
    measureTipsTitle: 'Conseils de l’Atelier de Tiznit',
    measureTips: [
      'Prenez votre mesure en fin de journée ; le froid matinal peut réduire le tour de doigt jusqu’à 1,5 mm.',
      'Les plateaux amazighs couvrent la phalange : ajoutez +0,40 mm entre deux tailles.',
      'Pour l’index ou le pouce, vérifiez le passage de la jointure avant validation.',
    ],

    wristCircumferenceLabel: 'Tour de Poignet Nu',
    fitPreferenceLabel: 'Préférence de Port',
    fitOptions: {
      snug: { label: 'Ajusté (+10 mm)', desc: 'Maintien architectural proche' },
      classic: { label: 'Classique (+15 mm)', desc: 'Équilibre quotidien idéal' },
      relaxed: { label: 'Souple (+20 mm)', desc: 'Aisance cérémonielle fluide' },
    },
    braceletStyleLabel: 'Structure du Bracelet',
    styleOpenCuff: 'Manchette Ouverte (Tanbalt)',
    styleHingedBangle: 'Jonc à Charnière (Deblij)',
    cuffOpeningLabel: 'Ouverture de Passage',
    cuffOpeningHint: '24–31 mm permettent un enfilage latéral sans fléchir l’argent gravé.',
    braceletDiagramTitle: 'Géométrie Poignet & Manchette en Direct',
    cuffWidthLabel: 'Largeur Artisanale',
    innerDiameterOut: 'Diamètre Intérieur',
    innerCircumferenceOut: 'Circonférence Int.',
    amazighTierOut: 'Gabarit Artisanal Marocain',
    cuffGapOut: 'Ouverture (Gap)',
    closedHingeValue: 'Charnière Fermée',
    braceletTableTitle: 'Référentiel des Manchettes Amazighes Traditionnelles',
    colTier: 'Gabarit Artisanal',
    colInnerDiameter: 'Diamètre Int.',
    colWristRange: 'Poignet',
    colGap: 'Ouverture',
    colWidthWeight: 'Largeur & Poids',

    applySizeCta: 'Appliquer la Taille à la Pièce',
    selectedSummaryPrefix: 'Spécification Sélectionnée',

    ringTiers: {
      petite: { label: 'Main Fine · Petite', note: 'Doigts fins · Calibre Tiznit' },
      standard: { label: 'Standard Atelier', note: 'Port classique annulaire & majeur' },
      statement: { label: 'Statement · Index', note: 'Plateau sculpté & port mixte' },
      ceremonial: { label: 'Grand · Pouce / Cérémonie', note: 'Chevalière souveraine Anti-Atlas' },
    },
    braceletTiers: {
      petite: { label: 'Main Fine · Petite', region: 'Gabarit poignet fin de Tiznit' },
      standard: { label: 'Standard · Moyen', region: 'Proportion classique Anti-Atlas' },
      ceremonial: { label: 'Cérémonial · Grand', region: 'Gabarit d’apparat Khénifra & Tafraout' },
    },

    bagTitle: 'Sélection de l’Atelier',
    bagEmpty: 'Votre sélection est vide. Calibrez et appliquez une taille pour réserver une pièce.',
    bagTotal: 'Total Estimé',
    bagRemove: 'Retirer',
    bagClear: 'Vider',
    bagCheckoutNote: 'Chaque pièce est ajustée au millimètre près dans notre atelier de Tiznit avant expédition.',
  },

  ar: {
    brand: 'TAZRZIT',
    navRings: 'الخواتم',
    navBracelets: 'الأساور',
    navBestSellers: 'المنتجات الأكثر مبيعاً',
    navCraft: 'الحرفية',
    navContact: 'تواصل معنا',
    openSizeGuide: 'دليل المقاسات',
    atelierEyebrow: 'محترف صياغة الفضة الأمازيغية · تيزنيت والأطلس الصغير',
    heroHeadline: 'دقة القياس لصياغة الفضة الأمازيغية الفاخرة',
    heroSubheadline:
      'اضبط مقاسك الدقيق بالمليمتر، قارن بين المعايير الأمريكية والبريطانية والمغربية التقليدية، وطبّق المقاس المعتمد مباشرة على القطعة المختارة.',
    bagLabel: 'حقيبة المحترف',
    selectPieceLabel: 'اختر القطعة',
    pieceRingTab: 'خاتم · تاخويمت',
    pieceBraceletTab: 'سوار · تانبالت',
    appliedSizeHeading: 'المقاس المعتمد للقطعة',
    noSizeSelected: 'لم يتم تحديد المقاس بعد — افتح الدليل للقياس بالمليمتر.',
    sizeConfirmedBadge: 'تم اعتماد المقاس',
    launchSizeGuideCta: 'قياس واختيار المقاس',
    adjustSizeCta: 'تعديل المقاس في الدليل',
    reservePieceCta: 'إضافة القطعة بالمقاس المحدد',
    addedToBagMessage: 'تمت الإضافة إلى حقيبة المحترف مع اعتماد القياس الدقيق.',
    specsMaterial: 'المعدن',
    specsDimensions: 'الأبعاد',
    specsWeight: 'الوزن',
    specsOrigin: 'المصدر',
    craftSectionEyebrow: 'أسس القياس الحرفي',
    craftSectionTitle: 'لماذا يُعد المليمتر أساساً في الحلي الأمازيغية',
    craftCards: [
      {
        title: '01. دقة الصياغة اليدوية',
        body: 'يُطرق كل خاتم في تيزنيت وكل سوار في تافراوت ويُنقش يدوياً. تحديد القطر الداخلي بالمليمتر يضمن ملاءمة مثالية دون المساس بالزخرفة.',
      },
      {
        title: '02. ملاءمة الواجهات العريضة',
        body: 'تتميز الخواتم الأمازيغية بواجهات بارزة من 18 إلى 35 مم؛ ولذلك نضيف +0.40 مم (نصف مقاس أمريكي) لراحة المفصل.',
      },
      {
        title: '03. ارتداء السوار المفتوح جانبياً',
        body: 'الأساور الفضية الصلبة لا تُثنى يومياً؛ بل تُرتدى جانبياً عبر فتحة مدروسة تتراوح بين 24 و31 مم لتمر بسلاسة على المعصم.',
      },
    ],
    bestSellersEyebrow: 'إبداعات المحترف',
    bestSellersTitle: 'المنتجات الأكثر مبيعاً',
    bestSellersSubtitle:
      'أكثر قطع الفضة الأمازيغية طلباً، تُصاغ وتُضبط بدقة وفق مقاسك بالمليمتر.',
    bestSellerReviewsLabel: 'تقييم',
    bestSellerMeasureBtn: 'قياس المقاس',
    bestSellerAddBtn: 'أضف للحقيبة',
    contactEyebrow: 'خدمة كونسيرج المحترف',
    contactTitle: 'تواصل معنا',
    contactSubtitle:
      'هل تحتاج إلى مساعدة في تحديد المقاس بالمليمتر أو تصميم قطعة أمازيغية خاصة من تيزنيت؟ تواصل مباشرة مع خبراء الصياغة لدينا.',
    contactWorkshopLabel: 'محترف الصياغة',
    contactWorkshopValue: 'حي الصناعة التقليدية، تيزنيت 85000، المغرب',
    contactSalonLabel: 'الصالون الخاص',
    contactSalonValue: 'حي راسين، الدار البيضاء، المغرب',
    contactEmailLabel: 'البريد الإلكتروني',
    contactHoursLabel: 'ساعات العمل',
    contactHoursValue: 'الإثنين – السبت · 10:00 – 19:00',
    contactFormName: 'الاسم الكامل',
    contactFormEmail: 'البريد الإلكتروني أو الهاتف',
    contactFormTopic: 'موضوع الرسالة',
    contactTopics: [
      'استشارة قياس الخواتم والأساور بالمليمتر',
      'طلب صياغة أمازيغية خاصة',
      'استفسار حول الحجز والتوصيل',
    ],
    contactFormMessage: 'رسالتك',
    contactFormMessagePlaceholder: 'شاركنا مقاس المعصم أو الإصبع أو رمز القطعة...',
    contactSubmit: 'إرسال الطلب',
    contactSuccessTitle: 'تم استلام رسالتك',
    contactSuccessBody:
      'شكراً لتواصلك. سيتواصل معك مستشار المقاسات في تزر زيت قريباً لتقديم التوجيه المناسب.',
    contactReset: 'إرسال رسالة أخرى',
    whatsappLabel: 'واتساب المحترف',
    whatsappTitle: 'خدمة واتساب تزر زيت',
    whatsappSubtitle: 'تواصل مباشرة مع خبير المقاسات في تيزنيت مع إرفاق القطعة ومقاسك بالمليمتر.',
    whatsappOpenChat: 'المتابعة إلى واتساب',
    whatsappCopy: 'نسخ الرسالة',
    whatsappCopied: 'تم النسخ',
    whatsappGreeting: 'مرحباً محترف تزر زيت، أود استشارة بخصوص مقاس:',
    footerNote: 'تزر زيت للمجوهرات المغربية الأمازيغية · جميع الأسعار بالدرهم المغربي (MAD)',
    footerAtelier: 'صُنع يدوياً في تيزنيت والدار البيضاء',

    modalTitle: 'دليل مقاسات الخواتم والأساور التفاعلي',
    modalSubtitle: 'دقة بالمليمتر · المعايير الأمريكية والبريطانية والحرفية المغربية',
    closeLabel: 'إغلاق',
    modeRings: 'الخواتم (تاخويمت)',
    modeBracelets: 'الأساور المفتوحة (تانبالت)',
    tabConverter: 'محوّل المليمتر',
    tabScreenSizer: 'مقياس الشاشة',
    tabMeasureGuide: 'طريقة القياس',
    tabWristCalculator: 'حاسبة المعصم',
    tabCuffGuide: 'فتحة السوار والفئات',

    inputByDiameter: 'القطر الداخلي (مم)',
    inputByCircumference: 'المحيط الداخلي (مم)',
    measuredFingerLabel: 'قياس الإصبع المباشر',
    recommendedOrderLabel: 'المقاس الموصى به للطلب',
    bandWidthToggleLabel: 'عرض حلقة الخاتم',
    bandSlender: 'حلقة رفيعة (< 6 مم)',
    bandWideAmazigh: 'حلقة أمازيغية عريضة (12–32 مم)',
    wideBandNote: 'يتضمن هامش راحة حرفي (+0.40 مم) للخواتم ذات الحلقات العريضة.',
    statDiameter: 'القطر الداخلي',
    statCircumference: 'المحيط',
    statUs: 'المقاس الأمريكي',
    statUk: 'المقاس البريطاني',
    statAmazigh: 'الفئة الأمازيغية',
    statMaFr: 'المغربي / الأوروبي',
    ringChartTitle: 'جدول التحويل الدولي والحرفي للخواتم',
    ringChartHint: 'اضغط على أي صف لاعتماد القياس فوراً',

    calibrationTitle: 'الخطوة 1 · معايرة مقياس الشاشة (بطاقة 85.6 مم)',
    calibrationInstructions:
      'ضع أي بطاقة بنكية أو بطاقة هوية قياسية أمام الشاشة، ثم حرّك المؤشر حتى يطابق الإطار الذهبي عرض البطاقة الفعلي تماماً.',
    calibrationCardLabel: 'عرض البطاقة القياسية · 85.60 مم',
    calibrationScaleLabel: 'المقياس',
    resetCalibration: 'إعادة ضبط',
    placeRingTitle: 'الخطوة 2 · ضع خاتمك الحالي فوق الدائرة',
    placeRingInstructions:
      'طابق الحافة الداخلية لخاتم مريح مع الدائرة الذهبية أدناه، وعدّل المقاس حتى تلامس الحافة الداخلية للخاتم خط الدائرة.',
    decreaseSize: 'أصغر',
    increaseSize: 'أكبر',

    measureMethodStringTitle: 'طريقة الشريط الورقي (المحيط)',
    measureMethodStringSteps: [
      'اقطع شريطاً ورقياً غير قابل للتمدد بعرض 6 مم ولفّه برفق حول قاعدة الإصبع.',
      'ضع علامة دقيقة عند نقطة الالتقاء مع التأكد من إمكانية مروره فوق المفصل.',
      'افرد الشريط على مسطرة مليمترية لقراءة المحيط الداخلي (44–68 مم).',
    ],
    measureMethodExistingTitle: 'طريقة الخاتم الحالي (القطر الداخلي)',
    measureMethodExistingSteps: [
      'اختر خاتماً يلائم الإصبع المقصود براحة، ويفضل أن يكون مقارباً في عرض الحلقة.',
      'قِس المسافة المستقيمة من الحافة الداخلية إلى الحافة الداخلية المقابلة بالمليمتر.',
      'لا تحسب سماكة الفضة الخارجية؛ أدخل القطر الداخلي فقط في المحوّل.',
    ],
    measureTipsTitle: 'إرشادات محترف تيزنيت',
    measureTips: [
      'قِس إصبعك في نهاية اليوم عندما تكون اليد دافئة؛ فالبرد يقلّص المحيط حتى 1.5 مم.',
      'الخواتم الأمازيغية العريضة تستقر على مساحة أكبر من الإصبع؛ أضف +0.40 مم إذا كنت بين مقاسين.',
      'عند اختيار مقاس للإبهام أو السبابة، تأكد من سهولة عبور المفصل الأوسط.',
    ],

    wristCircumferenceLabel: 'محيط المعصم الصافي',
    fitPreferenceLabel: 'تفضيل الارتداء',
    fitOptions: {
      snug: { label: 'محكم (+10 مم)', desc: 'ثبات هندسي قريب من المعصم' },
      classic: { label: 'كلاسيكي (+15 مم)', desc: 'توازن مريح للاستخدام اليومي' },
      relaxed: { label: 'فضفاض (+20 مم)', desc: 'حرية حركة وارتداء احتفالي' },
    },
    braceletStyleLabel: 'تصميم السوار',
    styleOpenCuff: 'سوار مفتوح (تانبالت)',
    styleHingedBangle: 'سوار بمفصلة مغلقة (دبليج)',
    cuffOpeningLabel: 'اتساع فتحة السوار',
    cuffOpeningHint: 'تتيح فتحة 24–31 مم إدخال السوار جانبياً دون ثني الفضة المنقوشة.',
    braceletDiagramTitle: 'مخطط المعصم وفتحة السوار التفاعلي',
    cuffWidthLabel: 'عرض السوار الحرفي',
    innerDiameterOut: 'القطر الداخلي',
    innerCircumferenceOut: 'المحيط الداخلي',
    amazighTierOut: 'الفئة الحرفية المغربية',
    cuffGapOut: 'فتحة العبور',
    closedHingeValue: 'مفصلة مغلقة',
    braceletTableTitle: 'مرجع الأساور الأمازيغية التقليدية',
    colTier: 'الفئة الحرفية',
    colInnerDiameter: 'القطر الداخلي',
    colWristRange: 'نطاق المعصم',
    colGap: 'الفتحة',
    colWidthWeight: 'العرض والوزن',

    applySizeCta: 'اعتماد المقاس للقطعة',
    selectedSummaryPrefix: 'المواصفات المختارة',

    ringTiers: {
      petite: { label: 'يد دقيقة · صغير', note: 'مقاسات دقيقة · معيار تيزنيت' },
      standard: { label: 'قياسي · محترف', note: 'ملاءمة كلاسيكية للبنصر والوسطى' },
      statement: { label: 'بارز · السبابة', note: 'مقاسات عريضة وموحدة للجنسين' },
      ceremonial: { label: 'احتفالي · الإبهام', note: 'خواتم الأطلس الصغير الكبيرة' },
    },
    braceletTiers: {
      petite: { label: 'يد دقيقة · صغير', region: 'معيار تيزنيت للمعاصم الرفيعة' },
      standard: { label: 'قياسي · متوسط', region: 'نسبة الأطلس الصغير الكلاسيكية' },
      ceremonial: { label: 'احتفالي · كبير', region: 'مقاسات خنيفرة وتافراوت التراثية' },
    },

    bagTitle: 'حقيبة حجز المحترف',
    bagEmpty: 'حقيبتك فارغة حالياً. قِس وطبّق مقاسك أولاً لحجز القطعة بمقاسك الدقيق.',
    bagTotal: 'المجموع التقديري',
    bagRemove: 'إزالة',
    bagClear: 'إفراغ',
    bagCheckoutNote: 'تُضبط كل قطعة وفق مواصفاتك بالمليمتر في محترف تيزنيت قبل الإرسال.',
  },

  zgh: {
    brand: 'TAZRZIT',
    navRings: 'ⵜⵉⵅⴰⵜⴰⵎⵉⵏ',
    navBracelets: 'ⵜⵉⵏⴱⴰⵍⵉⵏ',
    navBestSellers: 'ⵜⵉⵎⵣⵣⵉⵢⵉⵏ ⴱⴰⵀⵔⴰ',
    navCraft: 'ⵜⴰⵥⵓⵕⵉ ⵏ ⵓⴼⵓⵙ',
    navContact: 'ⵎⵙⴰⵡⴰⴹ ⴷⵉⴷⵏⵖ',
    openSizeGuide: 'ⴰⵎⵏⴰⵔ ⵏ ⵉⴽⵜⵓⵜⵏ',
    atelierEyebrow: 'ⴰⵙⴰⵢⵔⴰⵔ ⵏ ⵓⵥⵕⴼ ⴰⵎⴰⵣⵉⵖ · ⵜⵉⵣⵏⵉⵜ ⴷ ⵡⴰⵟⵍⴰⵙ ⴰⵎⵥⵢⴰⵏ',
    heroHeadline: 'ⴰⴽⵜⵓ ⵉⵏⵖⴷⵏ ⵉ ⵓⵥⵕⴼ ⴰⵎⴰⵣⵉⵖ ⵉⵜⵜⵓⵙⴽⴰⵔⵏ ⵙ ⵓⴼⵓⵙ',
    heroSubheadline:
      'ⵙⵙⵓⵖⴷ ⴰⵇⵓⵟⵟⵕ ⵏⵏⴽ ⵙ ⵓⵎⵉⵍⵉⵎⵉⵜⵔ, ⵙⵎⵣⴰⵣⴰⵍ ⵉⵙⵏⵉⵍⵏ ⵏ US, UK ⴷ ⵜⵉⵏⴷⴰⵎⵉⵏ ⵜⵉⵎⵖⵔⵉⴱⵉⵢⵉⵏ, ⵜⵙⵏⵙⴷ ⴰⴽⵜⵓ ⵉⵖⵓⴷⴰⵏ ⵖⴼ ⴽⵓ ⵜⴰⵖⴰⵡⵙⴰ.',
    bagLabel: 'ⵜⴰⵛⴽⴰⵔⵜ ⵏ ⵓⵙⴰⵢⵔⴰⵔ',
    selectPieceLabel: 'ⵙⵜⵉ ⵜⴰⵖⴰⵡⵙⴰ',
    pieceRingTab: 'ⵜⴰⵅⵡⵉⵎⵜ',
    pieceBraceletTab: 'ⵜⴰⵏⴱⴰⵍⵜ',
    appliedSizeHeading: 'ⴰⴽⵜⵓ ⵏⵏⴽ ⵉⵜⵜⵓⵙⵖⵣⵏⵏ',
    noSizeSelected: 'ⵓⵔ ⵜⴰ ⵉⵜⵜⵓⵙⵜⵉ ⵓⴽⵜⵓ — ⵕⵥⵎ ⴰⵎⵏⴰⵔ ⵃⵎⴰ ⴰⴷ ⵜⴽⵜⵓⴷ ⵙ ⵎⵎ.',
    sizeConfirmedBadge: 'ⴰⴽⵜⵓ ⵉⵜⵜⵓⵙⵏⵙ',
    launchSizeGuideCta: 'ⴽⵜⵓ ⵜⵙⵜⵉⴷ ⴰⴽⵜⵓ',
    adjustSizeCta: 'ⵙⵏⴼⵍ ⴰⴽⵜⵓ ⴳ ⵓⵎⵏⴰⵔ',
    reservePieceCta: 'ⵔⵏⵓ ⵜⴰⵖⴰⵡⵙⴰ ⵙ ⵓⴽⵜⵓ ⵏⵏⵙ',
    addedToBagMessage: 'ⵜⴻⵜⵜⵓⵔⵏⴰ ⵖⵔ ⵜⵛⴽⴰⵔⵜ ⵏ ⵓⵙⴰⵢⵔⴰⵔ ⵙ ⵓⴽⵜⵓ ⵉⵏⵖⴷⵏ.',
    specsMaterial: 'ⴰⵎⵖⵓⵣ',
    specsDimensions: 'ⵜⵉⵙⵏⵜⵉⵢⵉⵏ',
    specsWeight: 'ⴰⵥⴰⵥⵓ',
    specsOrigin: 'ⴰⵥⵓⵕ',
    craftSectionEyebrow: 'ⵉⵍⵓⴳⴰⵏ ⵏ ⵓⴽⵜⵓ ⴰⵎⵖⵔⵉⴱⵉ',
    craftSectionTitle: 'ⵎⴰⵅ ⴰⵢⵍⵍⵉⵖ ⵉⵜⵜⵓⴳⴰ ⵓⵎⵉⵍⵉⵎⵉⵜⵔ ⴰⵣⴰⵍ ⴳ ⵜⵥⵓⵣⴰⴼ ⵜⵉⵎⴰⵣⵉⵖⵉⵏ',
    craftCards: [
      {
        title: '01. ⵜⵉⵏⴷⴰⵎⵜ ⵏ ⵓⴼⵓⵙ',
        body: 'ⴽⵓ ⵜⴰⵅⵡⵉⵎⵜ ⵏ ⵜⵉⵣⵏⵉⵜ ⴷ ⵜⴰⵏⴱⴰⵍⵜ ⵏ ⵜⴰⴼⵔⴰⵡⵜ ⴰⵔ ⵜⵜⵓⵏⵇⴰⵛⵏⵜ ⵙ ⵓⴼⵓⵙ. ⴰⴽⵜⵓ ⴰⴳⵯⵏⵙⴰⵏ ⵙ ⵓⵎⵉⵍⵉⵎⵉⵜⵔ ⴰⵔ ⵉⵜⵜⴰⵡⵙ ⴳ ⵓⵎⵙⴰⵙⴰ ⵉⵖⵓⴷⴰⵏ.',
      },
      {
        title: '02. ⵜⵉⵅⴰⵜⴰⵎⵉⵏ ⵜⵉⵎⵉⵔⵉⵡⵉⵏ',
        body: 'ⵜⵉⵅⴰⵜⴰⵎⵉⵏ ⵜⵉⵎⴰⵣⵉⵖⵉⵏ ⴰⵔ ⵜⵜⴰⵍⵉⵏⵜ ⵙ 18 ⴰⵔ 35 ⵎⵎ ⵖⴼ ⵓⴹⴰⴹ; ⵙ ⵎⴰⵏⴰⵢⴰ ⴰⵔ ⵏⵜⵜⵔⵏⵓ +0.40 ⵎⵎ ⵉ ⵜⴰⴼⵙⵙⵉ ⵏ ⵓⵣⴳⴰⵔ.',
      },
      {
        title: '03. ⴰⵙⵍⵙⵉ ⵏ ⵜⴰⵏⴱⴰⵍⵜ ⵉⵕⵥⵎⵏ',
        body: 'ⵜⵉⵏⴱⴰⵍⵉⵏ ⵏ ⵓⵥⵕⴼ ⵉⴷⵓⵙⵏ ⵓⵔ ⵜⵜⵓⵄⵡⴰⵊⵏⵜ; ⴰⵔ ⵜⵜⵣⵔⴰⵢⵏⵜ ⵣⵉ ⵜⵙⴳⴰ ⵏ ⵓⴼⵓⵙ ⵙ ⵓⵕⵥⴰⵎ ⵏ 24–31 ⵎⵎ.',
      },
    ],
    bestSellersEyebrow: 'ⵜⵉⵖⴰⵡⵙⵉⵡⵉⵏ ⵜⵉⵎⵓⴼⴰⵢⵉⵏ',
    bestSellersTitle: 'ⵜⵉⵎⵣⵣⵉⵢⵉⵏ ⴱⴰⵀⵔⴰ',
    bestSellersSubtitle:
      'ⵜⵉⵖⴰⵡⵙⵉⵡⵉⵏ ⵏ ⵓⵥⵕⴼ ⵏ ⵡⴰⵟⵍⴰⵙ ⴰⵎⵥⵢⴰⵏ ⵉⵜⵜⵓⵜⵜⵔⵏ ⴱⴰⵀⵔⴰ, ⵉⵜⵜⵓⵣⵏⴳⵣⵏ ⵙ ⵓⴽⵜⵓ ⵏⵏⴽ ⵙ ⵓⵎⵉⵍⵉⵎⵉⵜⵔ.',
    bestSellerReviewsLabel: 'ⵉⵙⵓⵎⴰⵔ',
    bestSellerMeasureBtn: 'ⴽⵜⵓ ⴰⴽⵜⵓ',
    bestSellerAddBtn: 'ⵔⵏⵓ ⵖⵔ ⵜⵛⴽⴰⵔⵜ',
    contactEyebrow: 'ⵜⴰⵏⴰⴼⵓⵜ ⵏ ⵓⵙⴰⵢⵔⴰⵔ',
    contactTitle: 'ⵎⵙⴰⵡⴰⴹ ⴷⵉⴷⵏⵖ',
    contactSubtitle:
      'ⵜⵅⵙⴷ ⴰⵡⴰⵍ ⵖⴼ ⵓⴽⵜⵓ ⵙ ⵓⵎⵉⵍⵉⵎⵉⵜⵔ ⵏⵉⵖ ⵜⵓⵜⵜⵔⴰ ⵜⵓⵥⵍⴰⵢⵜ ⵣⵉ ⵜⵉⵣⵏⵉⵜ? ⵎⵙⴰⵡⴰⴹ ⵙⵔⵉⴷ ⴷ ⵉⵎⵙⴽⴰⵔⵏ ⵏⵏⵖ.',
    contactWorkshopLabel: 'ⴰⵙⴰⵢⵔⴰⵔ ⵏ ⵓⵥⵕⴼ',
    contactWorkshopValue: 'ⴰⵙⵓⵏ ⵏ ⵜⵥⵓⵕⵉ ⵜⴰⵇⴱⵓⵔⵜ, ⵜⵉⵣⵏⵉⵜ 85000, ⵍⵎⵖⵔⵉⴱ',
    contactSalonLabel: 'ⴰⵃⴰⵏⵓ ⵓⵥⵍⵉⵢ',
    contactSalonValue: 'ⴰⵙⵓⵏ ⵏ ⵔⴰⵙⵉⵏ, ⴰⵏⴼⴰ (Casablanca), ⵍⵎⵖⵔⵉⴱ',
    contactEmailLabel: 'ⵉⵎⴰⵢⵍ',
    contactHoursLabel: 'ⵜⵉⵙⵔⴰⴳⵉⵏ ⵏ ⵜⵡⵓⵔⵉ',
    contactHoursValue: 'ⴰⵢⵏⴰⵙ – ⴰⵙⵉⴹⵢⴰⵙ · 10:00 – 19:00',
    contactFormName: 'ⵉⵙⵎ ⵉⴽⵎⵍⵏ',
    contactFormEmail: 'ⵉⵎⴰⵢⵍ ⵏⵉⵖ ⵓⵟⵟⵓⵏ ⵏ ⵓⵜⵉⵍⵉⴼⵓⵏ',
    contactFormTopic: 'ⴰⵙⵏⵜⵍ ⵏ ⵜⵓⵣⵉⵏⵜ',
    contactTopics: [
      'ⵜⵉⵡⵉⵙⵉ ⵏ ⵓⴽⵜⵓ ⵏ ⵜⵅⴰⵜⴰⵎⵜ ⴷ ⵜⴰⵏⴱⴰⵍⵜ',
      'ⵜⵓⵜⵜⵔⴰ ⵜⴰⵎⴰⵣⵉⵖⵜ ⵜⵓⵥⵍⴰⵢⵜ',
      'ⴰⴹⴼⵓⵕ ⵏ ⵜⵓⵜⵜⵔⴰ ⴷ ⵓⵣⵏ',
    ],
    contactFormMessage: 'ⵜⴰⴱⵔⴰⵜ ⵏⵏⴽ',
    contactFormMessagePlaceholder: 'ⴰⵔⴰ ⴰⴽⵜⵓ ⵏ ⵓⴼⵓⵙ ⵏⵉⵖ ⵓⴹⴰⴹ ⵏⵏⴽ, ⵏⵉⵖ SKU...',
    contactSubmit: 'ⴰⵣⵏ ⵜⵓⵜⵜⵔⴰ',
    contactSuccessTitle: 'ⵜⵓⵜⵜⵔⴰ ⵜⴻⵜⵜⵓⵔⵎⵙ',
    contactSuccessBody:
      'ⵜⴰⵏⵎⵎⵉⵔⵜ. ⴰⵎⵛⵉⵡⵕ ⵏ ⵜⴰⵣⵔⵣⵉⵜ ⴰⴷ ⵉⵎⵙⴰⵡⴰⴹ ⴷⵉⴷⴽ ⵙ ⵜⵖⴰⵡⵍⴰ.',
    contactReset: 'ⴰⵣⵏ ⵜⴰⴱⵔⴰⵜ ⵢⴰⴹⵏ',
    whatsappLabel: 'ⵡⴰⵜⵙⴰⴱ ⵏ ⵓⵙⴰⵢⵔⴰⵔ',
    whatsappTitle: 'ⵜⴰⵏⴰⴼⵓⵜ ⵏ ⵡⴰⵜⵙⴰⴱ TAZRZIT',
    whatsappSubtitle: 'ⵎⵙⴰⵡⴰⴹ ⵙⵔⵉⴷ ⴷ ⵓⵎⵛⵉⵡⵕ ⵏ ⵜⵉⵣⵏⵉⵜ ⵙ ⵜⵖⴰⵡⵙⴰ ⴷ ⵓⴽⵜⵓ ⵏⵏⴽ.',
    whatsappOpenChat: 'ⴽⵎⵎⵍ ⵖⵔ ⵡⴰⵜⵙⴰⴱ',
    whatsappCopy: 'ⵙⵏⵖⵍ ⵜⴰⴱⵔⴰⵜ',
    whatsappCopied: 'ⵉⵜⵜⵓⵙⵏⵖⵍ',
    whatsappGreeting: 'ⴰⵣⵓⵍ ⴰⵙⴰⵢⵔⴰⵔ ⵏ ⵜⴰⵣⵔⵣⵉⵜ, ⵔⵉⵖ ⵜⵉⵡⵉⵙⵉ ⵖⴼ ⵓⴽⵜⵓ ⵏ:',
    footerNote: 'ⵜⴰⵣⵔⵣⵉⵜ ⵉ ⵜⵥⵓⵣⴰⴼ ⵜⵉⵎⴰⵣⵉⵖⵉⵏ ⵜⵉⵎⵖⵔⵉⴱⵉⵢⵉⵏ · ⴰⴽⴽⵯ ⵉⵙⵓⵎⴰⵔ ⵙ ⴷⵔⵀⴰⵎ (MAD)',
    footerAtelier: 'ⵉⵜⵜⵓⵙⴽⴰⵔ ⵙ ⵓⴼⵓⵙ ⴳ ⵜⵉⵣⵏⵉⵜ ⴷ ⴰⵏⴼⴰ',

    modalTitle: 'ⴰⵎⵏⴰⵔ ⵏ ⵉⴽⵜⵓⵜⵏ ⵏ ⵜⵅⴰⵜⴰⵎⵉⵏ ⴷ ⵜⵏⴱⴰⵍⵉⵏ',
    modalSubtitle: 'ⵜⵉⵏⵖⴷⵜ ⵙ ⵓⵎⵉⵍⵉⵎⵉⵜⵔ · ⵉⵙⵏⵉⵍⵏ US, UK ⴷ ⵉⵎⴰⵣⵉⵖⵏ',
    closeLabel: 'ⵔⴳⵍ',
    modeRings: 'ⵜⵉⵅⴰⵜⴰⵎⵉⵏ (ⵜⴰⵅⵡⵉⵎⵜ)',
    modeBracelets: 'ⵜⵉⵏⴱⴰⵍⵉⵏ (ⵜⴰⵏⴱⴰⵍⵜ)',
    tabConverter: 'ⴰⵎⵙⵏⴼⵍ ⵏ ⵎⵎ',
    tabScreenSizer: 'ⴰⴽⵜⵓ ⵖⴼ ⵓⵎⵉⵥⴰⵕ',
    tabMeasureGuide: 'ⵎⴰⵎⵏⴽ ⵜⵜⴽⵜⴰⴷ',
    tabWristCalculator: 'ⴰⵎⵙⵉⴹⵏ ⵏ ⵓⴼⵓⵙ',
    tabCuffGuide: 'ⴰⵕⵥⴰⵎ ⴷ ⵜⴳⴰⵢⵉⵏ',

    inputByDiameter: 'ⴰⵇⵓⵟⵟⵕ ⴰⴳⵯⵏⵙⴰⵏ (ⵎⵎ)',
    inputByCircumference: 'ⵜⴰⵙⵓⵜⵍⵜ (ⵎⵎ)',
    measuredFingerLabel: 'ⴰⴽⵜⵓ ⵏ ⵓⴹⴰⴹ',
    recommendedOrderLabel: 'ⴰⴽⵜⵓ ⵉⵜⵜⵓⵙⵓⵜⵔⵏ',
    bandWidthToggleLabel: 'ⵜⵓⵔⵓⵜ ⵏ ⵜⵅⴰⵜⴰⵎⵜ',
    bandSlender: 'ⵜⴰⵅⴰⵜⴰⵎⵜ ⵜⴰⵙⴷⵉⴷⵜ (< 6 ⵎⵎ)',
    bandWideAmazigh: 'ⵜⴰⵅⴰⵜⴰⵎⵜ ⵜⴰⵎⴰⵣⵉⵖⵜ ⵜⴰⵎⵉⵔⵉⵡⵜ (12–32 ⵎⵎ)',
    wideBandNote: 'ⵉⵙⵎⵓⵏ +0.40 ⵎⵎ ⵉ ⵜⴰⴼⵙⵙⵉ ⵏ ⵜⵅⴰⵜⴰⵎⵉⵏ ⵜⵉⵎⵉⵔⵉⵡⵉⵏ.',
    statDiameter: 'ⴰⵇⵓⵟⵟⵕ ⴰⴳⵯⵏⵙⴰⵏ',
    statCircumference: 'ⵜⴰⵙⵓⵜⵍⵜ',
    statUs: 'US / ⴽⴰⵏⴰⴷⴰ',
    statUk: 'UK / ⵓⵙⵜⵔⴰⵍⵢⴰ',
    statAmazigh: 'ⵜⴰⴳⴰⵢⵜ ⵜⴰⵎⴰⵣⵉⵖⵜ',
    statMaFr: 'ⴰⵎⵖⵔⵉⴱⵉ / EU',
    ringChartTitle: 'ⵜⴰⴼⵍⵡⵉⵜ ⵏ ⵓⵎⵢⴰⵡⴰⴹ ⵏ ⵉⴽⵜⵓⵜⵏ',
    ringChartHint: 'ⵙⵜⵉ ⴽⵓ ⴰⵣⵔⵉⴳ ⵃⵎⴰ ⴰⴷ ⵜⵙⵏⵙⴷ ⴰⴽⵜⵓ',

    calibrationTitle: 'ⵜⴰⵙⵓⵔⵉⴼⵜ 1 · ⵙⵏⵖⴷ ⴰⵙⵏⵉⵍ ⵏ ⵓⵎⵉⵥⴰⵕ (ⵜⴰⴽⴰⵕⴹⴰ 85.6 ⵎⵎ)',
    calibrationInstructions:
      'ⵙⵔⵙ ⵜⴰⴽⴰⵕⴹⴰ ⵏ ⵍⴱⴰⵏⴽⴰ ⵖⴼ ⵓⵎⵉⵥⴰⵕ ⵜⵙⵏⴼⵍⴷ ⴰⵣⵓⵏ ⴰⵔⴷ ⵉⵎⵙⴰⵙⴰ ⴷ ⵜⵓⵔⵓⵜ ⵏⵏⵙ.',
    calibrationCardLabel: 'ⵜⵓⵔⵓⵜ ⵏ ⵜⴽⴰⵕⴹⴰ · 85.60 ⵎⵎ',
    calibrationScaleLabel: 'ⴰⵙⵏⵉⵍ',
    resetCalibration: 'ⴰⵍⵙ ⴰⵙⵏⵖⴷ',
    placeRingTitle: 'ⵜⴰⵙⵓⵔⵉⴼⵜ 2 · ⵙⵔⵙ ⵜⴰⵅⴰⵜⴰⵎⵜ ⵏⵏⴽ ⵖⴼ ⵜⵡⵔⵉⵔⵜ',
    placeRingInstructions:
      'ⵙⵎⵙⴰⵙⴰ ⴰⴳⵯⵏⵙ ⵏ ⵜⵅⴰⵜⴰⵎⵜ ⵏⵏⴽ ⴷ ⵜⵡⵔⵉⵔⵜ ⵜⴰⵡⵔⴰⵖⵜ ⵉⵍⵍⴰⵏ ⴷⴷⴰⵡ.',
    decreaseSize: 'ⵎⵥⵥⵉ',
    increaseSize: 'ⵎⵇⵇⵓⵔ',

    measureMethodStringTitle: 'ⵜⴰⵖⴰⵔⴰⵙⵜ ⵏ ⵜⵡⵔⵉⵇⵜ (ⵜⴰⵙⵓⵜⵍⵜ)',
    measureMethodStringSteps: [
      'ⴱⴱⵉ ⵢⴰⵜ ⵜⵡⵔⵉⵇⵜ ⵏ 6 ⵎⵎ ⵜⵍⵙⴷ ⵜⵜ ⵖⴼ ⵓⵥⵓⵕ ⵏ ⵓⴹⴰⴹ.',
      'ⵙⴽⵔ ⵜⴰⵎⴰⵜⴰⵔⵜ ⵖⴼ ⵓⵏⵎⵉⵇⵇⴰⵔ ⵙ ⵓⴼⵙⵙⵓⵙ ⵏ ⵓⵣⴳⴰⵔ ⵏ ⵓⵙⵎⴰⵍ.',
      'ⴽⵜⵓ ⵜⵉⵖⵣⵉ ⵖⴼ ⵜⵙⵖⴰⵍⵜ ⵙ ⵓⵎⵉⵍⵉⵎⵉⵜⵔ (44–68 ⵎⵎ).',
    ],
    measureMethodExistingTitle: 'ⵜⴰⵖⴰⵔⴰⵙⵜ ⵏ ⵜⵅⴰⵜⴰⵎⵜ ⵉⵍⵍⴰⵏ (ⴰⵇⵓⵟⵟⵕ)',
    measureMethodExistingSteps: [
      'ⵙⵜⵉ ⵢⴰⵜ ⵜⵅⴰⵜⴰⵎⵜ ⵉⵎⵙⴰⵙⴰⵏ ⴷ ⵓⴹⴰⴹ ⵏⵏⴽ.',
      'ⴽⵜⵓ ⴰⴳⵯⵏⵙ ⵣⵉ ⵜⵙⴳⴰ ⴰⵔ ⵜⴰⵙⴳⴰ ⴳ ⵡⴰⵎⵎⴰⵙ ⵙ ⵓⵎⵉⵍⵉⵎⵉⵜⵔ.',
      'ⵓⵔ ⵜⵜⵉⵙⵉⴹⵏ ⴰⵥⵕⴼ ⴰⴱⵕⵕⴰⵏⵉ; ⵙⵙⴽⵛⵎ ⴰⵇⵓⵟⵟⵕ ⴰⴳⵯⵏⵙⴰⵏ ⵖⴰⵙ.',
    ],
    measureTipsTitle: 'ⵉⵙⵡⴰⵍⴰⵜⵏ ⵏ ⵓⵙⴰⵢⵔⴰⵔ ⵏ ⵜⵉⵣⵏⵉⵜ',
    measureTips: [
      'ⴽⵜⵓ ⴳ ⵜⵎⴷⴷⵉⵜ ⵎⵉ ⵉⵔⵖⴰ ⵓⴼⵓⵙ; ⵜⴰⴼⴰⵡⵜ ⵜⴰⵙⵎⵎⴰⴹⵜ ⴰⵔ ⵜⵙⵙⵉⴷⵔⵓⵙ ⴰⴽⵜⵓ ⵙ 1.5 ⵎⵎ.',
      'ⵜⵉⵅⴰⵜⴰⵎⵉⵏ ⵜⵉⵎⵉⵔⵉⵡⵉⵏ ⴰⵔ ⵜⵜⴰⵡⵙⵏⵜ +0.40 ⵎⵎ ⵉⴳ ⵜⵍⵍⵉⴷ ⴳⵔ ⵙⵉⵏ ⵉⴽⵜⵓⵜⵏ.',
      'ⵉ ⵓⴹⴰⴹ ⴰⵎⵇⵇⵔⴰⵏ ⵏⵉⵖ ⵉⵎⵍⵉ, ⵙⵙⵖⵣⵏ ⵜⵓⵔⵓⵜ ⵏ ⵓⵙⵎⴰⵍ.',
    ],

    wristCircumferenceLabel: 'ⵜⴰⵙⵓⵜⵍⵜ ⵏ ⵓⴼⵓⵙ',
    fitPreferenceLabel: 'ⵜⴰⵖⴰⵔⴰⵙⵜ ⵏ ⵓⵙⵍⵙⵉ',
    fitOptions: {
      snug: { label: 'ⵉⵎⵙⴰⵙⴰ (+10 ⵎⵎ)', desc: 'ⵉⵇⵇⵏ ⵖⴼ ⵓⴼⵓⵙ' },
      classic: { label: 'ⴰⵇⴱⵓⵔ (+15 ⵎⵎ)', desc: 'ⴰⵎⵙⴰⵙⴰ ⵏ ⴽⵓ ⴰⵙⵙ' },
      relaxed: { label: 'ⵉⵔⵡⴰ (+20 ⵎⵎ)', desc: 'ⵜⴰⴼⵙⵙⵉ ⵉ ⵉⵙⴼⵓⴳⵍⵓⵜⵏ' },
    },
    braceletStyleLabel: 'ⵜⵓⵚⴽⴰ ⵏ ⵜⴰⵏⴱⴰⵍⵜ',
    styleOpenCuff: 'ⵜⴰⵏⴱⴰⵍⵜ ⵉⵕⵥⵎⵏ',
    styleHingedBangle: 'ⵜⴰⴷⴱⴰⵍⵜ ⵙ ⵓⵎⵙⵎⴰⵔ',
    cuffOpeningLabel: 'ⴰⵕⵥⴰⵎ ⵏ ⵜⴰⵏⴱⴰⵍⵜ',
    cuffOpeningHint: '24–31 ⵎⵎ ⴰⵔ ⵜⵜⴰⵡⵙⵏ ⴰⵣⴳⴰⵔ ⵣⵉ ⵜⵙⴳⴰ ⴱⵍⴰ ⵜⵜⵓⵄⵡⴰⵊ ⵜⴰⵏⴱⴰⵍⵜ.',
    braceletDiagramTitle: 'ⴰⵙⵏⵓⵖ ⵏ ⵓⴼⵓⵙ ⴷ ⵜⴰⵏⴱⴰⵍⵜ',
    cuffWidthLabel: 'ⵜⵓⵔⵓⵜ ⵜⴰⵎⴰⵣⵉⵖⵜ',
    innerDiameterOut: 'ⴰⵇⵓⵟⵟⵕ ⴰⴳⵯⵏⵙⴰⵏ',
    innerCircumferenceOut: 'ⵜⴰⵙⵓⵜⵍⵜ ⵜⴰⴳⵯⵏⵙⴰⵏⵜ',
    amazighTierOut: 'ⵜⴰⴳⴰⵢⵜ ⵜⴰⵎⴰⵣⵉⵖⵜ',
    cuffGapOut: 'ⴰⵕⵥⴰⵎ ⵏ ⵓⵣⴳⴰⵔ',
    closedHingeValue: 'ⵉⵇⵇⵏ ⵙ ⵓⵎⵙⵎⴰⵔ',
    braceletTableTitle: 'ⵜⴰⴼⵍⵡⵉⵜ ⵏ ⵜⵏⴱⴰⵍⵉⵏ ⵜⵉⵎⴰⵣⵉⵖⵉⵏ',
    colTier: 'ⵜⴰⴳⴰⵢⵜ',
    colInnerDiameter: 'ⴰⵇⵓⵟⵟⵕ',
    colWristRange: 'ⴰⴼⵓⵙ',
    colGap: 'ⴰⵕⵥⴰⵎ',
    colWidthWeight: 'ⵜⵓⵔⵓⵜ ⴷ ⵓⵥⴰⵥⵓ',

    applySizeCta: 'ⵙⵏⵙ ⴰⴽⵜⵓ ⵖⴼ ⵜⵖⴰⵡⵙⴰ',
    selectedSummaryPrefix: 'ⴰⴽⵜⵓ ⵉⵜⵜⵓⵙⵜⵉⵏ',

    ringTiers: {
      petite: { label: 'ⴰⴼⵓⵙ ⵉⵙⴷⵉⴷⵏ · ⵎⵥⵥⵉ', note: 'ⵉⴹⵓⴹⴰⵏ ⵉⵙⴷⵉⴷⵏ · ⵜⵉⵣⵏⵉⵜ' },
      standard: { label: 'ⴰⵏⴰⵎⵎⴰⵙ ⵏ ⵓⵙⴰⵢⵔⴰⵔ', note: 'ⴰⴽⵜⵓ ⴰⵎⵢⴰⵡⴰⴹ ⵉ ⵓⴹⴰⴹ' },
      statement: { label: 'ⴰⵅⴰⵜⴰⵔ · ⵉⵎⵍⵉ', note: 'ⵜⴰⵅⴰⵜⴰⵎⵜ ⵜⴰⵎⵉⵔⵉⵡⵜ' },
      ceremonial: { label: 'ⴰⵅⴰⵜⴰⵔ · ⵜⴰⵎⵖⵔⴰ', note: 'ⵜⴰⵅⵡⵉⵎⵜ ⵜⴰⵎⵇⵇⵔⴰⵏⵜ ⵏ ⵡⴰⵟⵍⴰⵙ' },
    },
    braceletTiers: {
      petite: { label: 'ⴰⴼⵓⵙ ⵉⵙⴷⵉⴷⵏ · ⵎⵥⵥⵉ', region: 'ⴰⴽⵜⵓ ⵏ ⵜⵉⵣⵏⵉⵜ ⵉ ⵓⴼⵓⵙ ⵉⵙⴷⵉⴷⵏ' },
      standard: { label: 'ⴰⵏⴰⵎⵎⴰⵙ', region: 'ⵜⴰⴳⴰⵢⵜ ⵜⴰⵇⴱⵓⵔⵜ ⵏ ⵡⴰⵟⵍⴰⵙ ⴰⵎⵥⵢⴰⵏ' },
      ceremonial: { label: 'ⴰⵅⴰⵜⴰⵔ · ⵜⴰⵎⵖⵔⴰ', region: 'ⵜⴰⴳⴰⵢⵜ ⵏ ⵅⵏⵉⴼⵔⴰ ⴷ ⵜⴰⴼⵔⴰⵡⵜ' },
    },

    bagTitle: 'ⵜⴰⵛⴽⴰⵔⵜ ⵏ ⵓⵙⴰⵢⵔⴰⵔ',
    bagEmpty: 'ⵜⴰⵛⴽⴰⵔⵜ ⵏⵏⴽ ⵜⵅⵡⴰ. ⴽⵜⵓ ⵜⵙⵏⵙⴷ ⴰⴽⵜⵓ ⵃⵎⴰ ⴰⴷ ⵜⵔⵏⵓⴷ ⵜⴰⵖⴰⵡⵙⴰ.',
    bagTotal: 'ⴰⵎⵓⵏ',
    bagRemove: 'ⴽⴽⵙ',
    bagClear: 'ⵙⵙⵉⵣⴷⴳ',
    bagCheckoutNote: 'ⴽⵓ ⵜⴰⵖⴰⵡⵙⴰ ⴰⵔ ⵜⴻⵜⵜⵓⵙⵏⵖⴰⴷ ⵙ ⵓⵎⵉⵍⵉⵎⵉⵜⵔ ⴳ ⵜⵉⵣⵏⵉⵜ ⵓⵇⴱⵍ ⴰⵣⵏ.',
  },
};
