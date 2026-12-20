import { Locale } from '../types/sizing';
import { OrderStatus, PaymentMethod, ShippingMethod } from '../types/marketplace';

export interface MarketplaceTranslationBundle {
  announcement: string;
  navShop: string;
  navHome: string;
  navCategories: string;
  navCollections: string;
  navAbout: string;
  navContact: string;
  navAccount: string;
  navAdmin: string;
  navWishlist: string;
  navCart: string;
  navSizeGuide: string;
  navSignIn: string;

  // Shop Page (Default Landing)
  shopHeroTitle: string;
  shopHeroSubtitle: string;
  searchPlaceholder: string;
  searchClear: string;
  searchSuggestionsLabel: string;
  allCategories: string;
  allCollections: string;
  filterAvailability: string;
  inStockOnly: string;
  filterPriceRange: string;
  maxPriceLabel: string;
  filterHighlights: string;
  onlyNewArrivals: string;
  onlyBestSellers: string;
  onlyFeatured: string;
  only3D: string;
  resetFilters: string;
  resultsCount: string;
  sortByLabel: string;
  sortFeatured: string;
  sortPriceAsc: string;
  sortPriceDesc: string;
  sortRatingDesc: string;
  sortNewest: string;
  noProductsFound: string;

  // Product Card & Quick View
  badge3D: string;
  badgeVideo: string;
  badgeSale: string;
  badgeNew: string;
  badgeBestSeller: string;
  inStockLabel: string;
  lowStockLabel: string;
  outOfStockLabel: string;
  quickView: string;
  viewDetails: string;
  addToCart: string;
  addedToCart: string;
  addToWishlist: string;
  removeFromWishlist: string;

  // Product Details Page
  backToShop: string;
  tabGallery: string;
  tab3DView: string;
  tabVideo: string;
  zoomHint: string;
  zoomActive: string;
  variantLabel: string;
  quantityLabel: string;
  buyNow: string;
  deliveryEstimateLabel: string;
  deliveryEstimateValue: string;
  shippingReturnsTitle: string;
  shippingReturnsBody: string;
  specificationsTitle: string;
  craftStoryTitle: string;
  reviewsTitle: string;
  writeReviewTitle: string;
  reviewTitleLabel: string;
  reviewCommentLabel: string;
  reviewRatingLabel: string;
  submitReview: string;
  signInToReview: string;
  verifyEmailToReview: string;
  noReviewsYet: string;
  relatedProductsTitle: string;

  // 3D Viewer
  viewerLoading: string;
  viewerError: string;
  viewerAutoRotate: string;
  viewerResetCamera: string;
  viewerDragHint: string;

  // Home Page
  homeHeadline: string;
  homeSubheadline: string;
  exploreShopBtn: string;
  discoverStoryBtn: string;
  featuredCollectionsTitle: string;
  featuredProductsTitle: string;
  testimonialsTitle: string;
  atelierGalleryTitle: string;
  newsletterTitle: string;
  newsletterSubtitle: string;
  newsletterPlaceholder: string;
  newsletterSubmit: string;
  newsletterSuccess: string;

  // Auth
  signInTitle: string;
  signUpTitle: string;
  forgotPasswordTitle: string;
  emailLabel: string;
  passwordLabel: string;
  confirmPasswordLabel: string;
  rememberMeLabel: string;
  fullNameLabel: string;
  signInBtn: string;
  signUpBtn: string;
  continueWithGoogle: string;
  forgotPasswordLink: string;
  sendResetEmailBtn: string;
  resetEmailSent: string;
  switchToSignUp: string;
  switchToSignIn: string;
  verifyEmailBannerTitle: string;
  verifyEmailBannerBody: string;
  resendVerificationBtn: string;
  refreshVerificationBtn: string;
  verificationSentToast: string;
  signOutBtn: string;

  // Checkout & Cart
  checkoutTitle: string;
  emptyCartTitle: string;
  emptyCartBody: string;
  returnToShop: string;
  couponLabel: string;
  couponPlaceholder: string;
  applyCouponBtn: string;
  removeCouponBtn: string;
  shippingAddressTitle: string;
  cityLabel: string;
  phoneLabel: string;
  addressLineLabel: string;
  deliveryInstructionsLabel: string;
  shippingMethodTitle: string;
  paymentMethodTitle: string;
  orderSummaryTitle: string;
  subtotalLabel: string;
  discountLabel: string;
  shippingLabel: string;
  totalLabel: string;
  placeOrderBtn: string;
  orderConfirmedTitle: string;
  orderConfirmedSubtitle: string;
  orderNumberLabel: string;
  trackOrderBtn: string;
  gatewayUnconfiguredNotice: string;
  codNotice: string;
  wireNotice: string;

  // Customer Dashboard
  dashboardTitle: string;
  tabProfile: string;
  tabOrders: string;
  tabTracking: string;
  tabWishlist: string;
  tabAddresses: string;
  tabSettings: string;
  tabSecurity: string;
  saveProfileBtn: string;
  addAddressBtn: string;
  cancelOrderBtn: string;
  trackingLookupPlaceholder: string;
  trackingLookupBtn: string;

  // Admin Dashboard
  adminTitle: string;
  adminSyncCatalogBtn: string;
  adminTabOverview: string;
  adminTabProducts: string;
  adminTabCategories: string;
  adminTabInventory: string;
  adminTabOrders: string;
  adminTabCustomers: string;
  adminTabCouponsReviews: string;

  shippingMethods: Record<ShippingMethod, { label: string; eta: string; costMad: number }>;
  paymentMethods: Record<PaymentMethod, { label: string; desc: string }>;
  orderStatuses: Record<OrderStatus, string>;
}

export const MOROCCAN_CITIES = [
  'Casablanca',
  'Rabat',
  'Marrakech',
  'Tiznit',
  'Agadir',
  'Tangier',
  'Fes',
  'Meknes',
  'Ouarzazate',
  'Essaouira',
  'Oujda',
  'International (Europe / North America / GCC)',
];

export const MARKETPLACE_TRANSLATIONS: Record<Locale, MarketplaceTranslationBundle> = {
  en: {
    announcement: 'TIZNIT SILVER ATELIER · COMPLIMENTARY INSURED DELIVERY IN MOROCCO OVER 3,000 MAD · CODE TAZRZIT10',
    navShop: 'Shop',
    navHome: 'Home',
    navCategories: 'Categories',
    navCollections: 'Collections',
    navAbout: 'About',
    navContact: 'Contact',
    navAccount: 'Account',
    navAdmin: 'Admin',
    navWishlist: 'Wishlist',
    navCart: 'Bag',
    navSizeGuide: 'Size Guide',
    navSignIn: 'Sign In',

    shopHeroTitle: 'TAZRZIT Amazigh Jewelry Marketplace',
    shopHeroSubtitle: 'Authentic 925 silver, 18k antique gold accents, and heritage stones forged in Tiznit & the Anti-Atlas.',
    searchPlaceholder: 'Search rings, cuffs, Tazerzit fibulae, SKU, amber, turquoise...',
    searchClear: 'Clear',
    searchSuggestionsLabel: 'Suggested Pieces & Tags',
    allCategories: 'All Categories',
    allCollections: 'All Collections',
    filterAvailability: 'Availability',
    inStockOnly: 'In Stock Only',
    filterPriceRange: 'Maximum Price',
    maxPriceLabel: 'Up to',
    filterHighlights: 'Curation Filters',
    onlyNewArrivals: 'New Arrivals',
    onlyBestSellers: 'Best Sellers',
    onlyFeatured: 'Featured Pieces',
    only3D: '360° 3D Available',
    resetFilters: 'Reset Filters',
    resultsCount: 'pieces',
    sortByLabel: 'Sort by',
    sortFeatured: 'Featured Curation',
    sortPriceAsc: 'Price: Low to High',
    sortPriceDesc: 'Price: High to Low',
    sortRatingDesc: 'Highest Rated',
    sortNewest: 'New Arrivals',
    noProductsFound: 'No Amazigh pieces match your current filters.',

    badge3D: '360° 3D',
    badgeVideo: 'Video',
    badgeSale: 'Privilege',
    badgeNew: 'New',
    badgeBestSeller: 'Best Seller',
    inStockLabel: 'In Stock',
    lowStockLabel: 'Limited Atelier Stock',
    outOfStockLabel: 'Crafted to Order / Out of Stock',
    quickView: 'Quick View',
    viewDetails: 'View Details',
    addToCart: 'Add to Bag',
    addedToCart: 'Added',
    addToWishlist: 'Save to Wishlist',
    removeFromWishlist: 'Remove from Wishlist',

    backToShop: 'Back to Marketplace',
    tabGallery: 'Photography',
    tab3DView: '360° 3D Model',
    tabVideo: 'Atelier Video',
    zoomHint: 'Click image to inspect silver granulation zoom',
    zoomActive: 'Zoom active · Move pointer to inspect details',
    variantLabel: 'Select Finish / Edition',
    quantityLabel: 'Quantity',
    buyNow: 'Buy Now',
    deliveryEstimateLabel: 'Estimated Delivery',
    deliveryEstimateValue: '24–72h across Morocco · 4–7 days International DHL',
    shippingReturnsTitle: 'Shipping & Atelier Guarantee',
    shippingReturnsBody: 'Every TAZRZIT piece ships sealed from Tiznit with an authenticity certificate and 14-day unworn exchange privilege.',
    specificationsTitle: 'Specifications & Metallurgy',
    craftStoryTitle: 'Artisanal Craftsmanship & Sizing',
    reviewsTitle: 'Verified Collector Reviews',
    writeReviewTitle: 'Share Your Review',
    reviewTitleLabel: 'Headline',
    reviewCommentLabel: 'Your Impression',
    reviewRatingLabel: 'Rating',
    submitReview: 'Publish Review',
    signInToReview: 'Sign in with a verified account to submit a review.',
    verifyEmailToReview: 'Please verify your email address in your Account Dashboard before publishing a review.',
    noReviewsYet: 'Be the first collector to review this handcrafted piece.',
    relatedProductsTitle: 'Related Heritage Creations',

    viewerLoading: 'Loading interactive 3D silver model...',
    viewerError: 'Unable to display the 3D model file in this browser.',
    viewerAutoRotate: 'Auto-Orbit',
    viewerResetCamera: 'Reset View',
    viewerDragHint: 'Drag to orbit 360° · Scroll to zoom',

    homeHeadline: 'THE ART OF AMAZIGH ELEGANCE',
    homeSubheadline: 'Where Moroccan Heritage Meets Timeless Luxury.',
    exploreShopBtn: 'Explore Collection',
    discoverStoryBtn: 'Discover Our Story',
    featuredCollectionsTitle: 'Regional Heritage Collections',
    featuredProductsTitle: 'Editorial Showcase',
    testimonialsTitle: 'Collector Testimonials',
    atelierGalleryTitle: 'From the Tiznit Bench',
    newsletterTitle: 'Private Atelier Dispatch',
    newsletterSubtitle: 'Receive early access to signed Tazerzit collector editions and private Casablanca salon previews.',
    newsletterPlaceholder: 'Enter your email address...',
    newsletterSubmit: 'Subscribe',
    newsletterSuccess: 'Welcome to the TAZRZIT private dispatch list.',

    signInTitle: 'Sign In to TAZRZIT',
    signUpTitle: 'Create Your Collector Account',
    forgotPasswordTitle: 'Recover Password',
    emailLabel: 'Email Address',
    passwordLabel: 'Password',
    confirmPasswordLabel: 'Confirm Password',
    rememberMeLabel: 'Remember me for 30 days',
    fullNameLabel: 'Full Name',
    signInBtn: 'Sign In',
    signUpBtn: 'Create Account',
    continueWithGoogle: 'Continue with Google',
    forgotPasswordLink: 'Forgot password?',
    sendResetEmailBtn: 'Send Recovery Link',
    resetEmailSent: 'Password recovery instructions sent if an account exists for that email.',
    switchToSignUp: 'New to TAZRZIT? Create an account',
    switchToSignIn: 'Already have an account? Sign in',
    verifyEmailBannerTitle: 'Verify Your Email Address',
    verifyEmailBannerBody: 'For account security, please click the verification link sent to your inbox before placing orders or saving addresses.',
    resendVerificationBtn: 'Resend Verification Email',
    refreshVerificationBtn: 'I Verified — Refresh',
    verificationSentToast: 'Verification email dispatched.',
    signOutBtn: 'Sign Out',

    checkoutTitle: 'Atelier Checkout & Delivery',
    emptyCartTitle: 'Your Atelier Bag is Empty',
    emptyCartBody: 'Explore our handcrafted Amazigh rings, cuffs, and necklaces in the marketplace.',
    returnToShop: 'Browse Marketplace',
    couponLabel: 'Privilege Coupon Code',
    couponPlaceholder: 'e.g. TAZRZIT10',
    applyCouponBtn: 'Apply',
    removeCouponBtn: 'Remove',
    shippingAddressTitle: 'Delivery Destination',
    cityLabel: 'City / Destination',
    phoneLabel: 'Phone Number',
    addressLineLabel: 'Street Address / District',
    deliveryInstructionsLabel: 'Concierge / Delivery Notes',
    shippingMethodTitle: 'Moroccan & International Shipping',
    paymentMethodTitle: 'Payment Method',
    orderSummaryTitle: 'Order Summary',
    subtotalLabel: 'Subtotal',
    discountLabel: 'Coupon Privilege',
    shippingLabel: 'Insured Shipping',
    totalLabel: 'Total',
    placeOrderBtn: 'Confirm Order',
    orderConfirmedTitle: 'Order Registered',
    orderConfirmedSubtitle: 'Thank you. Our Tiznit silversmith concierge has received your reservation.',
    orderNumberLabel: 'Order Reference',
    trackOrderBtn: 'Track in My Orders',
    gatewayUnconfiguredNotice: 'Online bank card gateway is not configured on this environment. Submitting selects Atelier Card Invoice Pending — never processed without live verification.',
    codNotice: 'Pay in cash upon insured hand-delivery anywhere in Morocco.',
    wireNotice: 'Bank wire instructions will be issued by our Casablanca salon prior to dispatch.',

    dashboardTitle: 'Collector Dashboard',
    tabProfile: 'My Profile',
    tabOrders: 'My Orders',
    tabTracking: 'Order Tracking',
    tabWishlist: 'Wishlist',
    tabAddresses: 'Addresses',
    tabSettings: 'Account Settings',
    tabSecurity: 'Security',
    saveProfileBtn: 'Save Profile',
    addAddressBtn: 'Save Address',
    cancelOrderBtn: 'Cancel Order',
    trackingLookupPlaceholder: 'Enter Order Number (e.g. TZ-2026-...)',
    trackingLookupBtn: 'Track Order',

    adminTitle: 'TAZRZIT Administration Console',
    adminSyncCatalogBtn: 'Publish Curated Catalog to Database',
    adminTabOverview: 'Sales & Analytics',
    adminTabProducts: 'Products & 3D Media',
    adminTabCategories: 'Categories',
    adminTabInventory: 'Inventory',
    adminTabOrders: 'Orders',
    adminTabCustomers: 'Customers',
    adminTabCouponsReviews: 'Coupons & Reviews',

    shippingMethods: {
      standard_morocco: { label: 'Amana / Courier Morocco (2–3 Days)', eta: '2–3 Business Days', costMad: 65 },
      express_casablanca_rabat: { label: 'Casablanca / Rabat White-Glove (24h)', eta: '24 Hours', costMad: 120 },
      international_dhl: { label: 'DHL Express Insured Worldwide', eta: '4–7 Business Days', costMad: 450 },
    },
    paymentMethods: {
      cash_on_delivery: { label: 'Cash on Delivery (Morocco)', desc: 'Inspect packaging & pay on arrival' },
      bank_card_gateway: { label: 'Bank Card Gateway (CMI / Stripe)', desc: 'Secure card authorization when gateway is configured' },
      international_wire: { label: 'Atelier Bank Wire / Invoice', desc: 'Dedicated IBAN settlement before dispatch' },
    },
    orderStatuses: {
      pending_confirmation: 'Pending Confirmation',
      crafting: 'In Tiznit Atelier',
      shipped: 'Shipped',
      delivered: 'Delivered',
      cancelled: 'Cancelled',
      refunded: 'Refunded',
    },
  },

  fr: {
    announcement: 'ATELIER DE TIZNIT · LIVRAISON ASSURÉE OFFERTE AU MAROC DÈS 3 000 MAD · CODE TAZRZIT10',
    navShop: 'Boutique',
    navHome: 'Accueil',
    navCategories: 'Catégories',
    navCollections: 'Collections',
    navAbout: 'À Propos',
    navContact: 'Contact',
    navAccount: 'Compte',
    navAdmin: 'Admin',
    navWishlist: 'Favoris',
    navCart: 'Panier',
    navSizeGuide: 'Guide Tailles',
    navSignIn: 'Connexion',

    shopHeroTitle: 'Marché de Haute Joaillerie Amazighe TAZRZIT',
    shopHeroSubtitle: 'Argent massif 925, or antique 18k et pierres naturelles façonnés à Tiznit et dans l’Anti-Atlas.',
    searchPlaceholder: 'Rechercher bagues, manchettes, fibules Tazerzit, SKU, ambre...',
    searchClear: 'Effacer',
    searchSuggestionsLabel: 'Suggestions de l’Atelier',
    allCategories: 'Toutes les Catégories',
    allCollections: 'Toutes les Collections',
    filterAvailability: 'Disponibilité',
    inStockOnly: 'En Stock Uniquement',
    filterPriceRange: 'Prix Maximum',
    maxPriceLabel: 'Jusqu’à',
    filterHighlights: 'Sélection',
    onlyNewArrivals: 'Nouveautés',
    onlyBestSellers: 'Meilleures Ventes',
    onlyFeatured: 'Pièces Phares',
    only3D: 'Modèle 3D 360°',
    resetFilters: 'Réinitialiser',
    resultsCount: 'pièces',
    sortByLabel: 'Trier par',
    sortFeatured: 'Sélection Atelier',
    sortPriceAsc: 'Prix Croissant',
    sortPriceDesc: 'Prix Décroissant',
    sortRatingDesc: 'Mieux Notés',
    sortNewest: 'Nouveautés',
    noProductsFound: 'Aucune pièce amazighe ne correspond à vos filtres.',

    badge3D: '3D 360°',
    badgeVideo: 'Vidéo',
    badgeSale: 'Privilège',
    badgeNew: 'Nouveau',
    badgeBestSeller: 'Best-Seller',
    inStockLabel: 'En Stock',
    lowStockLabel: 'Stock Limité',
    outOfStockLabel: 'Sur Commande',
    quickView: 'Aperçu Rapide',
    viewDetails: 'Voir la Pièce',
    addToCart: 'Ajouter au Panier',
    addedToCart: 'Ajouté',
    addToWishlist: 'Ajouter aux Favoris',
    removeFromWishlist: 'Retirer des Favoris',

    backToShop: 'Retour à la Boutique',
    tabGallery: 'Photographies',
    tab3DView: 'Vue 3D 360°',
    tabVideo: 'Vidéo Atelier',
    zoomHint: 'Cliquez sur l’image pour zoomer sur les ciselures',
    zoomActive: 'Zoom actif · Déplacez le curseur',
    variantLabel: 'Finition / Édition',
    quantityLabel: 'Quantité',
    buyNow: 'Commander Maintenant',
    deliveryEstimateLabel: 'Livraison Estimée',
    deliveryEstimateValue: '24–72h au Maroc · 4–7 jours DHL International',
    shippingReturnsTitle: 'Expédition & Garantie Atelier',
    shippingReturnsBody: 'Chaque création TAZRZIT est livrée scellée depuis Tiznit avec certificat d’authenticité et échange sous 14 jours.',
    specificationsTitle: 'Spécifications & Métallurgie',
    craftStoryTitle: 'Savoir-Faire & Mesure',
    reviewsTitle: 'Avis des Collectionneurs',
    writeReviewTitle: 'Laisser un Avis',
    reviewTitleLabel: 'Titre',
    reviewCommentLabel: 'Votre Avis',
    reviewRatingLabel: 'Note',
    submitReview: 'Publier l’Avis',
    signInToReview: 'Connectez-vous avec un compte vérifié pour laisser un avis.',
    verifyEmailToReview: 'Veuillez vérifier votre e-mail depuis votre tableau de bord avant de publier.',
    noReviewsYet: 'Soyez le premier collectionneur à évaluer cette création.',
    relatedProductsTitle: 'Créations Associées',

    viewerLoading: 'Chargement du modèle 3D interactif...',
    viewerError: 'Impossible d’afficher ce modèle 3D.',
    viewerAutoRotate: 'Rotation Auto',
    viewerResetCamera: 'Réinitialiser',
    viewerDragHint: 'Glisser pour pivoter à 360° · Molette pour zoomer',

    homeHeadline: 'L’ART DE L’ÉLÉGANCE AMAZIGHE',
    homeSubheadline: 'Là où l’Héritage Marocain Rencontre le Luxe Intemporel.',
    exploreShopBtn: 'Explorer la Boutique',
    discoverStoryBtn: 'Découvrir Notre Histoire',
    featuredCollectionsTitle: 'Collections Régionales d’Héritage',
    featuredProductsTitle: 'Vitrine Éditoriale',
    testimonialsTitle: 'Témoignages Clients',
    atelierGalleryTitle: 'Depuis l’Établi de Tiznit',
    newsletterTitle: 'Cercle Privé TAZRZIT',
    newsletterSubtitle: 'Recevez en avant-première nos éditions signées et invitations au salon de Casablanca.',
    newsletterPlaceholder: 'Votre adresse e-mail...',
    newsletterSubmit: 'S’inscrire',
    newsletterSuccess: 'Bienvenue dans le cercle privé TAZRZIT.',

    signInTitle: 'Connexion à TAZRZIT',
    signUpTitle: 'Créer un Compte Collectionneur',
    forgotPasswordTitle: 'Mot de Passe Oublié',
    emailLabel: 'Adresse E-mail',
    passwordLabel: 'Mot de passe',
    confirmPasswordLabel: 'Confirmer le mot de passe',
    rememberMeLabel: 'Rester connecté 30 jours',
    fullNameLabel: 'Nom Complet',
    signInBtn: 'Se Connecter',
    signUpBtn: 'Créer un Compte',
    continueWithGoogle: 'Continuer avec Google',
    forgotPasswordLink: 'Mot de passe oublié ?',
    sendResetEmailBtn: 'Envoyer le Lien',
    resetEmailSent: 'Lien de récupération envoyé si un compte existe.',
    switchToSignUp: 'Nouveau chez TAZRZIT ? Créer un compte',
    switchToSignIn: 'Déjà inscrit ? Se connecter',
    verifyEmailBannerTitle: 'Vérifiez Votre Adresse E-mail',
    verifyEmailBannerBody: 'Par sécurité, veuillez cliquer sur le lien de confirmation envoyé dans votre boîte mail avant de commander.',
    resendVerificationBtn: 'Renvoyer l’E-mail',
    refreshVerificationBtn: 'J’ai Vérifié — Actualiser',
    verificationSentToast: 'E-mail de vérification envoyé.',
    signOutBtn: 'Déconnexion',

    checkoutTitle: 'Validation & Livraison',
    emptyCartTitle: 'Votre Panier est Vide',
    emptyCartBody: 'Découvrez nos bagues, manchettes et fibules amazighes dans la boutique.',
    returnToShop: 'Voir la Boutique',
    couponLabel: 'Code Privilège',
    couponPlaceholder: 'ex. TAZRZIT10',
    applyCouponBtn: 'Appliquer',
    removeCouponBtn: 'Retirer',
    shippingAddressTitle: 'Adresse de Livraison',
    cityLabel: 'Ville / Destination',
    phoneLabel: 'Téléphone',
    addressLineLabel: 'Adresse Complète',
    deliveryInstructionsLabel: 'Instructions de Livraison',
    shippingMethodTitle: 'Mode d’Expédition',
    paymentMethodTitle: 'Méthode de Paiement',
    orderSummaryTitle: 'Récapitulatif',
    subtotalLabel: 'Sous-total',
    discountLabel: 'Remise Privilège',
    shippingLabel: 'Livraison Assurée',
    totalLabel: 'Total',
    placeOrderBtn: 'Confirmer la Commande',
    orderConfirmedTitle: 'Commande Enregistrée',
    orderConfirmedSubtitle: 'Merci. Notre atelier de Tiznit a bien reçu votre commande.',
    orderNumberLabel: 'Référence Commande',
    trackOrderBtn: 'Suivre ma Commande',
    gatewayUnconfiguredNotice: 'La passerelle carte bancaire n’est pas encore activée. La commande sera enregistrée en attente de vérification.',
    codNotice: 'Paiement en espèces à la réception partout au Maroc.',
    wireNotice: 'Notre salon de Casablanca vous transmettra le RIB avant expédition.',

    dashboardTitle: 'Espace Collectionneur',
    tabProfile: 'Mon Profil',
    tabOrders: 'Mes Commandes',
    tabTracking: 'Suivi Colis',
    tabWishlist: 'Favoris',
    tabAddresses: 'Adresses',
    tabSettings: 'Paramètres',
    tabSecurity: 'Sécurité',
    saveProfileBtn: 'Enregistrer',
    addAddressBtn: 'Ajouter l’Adresse',
    cancelOrderBtn: 'Annuler',
    trackingLookupPlaceholder: 'N° de commande (ex. TZ-2026-...)',
    trackingLookupBtn: 'Rechercher',

    adminTitle: 'Console d’Administration TAZRZIT',
    adminSyncCatalogBtn: 'Synchroniser le Catalogue Initial',
    adminTabOverview: 'Statistiques',
    adminTabProducts: 'Produits & 3D',
    adminTabCategories: 'Catégories',
    adminTabInventory: 'Stocks',
    adminTabOrders: 'Commandes',
    adminTabCustomers: 'Clients',
    adminTabCouponsReviews: 'Coupons & Avis',

    shippingMethods: {
      standard_morocco: { label: 'Amana / Messagerie Maroc (2–3 jours)', eta: '2–3 Jours Ouvrés', costMad: 65 },
      express_casablanca_rabat: { label: 'Casablanca / Rabat Coursier Privé (24h)', eta: '24 Heures', costMad: 120 },
      international_dhl: { label: 'DHL Express International Assuré', eta: '4–7 Jours Ouvrés', costMad: 450 },
    },
    paymentMethods: {
      cash_on_delivery: { label: 'Paiement à la Livraison (Maroc)', desc: 'Règlement en espèces à la réception' },
      bank_card_gateway: { label: 'Carte Bancaire (CMI / Stripe)', desc: 'Autorisation sécurisée si configurée' },
      international_wire: { label: 'Virement Bancaire Atelier', desc: 'Règlement sur facture proforma' },
    },
    orderStatuses: {
      pending_confirmation: 'En attente',
      crafting: 'En atelier Tiznit',
      shipped: 'Expédiée',
      delivered: 'Livrée',
      cancelled: 'Annulée',
      refunded: 'Remboursée',
    },
  },

  ar: {
    announcement: 'محترف تيزنيت للفضة · توصيل مؤمّن مجاني في المغرب ابتداءً من 3000 درهم · الرمز TAZRZIT10',
    navShop: 'المتجر',
    navHome: 'الرئيسية',
    navCategories: 'الفئات',
    navCollections: 'المجموعات',
    navAbout: 'من نحن',
    navContact: 'تواصل معنا',
    navAccount: 'حسابي',
    navAdmin: 'الإدارة',
    navWishlist: 'المفضلة',
    navCart: 'الحقيبة',
    navSizeGuide: 'دليل المقاسات',
    navSignIn: 'تسجيل الدخول',

    shopHeroTitle: 'سوق تزر زيت للمجوهرات الأمازيغية الفاخرة',
    shopHeroSubtitle: 'فضة 925 أصيلة ولمسات ذهب عتيق وأحجار طبيعية مصاغة يدوياً في تيزنيت والأطلس الصغير.',
    searchPlaceholder: 'ابحث عن خاتم، سوار، تازرزيت، رمز SKU، كهرمان، فيروز...',
    searchClear: 'مسح',
    searchSuggestionsLabel: 'اقتراحات المحترف',
    allCategories: 'كل الفئات',
    allCollections: 'كل المجموعات',
    filterAvailability: 'التوفر',
    inStockOnly: 'المتوفر حالياً فقط',
    filterPriceRange: 'الحد الأقصى للسعر',
    maxPriceLabel: 'حتى',
    filterHighlights: 'تصفية متقدمة',
    onlyNewArrivals: 'وصل حديثاً',
    onlyBestSellers: 'الأكثر مبيعاً',
    onlyFeatured: 'قطع مختارة',
    only3D: 'عرض ثلاثي الأبعاد 360°',
    resetFilters: 'إعادة الضبط',
    resultsCount: 'قطعة',
    sortByLabel: 'الترتيب',
    sortFeatured: 'الموصى بها',
    sortPriceAsc: 'السعر: من الأقل للأعلى',
    sortPriceDesc: 'السعر: من الأعلى للأقل',
    sortRatingDesc: 'الأعلى تقييماً',
    sortNewest: 'الأحدث',
    noProductsFound: 'لا توجد قطع مطابقة لخيارات البحث الحالية.',

    badge3D: 'ثلاثي الأبعاد 360°',
    badgeVideo: 'فيديو',
    badgeSale: 'تخفيض',
    badgeNew: 'جديد',
    badgeBestSeller: 'الأكثر مبيعاً',
    inStockLabel: 'متوفر',
    lowStockLabel: 'كمية محدودة',
    outOfStockLabel: 'نفذت الكمية / حسب الطلب',
    quickView: 'معاينة سريعة',
    viewDetails: 'تفاصيل القطعة',
    addToCart: 'أضف للحقيبة',
    addedToCart: 'تمت الإضافة',
    addToWishlist: 'أضف للمفضلة',
    removeFromWishlist: 'إزالة من المفضلة',

    backToShop: 'العودة للمتجر',
    tabGallery: 'الصور',
    tab3DView: 'عرض 3D بزاوية 360°',
    tabVideo: 'فيديو القطعة',
    zoomHint: 'اضغط على الصورة لتكبير تفاصيل النقش',
    zoomActive: 'التكبير مفعّل · حرّك المؤشر للفحص',
    variantLabel: 'اختر الإصدار / التشطيب',
    quantityLabel: 'الكمية',
    buyNow: 'اشترِ الآن',
    deliveryEstimateLabel: 'موعد التوصيل المتوقع',
    deliveryEstimateValue: '24–72 ساعة داخل المغرب · 4–7 أيام دولياً عبر DHL',
    shippingReturnsTitle: 'الشحن وضمان المحترف',
    shippingReturnsBody: 'تشحن كل قطعة من محترف تيزنيت مختومة بشهادة الأصالة مع إمكانية الاستبدال خلال 14 يوماً.',
    specificationsTitle: 'المواصفات والمعادن',
    craftStoryTitle: 'قصة الحرفية والمقاس',
    reviewsTitle: 'تقييمات العملاء',
    writeReviewTitle: 'أضف تقييمك',
    reviewTitleLabel: 'عنوان التقييم',
    reviewCommentLabel: 'انطباعك',
    reviewRatingLabel: 'التقييم',
    submitReview: 'نشر التقييم',
    signInToReview: 'سجّل الدخول بحساب موثق لإضافة تقييم.',
    verifyEmailToReview: 'يرجى تأكيد بريدك الإلكتروني من لوحة الحساب قبل نشر التقييم.',
    noReviewsYet: 'كن أول من يقيّم هذه التحفة الأمازيغية.',
    relatedProductsTitle: 'قطع تراثية مشابهة',

    viewerLoading: 'جاري تحميل النموذج ثلاثي الأبعاد...',
    viewerError: 'تعذر عرض ملف 3D في هذا المتصفح.',
    viewerAutoRotate: 'دوران تلقائي',
    viewerResetCamera: 'إعادة الزاوية',
    viewerDragHint: 'اسحب للتدوير 360° · مرّر للتكبير',

    homeHeadline: 'فن الأناقة الأمازيغية',
    homeSubheadline: 'حيث يلتقي التراث المغربي بالفخامة الخالدة.',
    exploreShopBtn: 'استكشف المجموعة',
    discoverStoryBtn: 'اكتشف قصتنا',
    featuredCollectionsTitle: 'المجموعات التراثية المغربية',
    featuredProductsTitle: 'معرض التحف المختارة',
    testimonialsTitle: 'آراء عملائنا',
    atelierGalleryTitle: 'من ورشة الصياغة في تيزنيت',
    newsletterTitle: 'النشرة الخاصة بالمحترف',
    newsletterSubtitle: 'احصل على دعوات حصرية للإصدارات المحدودة وتشكيلات الصالون.',
    newsletterPlaceholder: 'أدخل بريدك الإلكتروني...',
    newsletterSubmit: 'اشتراك',
    newsletterSuccess: 'أهلاً بك في القائمة الخاصة لمحترف تزر زيت.',

    signInTitle: 'تسجيل الدخول إلى تزر زيت',
    signUpTitle: 'إنشاء حساب عميل جديد',
    forgotPasswordTitle: 'استعادة كلمة المرور',
    emailLabel: 'البريد الإلكتروني',
    passwordLabel: 'كلمة المرور',
    confirmPasswordLabel: 'تأكيد كلمة المرور',
    rememberMeLabel: 'تذكرني لمدة 30 يوماً',
    fullNameLabel: 'الاسم الكامل',
    signInBtn: 'دخول',
    signUpBtn: 'إنشاء الحساب',
    continueWithGoogle: 'المتابعة عبر Google',
    forgotPasswordLink: 'هل نسيت كلمة المرور؟',
    sendResetEmailBtn: 'إرسال رابط الاستعادة',
    resetEmailSent: 'تم إرسال تعليمات استعادة كلمة المرور إلى بريدك.',
    switchToSignUp: 'جديد في تزر زيت؟ أنشئ حساباً',
    switchToSignIn: 'لديك حساب بالفعل؟ سجّل الدخول',
    verifyEmailBannerTitle: 'تأكيد البريد الإلكتروني',
    verifyEmailBannerBody: 'لحماية حسابك، يرجى الضغط على رابط التأكيد المرسل لبريدك قبل إتمام الطلبات.',
    resendVerificationBtn: 'إعادة إرسال التأكيد',
    refreshVerificationBtn: 'تم التأكيد — تحديث',
    verificationSentToast: 'تم إرسال رسالة التأكيد.',
    signOutBtn: 'تسجيل الخروج',

    checkoutTitle: 'إتمام الطلب والتوصيل',
    emptyCartTitle: 'حقيبة التسوق فارغة',
    emptyCartBody: 'تصفح خواتم وأساور وقلادات تزر زيت المصاغة يدوياً.',
    returnToShop: 'تصفح المتجر',
    couponLabel: 'رمز القسيمة',
    couponPlaceholder: 'مثال: TAZRZIT10',
    applyCouponBtn: 'تطبيق',
    removeCouponBtn: 'إزالة',
    shippingAddressTitle: 'عنوان التوصيل',
    cityLabel: 'المدينة / الوجهة',
    phoneLabel: 'رقم الهاتف',
    addressLineLabel: 'العنوان الكامل',
    deliveryInstructionsLabel: 'ملاحظات التوصيل',
    shippingMethodTitle: 'خيارات الشحن بالمغرب والدولي',
    paymentMethodTitle: 'طريقة الدفع',
    orderSummaryTitle: 'ملخص الطلب',
    subtotalLabel: 'المجموع الفرعي',
    discountLabel: 'الخصم',
    shippingLabel: 'الشحن المؤمّن',
    totalLabel: 'الإجمالي',
    placeOrderBtn: 'تأكيد الطلب',
    orderConfirmedTitle: 'تم تسجيل طلبك بنجاح',
    orderConfirmedSubtitle: 'شكراً لك. استلم محترف تيزنيت طلبك وسيتواصل معك لتأكيد التجهيز.',
    orderNumberLabel: 'رقم الطلب',
    trackOrderBtn: 'تتبع طلبي',
    gatewayUnconfiguredNotice: 'بوابة البطاقة البنكية غير مفعلة حالياً على الخادم؛ سيتم تسجيل الطلب بحالة بانتظار التوثيق ولن يتم محاكاة أي دفع.',
    codNotice: 'ادفع نقداً عند استلام الطرد المؤمّن في جميع مدن المغرب.',
    wireNotice: 'سيتم تزويدك ببيانات التحويل البنكي من صالون الدار البيضاء قبل الإرسال.',

    dashboardTitle: 'لوحة تحكم العميل',
    tabProfile: 'ملفي الشخصي',
    tabOrders: 'طلباتي',
    tabTracking: 'تتبع الطلبات',
    tabWishlist: 'المفضلة',
    tabAddresses: 'العناوين',
    tabSettings: 'إعدادات الحساب',
    tabSecurity: 'الأمان',
    saveProfileBtn: 'حفظ التعديلات',
    addAddressBtn: 'حفظ العنوان',
    cancelOrderBtn: 'إلغاء الطلب',
    trackingLookupPlaceholder: 'أدخل رقم الطلب (مثال TZ-2026-...)',
    trackingLookupBtn: 'تتبع',

    adminTitle: 'لوحة إدارة تزر زيت',
    adminSyncCatalogBtn: 'مزامنة الكتالوج المبدئي في قاعدة البيانات',
    adminTabOverview: 'إحصائيات المبيعات',
    adminTabProducts: 'المنتجات والوسائط 3D',
    adminTabCategories: 'الفئات',
    adminTabInventory: 'المخزون',
    adminTabOrders: 'الطلبات',
    adminTabCustomers: 'العملاء',
    adminTabCouponsReviews: 'القسائم والتقييمات',

    shippingMethods: {
      standard_morocco: { label: 'أمانة / التوصيل بالمغرب (2–3 أيام)', eta: '2–3 أيام عمل', costMad: 65 },
      express_casablanca_rabat: { label: 'توصيل سريع الدار البيضاء والرباط (24 ساعة)', eta: '24 ساعة', costMad: 120 },
      international_dhl: { label: 'شحن دولي مؤمّن DHL Express', eta: '4–7 أيام عمل', costMad: 450 },
    },
    paymentMethods: {
      cash_on_delivery: { label: 'الدفع عند الاستلام (المغرب)', desc: 'ادفع نقداً عند استلام القطعة' },
      bank_card_gateway: { label: 'بطاقة بنكية (CMI / Stripe)', desc: 'متاح عند تفعيل بوابة الدفع المعتمدة' },
      international_wire: { label: 'تحويل بنكي للمحترف', desc: 'تسوية عبر الفاتورة قبل الشحن' },
    },
    orderStatuses: {
      pending_confirmation: 'بانتظار التأكيد',
      crafting: 'قيد الصياغة في تيزنيت',
      shipped: 'تم الشحن',
      delivered: 'تم التسليم',
      cancelled: 'ملغى',
      refunded: 'مسترد',
    },
  },

  zgh: {
    announcement: 'ⴰⵙⴰⵢⵔⴰⵔ ⵏ ⵓⵥⵕⴼ ⵏ ⵜⵉⵣⵏⵉⵜ · ⴰⵙⵉⵡⴹ ⵉⵜⵜⵓⴹⵎⵏⵏ ⴼⴰⴱⵓⵔ ⴳ ⵍⵎⵖⵔⵉⴱ ⵣⵉ 3000 ⴷⵔ · ⵜⴰⵏⴳⴰⵍⵜ TAZRZIT10',
    navShop: 'ⵜⴰⵃⴰⵏⵓⵜ',
    navHome: 'ⴰⵙⵏⵓⴱⴳ',
    navCategories: 'ⵜⴰⴳⴳⴰⵢⵉⵏ',
    navCollections: 'ⵉⴳⵔⴰⵡⵏ',
    navAbout: 'ⵅⴼ ⵜⴰⵣⵔⵣⵉⵜ',
    navContact: 'ⴰⵎⵢⴰⵡⴰⴹ',
    navAccount: 'ⴰⵎⵉⴹⴰⵏ ⵉⵏⵓ',
    navAdmin: 'ⵜⴰⵎⵙⵙⵓⴳⵓⵔⵜ',
    navWishlist: 'ⵉⵎⵓⵔⴰⵏ',
    navCart: 'ⵜⴰⵙⵓⵏⴼⵓⵜ',
    navSizeGuide: 'ⴰⵎⵏⵉⵔ ⵏ ⵡⴰⴽⵜⵓ',
    navSignIn: 'ⴰⴽⵛⵛⵓⵎ',

    shopHeroTitle: 'ⴰⴳⴰⴷⴰⵣ ⵏ ⵜⴰⵣⵔⵣⵉⵜ ⵏ ⵉⵥⵓⵣⴰⴼ ⵉⵎⴰⵣⵉⵖⵏ',
    shopHeroSubtitle: 'ⴰⵥⵕⴼ 925 ⴰⵥⵖⵓⵕⴰⵏ, ⵉⴳⵓⴷⵉⵜⵏ ⵏ ⵡⵓⵔⵖ 18k ⴷ ⵉⵥⵕⴰⵏ ⵏ ⵓⴳⴰⵎⴰ ⵉⵜⵜⵓⵙⴽⴰⵔⵏ ⵙ ⵓⴼⵓⵙ ⴳ ⵜⵉⵣⵏⵉⵜ ⴷ ⵡⴰⵟⵍⴰⵙ ⴰⵎⵥⵢⴰⵏ.',
    searchPlaceholder: 'ⵔⵣⵓ ⵜⵉⵅⴰⵜⴰⵎⵉⵏ, ⵜⵉⵏⴱⴰⵍⵉⵏ, ⵜⴰⵣⵔⵣⵉⵜ, SKU, ⵍⴽⴰⵀⵔⴰⵎⴰⵏ, ⵜⵓⵔⴽⵡⴰⵣ...',
    searchClear: 'ⵙⴼⴹ',
    searchSuggestionsLabel: 'ⵉⵙⵓⵎⴰⵔ ⵏ ⵓⵙⴰⵢⵔⴰⵔ',
    allCategories: 'ⵜⴰⴳⴳⴰⵢⵉⵏ ⴽⵓⵍⵍⵓ',
    allCollections: 'ⵉⴳⵔⴰⵡⵏ ⴽⵓⵍⵍⵓ',
    filterAvailability: 'ⵜⵉⵍⵍⵉⵜ',
    inStockOnly: 'ⵉⵍⵍⴰⵏ ⴳ ⵓⵅⵣⴰⵏ ⵖⴰⵙ',
    filterPriceRange: 'ⴰⵜⵉⴳ ⴰⵎⴰⵜⴰⵢ',
    maxPriceLabel: 'ⴰⵔ',
    filterHighlights: 'ⵉⵙⵜⴰⵢⵏ ⵉⵎⵥⵍⴰⵢⵏ',
    onlyNewArrivals: 'ⵉⵎⴰⵢⵏⵓⵜⵏ',
    onlyBestSellers: 'ⵉⵜⵜⵓⵙⵖⴰⵏ ⴱⴰⵀⵔⴰ',
    onlyFeatured: 'ⵜⵉⵖⴰⵡⵙⵉⵡⵉⵏ ⵉⵜⵜⵓⵙⵜⵉⵏ',
    only3D: 'ⴰⵙⴽⵏ 3D 360°',
    resetFilters: 'ⴰⵍⵙ ⵉⵙⵜⴰⵢⵏ',
    resultsCount: 'ⵜⵉⵖⴰⵡⵙⵉⵡⵉⵏ',
    sortByLabel: 'ⵙⵎⵉⵍ ⵙ',
    sortFeatured: 'ⵉⵜⵜⵓⵙⵜⵉⵏ',
    sortPriceAsc: 'ⴰⵜⵉⴳ: ⵣⵉ ⵡⵉⵏ ⵉⵣⴷⵔⵏ',
    sortPriceDesc: 'ⴰⵜⵉⴳ: ⵣⵉ ⵡⵉⵏ ⵢⵓⵍⵉⵏ',
    sortRatingDesc: 'ⴰⵙⵎⵉⵍ ⵢⵓⵍⵉⵏ',
    sortNewest: 'ⵉⵎⴰⵢⵏⵓⵜⵏ',
    noProductsFound: 'ⵓⵔ ⵍⵍⵉⵏⵜ ⵜⵖⴰⵡⵙⵉⵡⵉⵏ ⵉⵎⵙⴰⵙⴰⵏ ⴷ ⵓⵔⵣⵣⵓ ⵏⵏⵓⵏ.',

    badge3D: '3D 360°',
    badgeVideo: 'ⴰⴼⵉⴷⵢⵓ',
    badgeSale: 'ⴰⵙⴷⵔⵓⵙ',
    badgeNew: 'ⴰⵎⴰⵢⵏⵓ',
    badgeBestSeller: 'ⵉⵜⵜⵓⵙⵖⴰⵏ ⴱⴰⵀⵔⴰ',
    inStockLabel: 'ⵉⵍⵍⴰ',
    lowStockLabel: 'ⵉⴷⵔⵓⵙ ⴳ ⵓⵅⵣⴰⵏ',
    outOfStockLabel: 'ⵉⵇⵇⵉⵎ / ⵖⴼ ⵓⵙⵓⵜⵔ',
    quickView: 'ⴰⵙⴽⵏ ⵉⵣⵔⴱⵏ',
    viewDetails: 'ⵉⴼⵔⵓⵔⵉⵜⵏ',
    addToCart: 'ⵔⵏⵓ ⵙ ⵜⵙⵓⵏⴼⵓⵜ',
    addedToCart: 'ⵉⵜⵜⵓⵔⵏⴰ',
    addToWishlist: 'ⵔⵏⵓ ⵙ ⵉⵎⵓⵔⴰⵏ',
    removeFromWishlist: 'ⴽⴽⵙ ⵣⵉ ⵉⵎⵓⵔⴰⵏ',

    backToShop: 'ⵓⵖⵓⵍ ⵙ ⵜⵃⴰⵏⵓⵜ',
    tabGallery: 'ⵜⵉⵡⵍⴰⴼⵉⵏ',
    tab3DView: 'ⴰⵙⴽⵏ 3D 360°',
    tabVideo: 'ⴰⴼⵉⴷⵢⵓ',
    zoomHint: 'ⴰⴷⵔ ⵖⴼ ⵜⵡⵍⴰⴼⵜ ⵉ ⵓⵙⵎⵖⵓⵔ ⵏ ⵉⵣⵏⵉⴳⵏ',
    zoomActive: 'ⴰⵙⵎⵖⵓⵔ ⵉⵔⵎⴷ · ⵙⵎⵓⵙⵙⵓ ⵉ ⵓⵙⴼⴰⵡ',
    variantLabel: 'ⵙⵜⵉ ⵜⴰⵙⵓⵖⵍⵜ / ⴰⵙⵎⵓⵜⵜⴳ',
    quantityLabel: 'ⵜⴰⵙⵎⴽⵜⴰ',
    buyNow: 'ⵙⵖ ⴷⵖⵉ',
    deliveryEstimateLabel: 'ⴰⴽⵓⴷ ⵏ ⵓⵙⵉⵡⴹ',
    deliveryEstimateValue: '24–72 ⵏ ⵜⵙⵔⴰⴳⵜ ⴳ ⵍⵎⵖⵔⵉⴱ · 4–7 ⵏ ⵡⵓⵙⵙⴰⵏ DHL',
    shippingReturnsTitle: 'ⴰⵙⵉⵡⴹ ⴷ ⵜⴰⴹⵎⴰⵏⵜ ⵏ ⵓⵙⴰⵢⵔⴰⵔ',
    shippingReturnsBody: 'ⴽⵓ ⵜⴰⵖⴰⵡⵙⴰ ⵜⴻⵜⵜⵓⵣⵏ ⵣⵉ ⵜⵉⵣⵏⵉⵜ ⵙ ⵜⵏⴼⵓⵍⵜ ⵏ ⵜⵥⵓⵕⵉ ⴷ ⵓⵙⵏⴼⵍ ⴳ 14 ⵏ ⵡⵓⵙⵙⴰⵏ.',
    specificationsTitle: 'ⵜⵉⴼⵔⴽⵉⵡⵉⵏ ⴷ ⵉⵎⵖⵓⵣⵏ',
    craftStoryTitle: 'ⵜⴰⵏⴼⵓⵙⵜ ⵏ ⵜⵥⵓⵕⵉ ⴷ ⵡⴰⴽⵜⵓ',
    reviewsTitle: 'ⵉⵙⵎⵉⵍⵏ ⵏ ⵉⵎⵙⵖⴰⵏ',
    writeReviewTitle: 'ⴰⵔⴰ ⴰⵙⵎⵉⵍ ⵏⵏⴽ',
    reviewTitleLabel: 'ⴰⵣⵡⵍ ⵏ ⵓⵙⵎⵉⵍ',
    reviewCommentLabel: 'ⴰⵎⵢⴰⵡⴰⵍ ⵏⵏⴽ',
    reviewRatingLabel: 'ⴰⵙⵎⵉⵍ',
    submitReview: 'ⵣⵏ ⴰⵙⵎⵉⵍ',
    signInToReview: 'ⴽⵛⵎ ⵙ ⵓⵎⵉⴹⴰⵏ ⵉⵜⵜⵓⵙⵏⵜⵎⵏ ⴰⴷ ⵜⴰⵔⴰⵜ ⴰⵙⵎⵉⵍ.',
    verifyEmailToReview: 'ⵙⵏⵜⵎ ⵉⵎⴰⵢⵍ ⵏⵏⴽ ⴳ ⵜⵙⵏⴰ ⵏ ⵓⵎⵉⴹⴰⵏ ⵇⴱⵍ ⴰⴷ ⵜⴰⵔⴰⵜ ⴰⵙⵎⵉⵍ.',
    noReviewsYet: 'ⵉⵍⵉ ⴷ ⴰⵎⵣⵡⴰⵔⵓ ⵉⵜⵜⴰⵔⴰⵏ ⴰⵙⵎⵉⵍ ⵖⴼ ⵜⵖⴰⵡⵙⴰ ⴰⴷ.',
    relatedProductsTitle: 'ⵜⵉⵖⴰⵡⵙⵉⵡⵉⵏ ⵏ ⵜⴰⵢⵙⵉ ⵉⵎⵙⴰⵙⴰⵏ',

    viewerLoading: 'ⴰⵙⴰⵍⵉ ⵏ ⵓⵙⴽⵏ 3D 360°...',
    viewerError: 'ⵓⵔ ⵉⵣⵎⵉⵔ ⵓⵙⵉⵍⵖ ⵏ 3D ⴳ ⵓⵎⵙⵙⵓⵜⵍ ⴰⴷ.',
    viewerAutoRotate: 'ⴰⵙⵓⵜⵍ ⴰⵡⵓⵔⵎⴰⵏ',
    viewerResetCamera: 'ⴰⵍⵙ ⴰⵙⴽⵏ',
    viewerDragHint: 'ⵣⵣⵓⵖⵔ ⵉ ⵓⵙⵓⵜⵍ 360° · ⵙⵎⵖⵓⵔ ⵙ ⵜⵖⴰⵔⴰⵙⵜ',

    homeHeadline: 'ⵜⴰⵥⵓⵕⵉ ⵏ ⵉⵥⵓⵣⴰⴼ ⵉⵎⴰⵣⵉⵖⵏ',
    homeSubheadline: 'ⵎⴰⵏⵉ ⴳ ⵉⵜⵜⵎⵍⴰⵍ ⵓⵎⵣⵔⵓⵢ ⴰⵎⵖⵔⵉⴱⵉ ⴷ ⵜⴰⴼⵓⵍⴽⵉ ⵉⵖⴰⵎⴰⵏ.',
    exploreShopBtn: 'ⵙⵉⴳⴳⵍ ⵜⴰⵃⴰⵏⵓⵜ',
    discoverStoryBtn: 'ⵙⵙⵏ ⵜⴰⵏⴼⵓⵙⵜ ⵏⵏⵖ',
    featuredCollectionsTitle: 'ⵉⴳⵔⴰⵡⵏ ⵏ ⵜⴰⵢⵙⵉ ⵜⴰⵎⵖⵔⵉⴱⵉⵜ',
    featuredProductsTitle: 'ⴰⴼⵙⴰⵔ ⵏ ⵜⵖⴰⵡⵙⵉⵡⵉⵏ ⵉⵜⵜⵓⵙⵜⵉⵏ',
    testimonialsTitle: 'ⴰⵡⴰⵍ ⵏ ⵉⵎⵙⵖⴰⵏ ⵏⵏⵖ',
    atelierGalleryTitle: 'ⵣⵉ ⵓⵙⴰⵢⵔⴰⵔ ⵏ ⵜⵉⵣⵏⵉⵜ',
    newsletterTitle: 'ⵜⴰⴱⵔⴰⵜ ⵜⵓⵙⵍⵉⴳⵜ ⵏ ⵓⵙⴰⵢⵔⴰⵔ',
    newsletterSubtitle: 'ⴰⵡⵉ ⵉⵙⵉⵡⴹⵏ ⵉⵎⵣⵡⵓⵔⴰ ⵖⴼ ⵉⴳⵔⴰⵡⵏ ⵉⵎⴰⵢⵏⵓⵜⵏ ⴷ ⵉⵙⴼⵙⴰⵔⵏ.',
    newsletterPlaceholder: 'ⴰⵔⴰ ⵉⵎⴰⵢⵍ ⵏⵏⴽ...',
    newsletterSubmit: 'ⵔⵏⵓ',
    newsletterSuccess: 'ⴰⵏⵙⵓⴼ ⵙ ⵓⵎⵓⵖ ⵓⵙⵍⵉⴳ ⵏ ⵜⴰⵣⵔⵣⵉⵜ.',

    signInTitle: 'ⴰⴽⵛⵛⵓⵎ ⵙ ⵜⴰⵣⵔⵣⵉⵜ',
    signUpTitle: 'ⵙⵏⵓⵍⴼⵓ ⴰⵎⵉⴹⴰⵏ ⴰⵎⴰⵢⵏⵓ',
    forgotPasswordTitle: 'ⵔⴰⵔ ⵜⴰⴳⵓⵔⵉ ⵏ ⵓⵣⵔⴰⵢ',
    emailLabel: 'ⵉⵎⴰⵢⵍ',
    passwordLabel: 'ⵜⴰⴳⵓⵔⵉ ⵏ ⵓⵣⵔⴰⵢ',
    confirmPasswordLabel: 'ⵙⵏⵜⵎ ⵜⴰⴳⵓⵔⵉ ⵏ ⵓⵣⵔⴰⵢ',
    rememberMeLabel: 'ⴽⵜⵉ ⵢⵉ ⵉ 30 ⵏ ⵡⵓⵙⵙⴰⵏ',
    fullNameLabel: 'ⵉⵙⵎ ⵓⵎⵎⵉⴷ',
    signInBtn: 'ⴽⵛⵎ',
    signUpBtn: 'ⵙⵏⵓⵍⴼⵓ ⴰⵎⵉⴹⴰⵏ',
    continueWithGoogle: 'ⴽⵎⵎⵍ ⵙ Google',
    forgotPasswordLink: 'ⵜⵜⵓⵜ ⵜⴰⴳⵓⵔⵉ ⵏ ⵓⵣⵔⴰⵢ?',
    sendResetEmailBtn: 'ⵣⵏ ⴰⵙⵖⵏ ⵏ ⵓⵙⵓⵖⴰⵍ',
    resetEmailSent: 'ⵉⵜⵜⵓⵣⵏ ⵓⵙⵖⵏ ⵏ ⵓⵙⵓⵖⴰⵍ ⵙ ⵉⵎⴰⵢⵍ ⵏⵏⴽ.',
    switchToSignUp: 'ⴰⵎⴰⵢⵏⵓ ⴳ ⵜⴰⵣⵔⵣⵉⵜ? ⵙⵏⵓⵍⴼⵓ ⴰⵎⵉⴹⴰⵏ',
    switchToSignIn: 'ⵖⵓⵔⴽ ⴰⵎⵉⴹⴰⵏ? ⴽⵛⵎ',
    verifyEmailBannerTitle: 'ⴰⵙⵏⵜⵎ ⵏ ⵉⵎⴰⵢⵍ',
    verifyEmailBannerBody: 'ⵉ ⵓⴼⵔⴰⴳ ⵏ ⵓⵎⵉⴹⴰⵏ ⵏⵏⴽ, ⴰⴷⵔ ⵖⴼ ⵓⵙⵖⵏ ⵏ ⵓⵙⵏⵜⵎ ⵉⵜⵜⵓⵣⵏⵏ ⵙ ⵉⵎⴰⵢⵍ.',
    resendVerificationBtn: 'ⴰⵍⵙ ⴰⵣⵏ ⵏ ⵓⵙⵏⵜⵎ',
    refreshVerificationBtn: 'ⵉⵜⵜⵓⵙⵏⵜⵎ — ⵙⵎⴰⵢⵏⵓ',
    verificationSentToast: 'ⵜⴻⵜⵜⵓⵣⵏ ⵜⴱⵔⴰⵜ ⵏ ⵓⵙⵏⵜⵎ.',
    signOutBtn: 'ⴼⴼⵖ',

    checkoutTitle: 'ⴰⵙⵎⴷⵓ ⵏ ⵓⵙⵓⵜⵔ ⴷ ⵓⵙⵉⵡⴹ',
    emptyCartTitle: 'ⵜⴰⵙⵓⵏⴼⵓⵜ ⵏⵏⴽ ⵜⵅⵡⴰ',
    emptyCartBody: 'ⵙⵉⴳⴳⵍ ⵜⵉⵅⴰⵜⴰⵎⵉⵏ, ⵜⵉⵏⴱⴰⵍⵉⵏ ⴷ ⵉⵣⵔⴰⵔⵏ ⵏ ⵜⴰⵣⵔⵣⵉⵜ.',
    returnToShop: 'ⵓⵖⵓⵍ ⵙ ⵜⵃⴰⵏⵓⵜ',
    couponLabel: 'ⵜⴰⵏⴳⴰⵍⵜ ⵏ ⵓⵙⴷⵔⵓⵙ',
    couponPlaceholder: 'ⴰⵎ. TAZRZIT10',
    applyCouponBtn: 'ⵙⵎⵔⵙ',
    removeCouponBtn: 'ⴽⴽⵙ',
    shippingAddressTitle: 'ⵜⴰⵏⵙⴰ ⵏ ⵓⵙⵉⵡⴹ',
    cityLabel: 'ⵜⵉⵖⵔⵎⵜ / ⴰⵏⵙⴰ',
    phoneLabel: 'ⴰⵜⵉⵍⵉⴼⵓⵏ',
    addressLineLabel: 'ⵜⴰⵏⵙⴰ ⵜⵓⵎⵎⵉⴷⵜ',
    deliveryInstructionsLabel: 'ⵜⵉⵎⵍⵉⵍⵉⵏ ⵏ ⵓⵙⵉⵡⴹ',
    shippingMethodTitle: 'ⵜⴰⵖⴰⵔⴰⵙⵜ ⵏ ⵓⵙⵉⵡⴹ',
    paymentMethodTitle: 'ⵜⴰⵖⴰⵔⴰⵙⵜ ⵏ ⵓⵅⵍⵍⵚ',
    orderSummaryTitle: 'ⴰⵙⵓⴳⵣ ⵏ ⵓⵙⵓⵜⵔ',
    subtotalLabel: 'ⴰⵎⴰⴹⴰⵏ ⴰⵎⵣⵡⴰⵔⵓ',
    discountLabel: 'ⴰⵙⴷⵔⵓⵙ',
    shippingLabel: 'ⴰⵙⵉⵡⴹ ⵉⵜⵜⵓⴹⵎⵏⵏ',
    totalLabel: 'ⴰⵎⴰⴹⴰⵏ ⴰⵎⴰⵜⴰⵢ',
    placeOrderBtn: 'ⵙⵏⵜⵎ ⴰⵙⵓⵜⵔ',
    orderConfirmedTitle: 'ⵉⵜⵜⵓⵣⵎⵎⴻⵎ ⵓⵙⵓⵜⵔ ⵏⵏⴽ',
    orderConfirmedSubtitle: 'ⵜⴰⵏⵎⵎⵉⵔⵜ. ⵉⵙⵏⵓⴱⴳ ⵓⵙⴰⵢⵔⴰⵔ ⵏ ⵜⵉⵣⵏⵉⵜ ⴰⵙⵓⵜⵔ ⵏⵏⴽ.',
    orderNumberLabel: 'ⵓⵟⵟⵓⵏ ⵏ ⵓⵙⵓⵜⵔ',
    trackOrderBtn: 'ⴹⴼⵕ ⴰⵙⵓⵜⵔ ⵉⵏⵓ',
    gatewayUnconfiguredNotice: 'ⵜⴰⴱⴱⵓⵔⵜ ⵏ ⵜⴽⴰⵕⴹⴰ ⵜⴰⴱⴰⵏⴽⴰⵏⵜ ⵓⵔ ⵜⵔⵎⵉⴷ ⵜⵓⵔⴰ; ⴰⴷ ⵉⵜⵜⵓⵣⵎⵎⴻⵎ ⵓⵙⵓⵜⵔ ⴰⵔ ⴰⵙⵏⵜⵎ.',
    codNotice: 'ⵅⵍⵍⵚ ⵙ ⵓⴼⵓⵙ ⵖⵔ ⵓⵙⵉⵡⴹ ⴳ ⵜⵖⵔⵎⵉⵏ ⵏ ⵍⵎⵖⵔⵉⴱ ⴽⵓⵍⵍⵓ.',
    wireNotice: 'ⴰⴷ ⴰⴽ ⵏⴰⵣⵏ ⵉⵙⴼⴽⴰ ⵏ ⵓⵙⵙⵉⵡⴹ ⴰⴱⴰⵏⴽⴰⵏ ⵣⵉ ⵜⴰⴷⴷⴰⵔⵜ ⵜⵓⵎⵍⵉⵍⵜ.',

    dashboardTitle: 'ⴰⵙⴰⵢⵔⴰⵔ ⵏ ⵓⵎⵙⵖⵉ',
    tabProfile: 'ⴰⴼⵔⵉⵙ ⵉⵏⵓ',
    tabOrders: 'ⵉⵙⵓⵜⵓⵔⵏ ⵉⵏⵓ',
    tabTracking: 'ⴰⴹⴼⵓⵕ ⵏ ⵓⵙⵉⵡⴹ',
    tabWishlist: 'ⵉⵎⵓⵔⴰⵏ',
    tabAddresses: 'ⵜⵉⵏⵙⵉⵡⵉⵏ',
    tabSettings: 'ⵜⵉⵙⵖⴰⵍ',
    tabSecurity: 'ⵜⴰⵏⴼⵔⵓⵜ',
    saveProfileBtn: 'ⵃⴹⵓ ⵉⵙⵏⴼⴰⵍⵏ',
    addAddressBtn: 'ⵃⴹⵓ ⵜⴰⵏⵙⴰ',
    cancelOrderBtn: 'ⵙⵔ ⴰⵙⵓⵜⵔ',
    trackingLookupPlaceholder: 'ⵓⵟⵟⵓⵏ ⵏ ⵓⵙⵓⵜⵔ (ⴰⵎ. TZ-2026-...)',
    trackingLookupBtn: 'ⵔⵣⵓ',

    adminTitle: 'ⵜⴰⵎⵙⵙⵓⴳⵓⵔⵜ ⵏ ⵜⴰⵣⵔⵣⵉⵜ',
    adminSyncCatalogBtn: 'ⵙⵎⵙⴰⵙⴰ ⴰⴳⴰⴷⴰⵣ ⴰⵎⵣⵡⴰⵔⵓ',
    adminTabOverview: 'ⵜⵉⵙⵏⵎⴽⵜⵉⵏ',
    adminTabProducts: 'ⵉⴼⴰⵔⵉⵙⵏ & 3D',
    adminTabCategories: 'ⵜⴰⴳⴳⴰⵢⵉⵏ',
    adminTabInventory: 'ⴰⵅⵣⴰⵏ',
    adminTabOrders: 'ⵉⵙⵓⵜⵓⵔⵏ',
    adminTabCustomers: 'ⵉⵎⵙⵖⴰⵏ',
    adminTabCouponsReviews: 'ⵜⵉⵏⴳⴰⵍⵉⵏ & ⵉⵙⵎⵉⵍⵏ',

    shippingMethods: {
      standard_morocco: { label: 'ⴰⵎⴰⵏⴰ / ⴰⵙⵉⵡⴹ ⴳ ⵍⵎⵖⵔⵉⴱ (2–3 ⵏ ⵡⵓⵙⵙⴰⵏ)', eta: '2–3 ⵏ ⵡⵓⵙⵙⴰⵏ', costMad: 65 },
      express_casablanca_rabat: { label: 'ⴰⵙⵉⵡⴹ ⵉⵣⵔⴱⵏ ⴰⵏⴼⴰ ⴷ ⵕⵕⴱⴰⵟ (24 ⵜⵙⵔⴰⴳⵜ)', eta: '24 ⵏ ⵜⵙⵔⴰⴳⵜ', costMad: 120 },
      international_dhl: { label: 'DHL Express ⴰⵎⴰⴹⵍⴰⵏ ⵉⵜⵜⵓⴹⵎⵏⵏ', eta: '4–7 ⵏ ⵡⵓⵙⵙⴰⵏ', costMad: 450 },
    },
    paymentMethods: {
      cash_on_delivery: { label: 'ⴰⵅⵍⵍⵚ ⵖⵔ ⵓⵙⵉⵡⴹ (ⵍⵎⵖⵔⵉⴱ)', desc: 'ⵅⵍⵍⵚ ⵙ ⵓⴼⵓⵙ ⵉⴳ ⵜⵓⵎⵥⵜ ⵜⴰⵖⴰⵡⵙⴰ' },
      bank_card_gateway: { label: 'ⵜⴰⴽⴰⵕⴹⴰ ⵜⴰⴱⴰⵏⴽⴰⵏⵜ (CMI / Stripe)', desc: 'ⴰⵅⵍⵍⵚ ⵉⵜⵜⵓⴹⵎⵏⵏ ⵉⴳ ⵉⵔⵎⴷ' },
      international_wire: { label: 'ⴰⵙⵙⵉⵡⴹ ⴰⴱⴰⵏⴽⴰⵏ ⵏ ⵓⵙⴰⵢⵔⴰⵔ', desc: 'ⴰⵅⵍⵍⵚ ⵙ ⵜⴼⴰⴽⵜⵓⵔⵜ ⵇⴱⵍ ⴰⵙⵉⵡⴹ' },
    },
    orderStatuses: {
      pending_confirmation: 'ⵉⵜⵜⵔⴰⵊⵓ ⴰⵙⵏⵜⵎ',
      crafting: 'ⴳ ⵓⵙⴰⵢⵔⴰⵔ ⵏ ⵜⵉⵣⵏⵉⵜ',
      shipped: 'ⵉⵜⵜⵓⵣⵏ',
      delivered: 'ⵉⵜⵜⵓⵙⵉⵡⴹ',
      cancelled: 'ⵉⵜⵜⵓⵙⵔ',
      refunded: 'ⵉⵜⵜⵓⵔⴰⵔ',
    },
  },
};
