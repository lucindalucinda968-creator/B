import { CountryCode, LanguageCode, Property } from '../types/rentoria';

export const AUTHORIZED_PORTALS_BY_COUNTRY: Record<
  CountryCode,
  { portalName: string; agreementRef: string; region: string }[]
> = {
  FR: [
    { portalName: 'SeLoger', agreementRef: 'PARTNER-FR-SL-2026', region: 'France' },
    { portalName: 'Leboncoin', agreementRef: 'PARTNER-FR-LBC-2026', region: 'France' },
    { portalName: "Bien'ici", agreementRef: 'PARTNER-FR-BI-2026', region: 'France' },
  ],
  DE: [
    { portalName: 'ImmoScout24', agreementRef: 'PARTNER-DE-IS24-2026', region: 'Deutschland' },
    { portalName: 'Immowelt', agreementRef: 'PARTNER-DE-IW-2026', region: 'Deutschland' },
    { portalName: 'Kleinanzeigen', agreementRef: 'PARTNER-DE-KA-2026', region: 'Deutschland' },
  ],
  IT: [
    { portalName: 'Immobiliare.it', agreementRef: 'PARTNER-IT-IMM-2026', region: 'Italia' },
    { portalName: 'Idealista', agreementRef: 'PARTNER-IT-IDE-2026', region: 'Italia' },
  ],
  ES: [
    { portalName: 'Idealista', agreementRef: 'PARTNER-ES-IDE-2026', region: 'España' },
    { portalName: 'Fotocasa', agreementRef: 'PARTNER-ES-FC-2026', region: 'España' },
    { portalName: 'Habitaclia', agreementRef: 'PARTNER-ES-HB-2026', region: 'España' },
  ],
};

export const IMAGE_ASSETS = {
  heroParis: '/src/assets/images/hero_paris_haussmann_1797171921191.jpg',
  villaProvence: '/src/assets/images/villa_provence_azure_1797171921785.jpg',
  loftBerlin: '/src/assets/images/loft_berlin_mitte_1797171923783.jpg',
  apartmentMilan: '/src/assets/images/apartment_milan_brera_1797171923003.jpg',
  penthouseBarcelona: '/src/assets/images/penthouse_barcelona_eixample_1797171924602.jpg',
  suiteInterior: '/src/assets/images/interior_european_suite_1797171924198.jpg',
  aptLyon: '/src/assets/images/apt_lyon_france_1797173319125.jpg',
  aptNice: '/src/assets/images/apt_nice_riviera_1797173319297.jpg',
  aptMunich: '/src/assets/images/apt_munich_germany_1797173319826.jpg',
  aptRome: '/src/assets/images/apt_rome_italy_1797173318677.jpg',
  aptMadrid: '/src/assets/images/apt_madrid_spain_1797173320532.jpg',
  aptKitchen: '/src/assets/images/apt_european_kitchen_1797173322045.jpg',
  aptBordeaux: '/src/assets/images/apt_bordeaux_france_1797173836979.jpg',
  aptMarseille: '/src/assets/images/apt_marseille_sea_1797173838678.jpg',
  aptHamburg: '/src/assets/images/apt_hamburg_loft_1797173839180.jpg',
  aptFlorence: '/src/assets/images/apt_florence_italy_1797173839296.jpg',
  aptVenice: '/src/assets/images/apt_venice_canal_1797173840263.jpg',
  aptSeville: '/src/assets/images/apt_seville_spain_1797173837528.jpg',
};

export const SEED_PROPERTIES: Omit<Property, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'fr-paris-saint-germain-01',
    title: 'Appartement Haussmannien Saint-Germain',
    description:
      'Résidence d’exception située au quatrième étage avec ascenseur, parquet en point de Hongrie, cheminées en marbre d’époque et balcon filant donnant sur les toits parisiens. Entièrement vérifié par les équipes RENTORIA France.',
    country: 'FR',
    city: 'Paris',
    neighborhood: 'Saint-Germain-des-Prés (6e)',
    addressAuthorized: true,
    address: '24 Rue Jacob, 75006 Paris',
    propertyType: 'apartment',
    furnished: true,
    bedrooms: 2,
    surfaceArea: 92,
    maxGuests: 4,
    pricePerNight: 290,
    pricePerWeek: 1850,
    pricePerMonth: 6400,
    extraFees: 0,
    depositPercent: 50,
    minNights: 1,
    maxNights: 90,
    amenities: ['Fibre optique', 'Climatisation', 'Ascenseur', 'Balcon filant', 'Cuisine équipée', 'Lave-linge'],
    rentalConditions:
      'Location saisonnière ou mobilité professionnelle. Remise des clés coordonnée par RENTORIA après réception de l’acompte par le propriétaire.',
    cancellationPolicy: 'Annulation sans frais jusqu’à 14 jours avant l’arrivée ; 50 % retenu entre 14 et 7 jours.',
    availabilityStatus: 'available',
    availableFrom: '2026-12-15',
    availableTo: '2027-09-30',
    photos: [IMAGE_ASSETS.heroParis, IMAGE_ASSETS.suiteInterior, IMAGE_ASSETS.aptKitchen],
    sourcePortal: 'RENTORIA Direct',
    broadcastAuthorized: true,
    verified: true,
    featured: true,
  },
  {
    id: 'fr-luberon-gordes-02',
    title: 'Bastide en Pierre & Piscine en Provence',
    description:
      'Propriété provençale authentique entourée d’oliviers centenaires avec piscine chauffée, pergola ombragée et vue dégagée sur le massif du Luberon. Contrat de diffusion validé avec le partenaire SeLoger.',
    country: 'FR',
    city: 'Gordes',
    neighborhood: 'Vallée du Luberon',
    addressAuthorized: false,
    address: '',
    propertyType: 'villa',
    furnished: true,
    bedrooms: 4,
    surfaceArea: 220,
    maxGuests: 8,
    pricePerNight: 480,
    pricePerWeek: 3100,
    pricePerMonth: 10800,
    extraFees: 0,
    depositPercent: 40,
    minNights: 1,
    maxNights: 60,
    amenities: ['Piscine chauffée', 'Jardin clos', 'Terrasse pergola', 'Stationnement privé', 'Fibre optique', 'Barbecue'],
    rentalConditions:
      'Séjours familiaux ou retraites professionnelles. Entretien piscine inclus chaque semaine. Dépôt de garantie convenu lors de la confirmation.',
    cancellationPolicy: 'Annulation gratuite jusqu’à 30 jours avant l’arrivée ; acompte non remboursable passé ce délai.',
    availabilityStatus: 'available',
    availableFrom: '2026-12-20',
    availableTo: '2027-10-15',
    photos: [IMAGE_ASSETS.villaProvence, IMAGE_ASSETS.suiteInterior, IMAGE_ASSETS.aptKitchen],
    sourcePortal: 'SeLoger',
    broadcastAuthorized: true,
    verified: true,
    featured: true,
  },
  {
    id: 'de-berlin-mitte-03',
    title: 'Loft Architectural Linienstraße Mitte',
    description:
      'Ancien atelier réhabilité offrant une hauteur sous plafond de 4,5 mètres, grandes verrières industrielles sur cour arborée et mobilier Bauhaus sur mesure. Flux partenaire vérifié ImmoScout24.',
    country: 'DE',
    city: 'Berlin',
    neighborhood: 'Mitte · Linienstraße',
    addressAuthorized: true,
    address: 'Linienstraße 118, 10115 Berlin',
    propertyType: 'apartment',
    furnished: true,
    bedrooms: 2,
    surfaceArea: 115,
    maxGuests: 4,
    pricePerNight: 210,
    pricePerWeek: 1350,
    pricePerMonth: 4500,
    extraFees: 0,
    depositPercent: 30,
    minNights: 1,
    maxNights: 180,
    amenities: ['Chauffage au sol', 'Espace bureau', 'Fibre 1 Gbps', 'Cuisine îlot', 'Cour intérieure', 'Local vélos'],
    rentalConditions:
      'Adapté aux séjours d’affaires et expatriés. Attestation d’hébergement (Wohnungsgeberbestätigung) fournie pour les séjours de 30 nuits et plus.',
    cancellationPolicy: 'Annulation flexible jusqu’à 10 jours avant le début du séjour.',
    availabilityStatus: 'available',
    availableFrom: '2026-12-14',
    availableTo: '2027-12-31',
    photos: [IMAGE_ASSETS.loftBerlin, IMAGE_ASSETS.suiteInterior, IMAGE_ASSETS.aptKitchen],
    sourcePortal: 'ImmoScout24',
    broadcastAuthorized: true,
    verified: true,
    featured: true,
  },
  {
    id: 'de-munich-schwabing-04',
    title: 'Studio Design Schwabing Englischer Garten',
    description:
      'Studio lumineux à deux pas de l’Englischer Garten, finition chêne naturel et cuisine équipée complète. Idéal pour missions de conseil ou séjours académiques à Munich.',
    country: 'DE',
    city: 'Munich',
    neighborhood: 'Schwabing-West',
    addressAuthorized: false,
    address: '',
    propertyType: 'studio',
    furnished: true,
    bedrooms: 1,
    surfaceArea: 42,
    maxGuests: 2,
    pricePerNight: 135,
    pricePerWeek: 890,
    pricePerMonth: 2950,
    extraFees: 0,
    depositPercent: 50,
    minNights: 1,
    maxNights: 365,
    amenities: ['Proche métro U3/U6', 'Wi-Fi haut débit', 'Lave-vaisselle', 'Ascenseur', 'Linge fourni'],
    rentalConditions:
      'Non-fumeur. Durée du séjour choisie librement par le client (dès 1 nuit, dans la limite de la réglementation locale).',
    cancellationPolicy: 'Annulation gratuite jusqu’à 14 jours avant l’arrivée.',
    availabilityStatus: 'limited',
    availableFrom: '2027-01-05',
    availableTo: '2027-11-30',
    photos: [IMAGE_ASSETS.aptMunich, IMAGE_ASSETS.suiteInterior, IMAGE_ASSETS.aptKitchen],
    sourcePortal: 'Immowelt',
    broadcastAuthorized: true,
    verified: true,
    featured: false,
  },
  {
    id: 'it-milan-brera-05',
    title: 'Résidence Palazzo Brera Solferino',
    description:
      'Élégant appartement milanais doté de sols en terrazzo vénitien, triples fenêtres cintrées donnant sur une loggia fleurie et salon d’apparat. Annonce autorisée via Immobiliare.it.',
    country: 'IT',
    city: 'Milan',
    neighborhood: 'Brera · Via Solferino',
    addressAuthorized: true,
    address: 'Via Solferino 18, 20121 Milano',
    propertyType: 'apartment',
    furnished: true,
    bedrooms: 2,
    surfaceArea: 105,
    maxGuests: 4,
    pricePerNight: 260,
    pricePerWeek: 1680,
    pricePerMonth: 5800,
    extraFees: 0,
    depositPercent: 50,
    minNights: 1,
    maxNights: 120,
    amenities: ['Loggia privée', 'Concierge', 'Climatisation', 'Fibre optique', 'Machine espresso', 'Ascenseur'],
    rentalConditions:
      'Contrat transitoire italien ou séjour touristique enregistré. Taxe de séjour municipale milanaise précisée dans les modalités.',
    cancellationPolicy: 'Remboursement intégral de l’acompte jusqu’à 15 jours avant l’arrivée.',
    availabilityStatus: 'available',
    availableFrom: '2026-12-16',
    availableTo: '2027-08-31',
    photos: [IMAGE_ASSETS.apartmentMilan, IMAGE_ASSETS.suiteInterior, IMAGE_ASSETS.aptKitchen],
    sourcePortal: 'Immobiliare.it',
    broadcastAuthorized: true,
    verified: true,
    featured: true,
  },
  {
    id: 'it-rome-parioli-06',
    title: 'Maison de Ville avec Jardin Parioli',
    description:
      'Maison calme non meublée ou semi-meublée sur demande dans le quartier résidentiel de Parioli, proche de la Villa Borghese. Destinée aux séjours longue durée.',
    country: 'IT',
    city: 'Rome',
    neighborhood: 'Parioli · Villa Borghese',
    addressAuthorized: false,
    address: '',
    propertyType: 'house',
    furnished: false,
    bedrooms: 3,
    surfaceArea: 155,
    maxGuests: 6,
    pricePerNight: 185,
    pricePerWeek: 1200,
    pricePerMonth: 4100,
    extraFees: 0,
    depositPercent: 30,
    minNights: 1,
    maxNights: 365,
    amenities: ['Jardin privé', 'Garage', 'Chauffage autonome', 'Double vitrage', 'Alarme'],
    rentalConditions:
      'Disponible en formule non meublée pour la durée choisie par le client (dès 1 nuit, jusqu’à 365 nuits).',
    cancellationPolicy: 'Annulation sans frais jusqu’à 21 jours avant la prise des lieux.',
    availabilityStatus: 'available',
    availableFrom: '2027-01-10',
    availableTo: '2027-12-20',
    photos: [IMAGE_ASSETS.aptRome, IMAGE_ASSETS.apartmentMilan, IMAGE_ASSETS.suiteInterior],
    sourcePortal: 'Idealista',
    broadcastAuthorized: true,
    verified: true,
    featured: false,
  },
  {
    id: 'es-barcelona-eixample-07',
    title: 'Ático Terrasse Enric Granados',
    description:
      'Penthouse baigné de lumière au cœur de l’Eixample, plafonds en voûte catalane d’origine et terrasse paysagée plein sud. Annonce vérifiée en partenariat avec Fotocasa.',
    country: 'ES',
    city: 'Barcelone',
    neighborhood: 'Eixample Dreta',
    addressAuthorized: true,
    address: 'Carrer d’Enric Granados 62, 08008 Barcelona',
    propertyType: 'apartment',
    furnished: true,
    bedrooms: 2,
    surfaceArea: 98,
    maxGuests: 4,
    pricePerNight: 240,
    pricePerWeek: 1550,
    pricePerMonth: 5200,
    extraFees: 0,
    depositPercent: 50,
    minNights: 1,
    maxNights: 180,
    amenities: ['Terrasse 45 m²', 'Voûte catalane', 'Climatisation', 'Fibre optique', 'Ascenseur', 'Cuisine complète'],
    rentalConditions:
      'Respect de la quiétude de l’immeuble après 22h. Aucune fête autorisée. Vérification d’identité à l’entrée.',
    cancellationPolicy: 'Annulation gratuite jusqu’à 14 jours avant l’arrivée.',
    availabilityStatus: 'available',
    availableFrom: '2026-12-15',
    availableTo: '2027-10-31',
    photos: [IMAGE_ASSETS.penthouseBarcelona, IMAGE_ASSETS.suiteInterior, IMAGE_ASSETS.aptKitchen],
    sourcePortal: 'Fotocasa',
    broadcastAuthorized: true,
    verified: true,
    featured: true,
  },
  {
    id: 'es-madrid-salamanca-08',
    title: 'Appartement de Prestige Barrio de Salamanca',
    description:
      'Appartement d’angle rénové avec matériaux nobles rue Velázquez, trois chambres avec salles d’eau privatives et prestations hôtelières sur demande via Habitaclia.',
    country: 'ES',
    city: 'Madrid',
    neighborhood: 'Salamanca · Recoletos',
    addressAuthorized: false,
    address: '',
    propertyType: 'apartment',
    furnished: true,
    bedrooms: 3,
    surfaceArea: 135,
    maxGuests: 6,
    pricePerNight: 275,
    pricePerWeek: 1790,
    pricePerMonth: 6100,
    extraFees: 0,
    depositPercent: 40,
    minNights: 1,
    maxNights: 180,
    amenities: ['Portier 24h', 'Climatisation gainable', 'Fibre optique', '3 Salles de bain', 'Bureau fermé'],
    rentalConditions:
      'Location temporaire avec contrat conforme à la Ley de Arrendamientos Urbanos (LAU).',
    cancellationPolicy: 'Annulation gratuite jusqu’à 14 jours avant l’arrivée ; 50 % au-delà.',
    availabilityStatus: 'available',
    availableFrom: '2026-12-18',
    availableTo: '2027-11-15',
    photos: [IMAGE_ASSETS.aptMadrid, IMAGE_ASSETS.suiteInterior, IMAGE_ASSETS.aptKitchen],
    sourcePortal: 'Habitaclia',
    broadcastAuthorized: true,
    verified: true,
    featured: false,
  },
];

export interface TranslationDictionary {
  nav: {
    catalog: string;
    destinations: string;
    quickSearch: string;
    clientSpace: string;
    admin: string;
    legal: string;
    signIn: string;
    signOut: string;
  };
  hero: {
    hqLabel: string;
    slogan: string;
    headline: string;
    subheadline: string;
    ctaCatalog: string;
    ctaQuickRequest: string;
    trustVerified: string;
    trustCountries: string;
    trustCentralized: string;
  };
  search: {
    title: string;
    countryAll: string;
    cityPlaceholder: string;
    typeAll: string;
    furnishedAll: string;
    furnishedYes: string;
    furnishedNo: string;
    guestsLabel: string;
    maxPriceLabel: string;
    submit: string;
    reset: string;
    resultsCount: string;
  };
  countries: {
    FR: string;
    DE: string;
    IT: string;
    ES: string;
    ANY: string;
  };
  propertyTypes: {
    apartment: string;
    house: string;
    studio: string;
    villa: string;
  };
  availability: {
    available: string;
    limited: string;
    unavailable: string;
  };
  card: {
    perNight: string;
    perWeek: string;
    perMonth: string;
    bedrooms: string;
    guests: string;
    furnished: string;
    unfurnished: string;
    minStay: string;
    nights: string;
    deposit: string;
    viewProperty: string;
    verifiedSource: string;
  };
  detail: {
    backToCatalog: string;
    galleryTitle: string;
    conditionsUnderPhoto: string;
    rentalPrice: string;
    depositRequired: string;
    remainingBalance: string;
    maxGuests: string;
    minDuration: string;
    maxDuration: string;
    cancellation: string;
    extraFees: string;
    addressLabel: string;
    addressProtected: string;
    amenitiesTitle: string;
    conditionsTitle: string;
    calculatorTitle: string;
    calculatorSubtitle: string;
    fullName: string;
    email: string;
    phone: string;
    checkIn: string;
    checkOut: string;
    nightsCount: string;
    guestsCount: string;
    optionalMessage: string;
    nightlyRate: string;
    staySubtotal: string;
    totalStay: string;
    depositToOwner: string;
    balanceRemaining: string;
    ctaWriteAdmin: string;
    estimationReadyNotice: string;
    simulationDisclaimer: string;
    dateError: string;
    minStayError: string;
    maxStayError: string;
    maxGuestsError: string;
    submittedTitle: string;
    submittedDesc: string;
    goToClientSpace: string;
    noOwnerChatNotice: string;
  };
  quickInquiry: {
    title: string;
    subtitle: string;
    noAccountNote: string;
    budgetLabel: string;
    notesPlaceholder: string;
    submit: string;
    successMessage: string;
  };
  clientSpace: {
    title: string;
    subtitle: string;
    signInPrompt: string;
    signInButton: string;
    profileTab: string;
    requestsTab: string;
    inquiriesTab: string;
    saveProfile: string;
    profileSaved: string;
    noRequests: string;
    conversationTitle: string;
    sendMessagePlaceholder: string;
    sendMessage: string;
    declareDepositBtn: string;
    paymentTermsLabel: string;
    workflowTitle: string;
  };
  admin: {
    title: string;
    subtitle: string;
    accessDenied: string;
    tabs: {
      stats: string;
      properties: string;
      inbox: string;
      imports: string;
      clients: string;
      compliance: string;
    };
    seedButton: string;
    addProperty: string;
    exportBackup: string;
  };
  legal: {
    title: string;
    cguTitle: string;
    privacyTitle: string;
    bookingTermsTitle: string;
    regulatoryTitle: string;
  };
  footer: {
    hq: string;
    contact: string;
    rights: string;
  };
  statusLabels: Record<string, string>;
}

const FR_DICT: TranslationDictionary = {
  nav: {
    catalog: 'Catalogue',
    destinations: 'Pays',
    quickSearch: 'Recherche sur mesure',
    clientSpace: 'Espace Client',
    admin: 'Administration',
    legal: 'Conformité & CGU',
    signIn: 'Connexion Client',
    signOut: 'Déconnexion',
  },
  hero: {
    hqLabel: 'Siège social en France · Agence internationale 100 % en ligne',
    slogan: 'La location immobilière sans frontières.',
    headline: 'Trouvez et estimez votre logement vérifié à travers quatre capitales européennes.',
    subheadline:
      'RENTORIA centralise des appartements, maisons, studios et villas contrôlés en France, Allemagne, Italie et Espagne — avec simulation tarifaire transparente et accompagnement direct par nos administrateurs.',
    ctaCatalog: 'Explorer le catalogue',
    ctaQuickRequest: 'Demande de recherche',
    trustVerified: 'Annonces & droits de diffusion vérifiés',
    trustCountries: '4 pays · France, Allemagne, Italie, Espagne',
    trustCentralized: 'Interlocuteur unique RENTORIA sans frais cachés',
  },
  search: {
    title: 'Moteur de recherche international',
    countryAll: 'Tous les pays',
    cityPlaceholder: 'Ville ou quartier (Paris, Berlin, Milan...)',
    typeAll: 'Tous les types',
    furnishedAll: 'Meublé ou non meublé',
    furnishedYes: 'Meublé uniquement',
    furnishedNo: 'Non meublé uniquement',
    guestsLabel: 'Voyageurs min.',
    maxPriceLabel: 'Budget max / nuit (€)',
    submit: 'Rechercher',
    reset: 'Réinitialiser',
    resultsCount: 'logements vérifiés disponibles',
  },
  countries: {
    FR: 'France',
    DE: 'Allemagne',
    IT: 'Italie',
    ES: 'Espagne',
    ANY: 'Tous les pays',
  },
  propertyTypes: {
    apartment: 'Appartement',
    house: 'Maison',
    studio: 'Studio',
    villa: 'Villa',
  },
  availability: {
    available: 'Disponible',
    limited: 'Disponibilité limitée',
    unavailable: 'Indisponible',
  },
  card: {
    perNight: '/ nuit',
    perWeek: '/ semaine',
    perMonth: '/ mois',
    bedrooms: 'chambres',
    guests: 'pers. max',
    furnished: 'Meublé',
    unfurnished: 'Non meublé',
    minStay: 'Durée au choix (dès 1 nuit)',
    nights: 'nuits',
    deposit: 'Acompte',
    viewProperty: 'Consulter & simuler',
    verifiedSource: 'Source autorisée',
  },
  detail: {
    backToCatalog: 'Retour au catalogue',
    galleryTitle: 'Galerie & conditions visibles sous chaque photographie',
    conditionsUnderPhoto: 'Conditions de location applicables à cette annonce',
    rentalPrice: 'Prix de location',
    depositRequired: 'Acompte demandé',
    remainingBalance: 'Solde restant',
    maxGuests: 'Capacité maximale',
    minDuration: 'Durée du séjour',
    maxDuration: 'Durée maximale',
    cancellation: 'Annulation',
    extraFees: 'Frais supplémentaires',
    addressLabel: 'Adresse',
    addressProtected: 'Adresse exacte communiquée par RENTORIA après validation de la disponibilité',
    amenitiesTitle: 'Équipements du logement',
    conditionsTitle: 'Conditions détaillées & annulation',
    calculatorTitle: 'Simulateur de séjour & demande de réservation',
    calculatorSubtitle: 'Calcul automatique en temps réel selon les paramètres du logement.',
    fullName: 'Nom et prénom',
    email: 'Adresse e-mail',
    phone: 'Numéro de téléphone',
    checkIn: "Date d'arrivée",
    checkOut: 'Date de départ',
    nightsCount: 'Nombre de nuits',
    guestsCount: 'Nombre de personnes',
    optionalMessage: 'Message complémentaire facultatif',
    nightlyRate: 'Prix de la nuitée',
    staySubtotal: 'Sous-total séjour',
    totalStay: 'Total estimé',
    depositToOwner: 'Montant de l’acompte',
    balanceRemaining: 'Solde restant dû',
    ctaWriteAdmin: 'ÉCRIRE AUX ADMINISTRATEURS POUR RÉSERVER',
    estimationReadyNotice:
      'Votre estimation est prête. Écrivez à notre équipe pour vérifier la disponibilité et finaliser votre réservation.',
    simulationDisclaimer:
      'Cette simulation ne bloque pas le logement et ne constitue pas une réservation confirmée. RENTORIA vérifie la disponibilité auprès du propriétaire puis vous transmet les modalités de paiement.',
    dateError: 'La date de départ doit être postérieure à la date d’arrivée.',
    minStayError: 'Veuillez sélectionner une durée d’au moins 1 nuit.',
    maxStayError: 'La durée choisie dépasse la durée maximale autorisée.',
    maxGuestsError: 'Le nombre de personnes dépasse la capacité d’accueil maximale.',
    submittedTitle: 'Demande transmise aux administrateurs RENTORIA',
    submittedDesc:
      'Notre équipe vérifie actuellement la disponibilité avec le propriétaire et vous répondra dans la messagerie centralisée.',
    goToClientSpace: 'Suivre ma demande dans l’Espace Client',
    noOwnerChatNotice:
      'Messagerie centralisée RENTORIA : toutes les communications passent exclusivement par nos administrateurs.',
  },
  quickInquiry: {
    title: 'Accès rapide à la demande de recherche',
    subtitle:
      'Besoin d’un logement sur mesure en France, Allemagne, Italie ou Espagne ? Écrivez directement à l’équipe RENTORIA, avec ou sans compte client.',
    noAccountNote: 'Possible sans création de compte',
    budgetLabel: 'Budget maximum estimé (€ / nuit)',
    notesPlaceholder: 'Précisez vos dates souhaitées, ville, nombre de chambres ou exigences particulières...',
    submit: 'Envoyer la demande à RENTORIA',
    successMessage: 'Votre demande de recherche a bien été transmise aux administrateurs RENTORIA.',
  },
  clientSpace: {
    title: 'Espace Client RENTORIA',
    subtitle: 'Gérez vos coordonnées, suivez vos demandes et échangez directement avec nos administrateurs.',
    signInPrompt:
      'Connectez-vous avec votre compte Google pour accéder à l’historique de vos réservations, paiements et messages RENTORIA.',
    signInButton: 'Se connecter avec Google',
    profileTab: 'Mes coordonnées',
    requestsTab: 'Demandes & Réservations',
    inquiriesTab: 'Recherches personnalisées',
    saveProfile: 'Enregistrer mes coordonnées',
    profileSaved: 'Coordonnées enregistrées.',
    noRequests: 'Aucune demande de réservation enregistrée pour le moment.',
    conversationTitle: 'Messagerie centralisée avec l’équipe RENTORIA',
    sendMessagePlaceholder: 'Écrire un message aux administrateurs RENTORIA...',
    sendMessage: 'Envoyer',
    declareDepositBtn: 'Déclarer le versement de l’acompte au propriétaire',
    paymentTermsLabel: 'Modalités de paiement transmises par RENTORIA',
    workflowTitle: 'Suivi administratif du séjour (sans détention des fonds par RENTORIA)',
  },
  admin: {
    title: 'Tableau de bord Administrateur RENTORIA',
    subtitle: 'Gestion centralisée des annonces, importations autorisées, clients, messagerie et suivi des paiements.',
    accessDenied: 'Accès réservé exclusivement aux administrateurs habilités RENTORIA.',
    tabs: {
      stats: 'Statistiques',
      properties: 'Logements',
      inbox: 'Messagerie & Réservations',
      imports: 'Importations autorisées',
      clients: 'Comptes Clients',
      compliance: 'Sécurité & Sauvegardes',
    },
    seedButton: 'Initialiser le catalogue vérifié (8 biens)',
    addProperty: 'Ajouter un logement',
    exportBackup: 'Télécharger une sauvegarde JSON',
  },
  legal: {
    title: 'Sécurité, Conformité & Informations Légales',
    cguTitle: 'Conditions Générales d’Utilisation (CGU)',
    privacyTitle: 'Politique de Confidentialité & Protection des Données (RGPD)',
    bookingTermsTitle: 'Conditions de Réservation, Acomptes & Annulation',
    regulatoryTitle: 'Obligations Réglementaires Européennes & Lutte Anti-Fraude',
  },
  footer: {
    hq: 'RENTORIA SAS · Siège social : 42 Avenue Montaigne, 75008 Paris, France',
    contact: 'conciergerie@rentoria-europe.eu · +33 1 86 95 42 10',
    rights: '© 2026 RENTORIA. La location immobilière sans frontières.',
  },
  statusLabels: {
    pending_verification: '1. Demande reçue · En attente de vérification',
    checking_owner: '2. Vérification en cours auprès du propriétaire',
    payment_terms_sent: '3. Modalités de paiement transmises au client',
    deposit_sent_by_client: '4. Acompte déclaré versé au propriétaire',
    owner_confirmed_receipt: '5. Réception confirmée par le propriétaire',
    confirmed: '6. Réservation confirmée par RENTORIA',
    balance_settled: '7. Solde réglé · Dossier clôturé',
    cancelled: 'Annulée',
    unavailable: 'Indisponible sur ces dates',
  },
};

const EN_DICT: TranslationDictionary = {
  ...FR_DICT,
  nav: {
    catalog: 'Catalog',
    destinations: 'Countries',
    quickSearch: 'Custom Search',
    clientSpace: 'Client Portal',
    admin: 'Admin',
    legal: 'Compliance & Terms',
    signIn: 'Client Sign In',
    signOut: 'Sign Out',
  },
  hero: {
    hqLabel: 'Headquartered in France · 100% Online International Agency',
    slogan: 'Borderless real estate rentals.',
    headline: 'Discover and estimate verified residences across four European countries.',
    subheadline:
      'RENTORIA curates verified apartments, houses, studios, and villas in France, Germany, Italy, and Spain — with instant cost simulation and dedicated administrator coordination.',
    ctaCatalog: 'Browse Catalog',
    ctaQuickRequest: 'Search Request',
    trustVerified: 'Verified listings & authorized portal rights',
    trustCountries: '4 countries · France, Germany, Italy, Spain',
    trustCentralized: 'Single RENTORIA team · No direct owner clutter',
  },
  search: {
    title: 'International Property Search',
    countryAll: 'All countries',
    cityPlaceholder: 'City or district (Paris, Berlin, Milan...)',
    typeAll: 'All types',
    furnishedAll: 'Furnished & unfurnished',
    furnishedYes: 'Furnished only',
    furnishedNo: 'Unfurnished only',
    guestsLabel: 'Min. guests',
    maxPriceLabel: 'Max price / night (€)',
    submit: 'Search',
    reset: 'Reset',
    resultsCount: 'verified properties available',
  },
  countries: { FR: 'France', DE: 'Germany', IT: 'Italy', ES: 'Spain', ANY: 'All countries' },
  propertyTypes: { apartment: 'Apartment', house: 'House', studio: 'Studio', villa: 'Villa' },
  availability: { available: 'Available', limited: 'Limited availability', unavailable: 'Unavailable' },
  card: {
    perNight: '/ night',
    perWeek: '/ week',
    perMonth: '/ month',
    bedrooms: 'bedrooms',
    guests: 'max guests',
    furnished: 'Furnished',
    unfurnished: 'Unfurnished',
    minStay: 'Flexible stay (from 1 night)',
    nights: 'nights',
    deposit: 'Deposit',
    viewProperty: 'View & Calculate',
    verifiedSource: 'Authorized source',
  },
  detail: {
    ...FR_DICT.detail,
    backToCatalog: 'Back to catalog',
    galleryTitle: 'Photo Gallery & Visible Rental Conditions',
    conditionsUnderPhoto: 'Applicable rental conditions',
    rentalPrice: 'Rental price',
    depositRequired: 'Required deposit',
    remainingBalance: 'Remaining balance',
    maxGuests: 'Max occupancy',
    minDuration: 'Stay duration',
    maxDuration: 'Maximum stay',
    cancellation: 'Cancellation',
    extraFees: 'Additional fees',
    addressLabel: 'Address',
    addressProtected: 'Exact street address shared by RENTORIA upon availability verification',
    amenitiesTitle: 'Property Amenities',
    conditionsTitle: 'Rental Terms & Cancellation Policy',
    calculatorTitle: 'Stay Calculator & Reservation Inquiry',
    calculatorSubtitle: 'Automatic real-time breakdown based on property rules.',
    fullName: 'Full name',
    email: 'Email address',
    phone: 'Phone number',
    checkIn: 'Check-in date',
    checkOut: 'Check-out date',
    nightsCount: 'Number of nights',
    guestsCount: 'Number of guests',
    optionalMessage: 'Optional message',
    nightlyRate: 'Nightly rate',
    staySubtotal: 'Stay subtotal',
    totalStay: 'Estimated total',
    depositToOwner: 'Deposit amount',
    balanceRemaining: 'Remaining balance',
    ctaWriteAdmin: 'WRITE TO ADMINISTRATORS TO BOOK',
    estimationReadyNotice:
      'Your estimation is ready. Write to our team to verify availability and finalize your reservation.',
    simulationDisclaimer:
      'Running a simulation does not block the property or constitute a confirmed booking. RENTORIA verifies availability with the owner and sends payment instructions.',
    dateError: 'Check-out date must be after check-in date.',
    minStayError: 'Please choose a duration of at least 1 night.',
    maxStayError: 'Selected stay exceeds the maximum duration.',
    maxGuestsError: 'Guest count exceeds maximum occupancy.',
    submittedTitle: 'Inquiry sent to RENTORIA administrators',
    submittedDesc: 'Our team is verifying availability with the owner and will reply via centralized messaging.',
    goToClientSpace: 'Track my request in Client Portal',
    noOwnerChatNotice: 'Centralized RENTORIA desk: all messages go exclusively to our administrators.',
  },
  quickInquiry: {
    title: 'Quick Search Request',
    subtitle:
      'Looking for a tailored rental in France, Germany, Italy, or Spain? Write directly to the RENTORIA team with or without an account.',
    noAccountNote: 'Available without creating an account',
    budgetLabel: 'Max estimated budget (€ / night)',
    notesPlaceholder: 'Specify target dates, city, bedrooms, or special requirements...',
    submit: 'Send Request to RENTORIA',
    successMessage: 'Your search request has been sent to RENTORIA administrators.',
  },
  clientSpace: {
    title: 'RENTORIA Client Portal',
    subtitle: 'Manage your contact details, track requests, and message our administrators.',
    signInPrompt: 'Sign in with Google to view your booking history, payment status, and RENTORIA messages.',
    signInButton: 'Sign in with Google',
    profileTab: 'My Profile',
    requestsTab: 'Requests & Bookings',
    inquiriesTab: 'Search Inquiries',
    saveProfile: 'Save Contact Details',
    profileSaved: 'Profile saved.',
    noRequests: 'No booking requests submitted yet.',
    conversationTitle: 'Centralized Messaging with RENTORIA',
    sendMessagePlaceholder: 'Write a message to RENTORIA administrators...',
    sendMessage: 'Send',
    declareDepositBtn: 'Confirm deposit sent to property owner',
    paymentTermsLabel: 'Payment instructions from RENTORIA',
    workflowTitle: 'Administrative Payment Tracking (RENTORIA does not hold funds)',
  },
  admin: {
    title: 'RENTORIA Administrator Console',
    subtitle: 'Centralized management of listings, authorized portal feeds, clients, messaging, and payment tracking.',
    accessDenied: 'Access restricted exclusively to authorized RENTORIA administrators.',
    tabs: {
      stats: 'Analytics',
      properties: 'Properties',
      inbox: 'Inbox & Bookings',
      imports: 'Authorized Imports',
      clients: 'Clients',
      compliance: 'Security & Backups',
    },
    seedButton: 'Initialize Verified Catalog (8 listings)',
    addProperty: 'Add Property',
    exportBackup: 'Download JSON Backup',
  },
  legal: {
    title: 'Security, Compliance & Legal Information',
    cguTitle: 'Terms of Use',
    privacyTitle: 'Privacy Policy & GDPR Data Protection',
    bookingTermsTitle: 'Reservation, Deposit & Cancellation Terms',
    regulatoryTitle: 'European Regulatory Compliance & Fraud Prevention',
  },
  footer: {
    hq: 'RENTORIA SAS · Headquarters: 42 Avenue Montaigne, 75008 Paris, France',
    contact: 'conciergerie@rentoria-europe.eu · +33 1 86 95 42 10',
    rights: '© 2026 RENTORIA. Borderless real estate rentals.',
  },
  statusLabels: {
    pending_verification: '1. Request received · Pending verification',
    checking_owner: '2. Checking availability with owner',
    payment_terms_sent: '3. Payment instructions sent to client',
    deposit_sent_by_client: '4. Deposit declared sent to owner',
    owner_confirmed_receipt: '5. Owner confirmed deposit receipt',
    confirmed: '6. Booking confirmed by RENTORIA',
    balance_settled: '7. Balance settled · Completed',
    cancelled: 'Cancelled',
    unavailable: 'Unavailable for selected dates',
  },
};

const DE_DICT: TranslationDictionary = {
  ...EN_DICT,
  nav: {
    catalog: 'Katalog',
    destinations: 'Länder',
    quickSearch: 'Suchanfrage',
    clientSpace: 'Kundenbereich',
    admin: 'Verwaltung',
    legal: 'Rechtliches',
    signIn: 'Kunden-Login',
    signOut: 'Abmelden',
  },
  hero: {
    hqLabel: 'Hauptsitz in Frankreich · 100 % digitale internationale Agentur',
    slogan: 'Immobilienvermietung ohne Grenzen.',
    headline: 'Finden und kalkulieren Sie geprüfte Unterkünfte in vier europäischen Ländern.',
    subheadline:
      'RENTORIA vermittelt geprüfte Apartments, Häuser, Studios und Villen in Frankreich, Deutschland, Italien und Spanien — mit transparenter Preisberechnung und zentraler Betreuung.',
    ctaCatalog: 'Katalog entdecken',
    ctaQuickRequest: 'Suchanfrage senden',
    trustVerified: 'Geprüfte Inserate & autorisierte Portale',
    trustCountries: '4 Länder · Frankreich, Deutschland, Italien, Spanien',
    trustCentralized: 'Zentrale Betreuung durch RENTORIA',
  },
  countries: { FR: 'Frankreich', DE: 'Deutschland', IT: 'Italien', ES: 'Spanien', ANY: 'Alle Länder' },
  propertyTypes: { apartment: 'Wohnung', house: 'Haus', studio: 'Studio', villa: 'Villa' },
  detail: {
    ...EN_DICT.detail,
    backToCatalog: 'Zurück zum Katalog',
    galleryTitle: 'Fotogalerie & Mietbedingungen unter jedem Bild',
    conditionsUnderPhoto: 'Gültige Mietbedingungen',
    rentalPrice: 'Mietpreis',
    depositRequired: 'Erforderliche Anzahlung',
    remainingBalance: 'Restbetrag',
    maxGuests: 'Max. Personen',
    minDuration: 'Aufenthaltsdauer',
    cancellation: 'Stornierung',
    extraFees: 'Zusatzkosten',
    ctaWriteAdmin: 'ADMINISTRATOREN FÜR BUCHUNG SCHREIBEN',
    estimationReadyNotice:
      'Ihre Berechnung ist fertig. Schreiben Sie unserem Team, um die Verfügbarkeit zu prüfen und Ihre Buchung abzuschließen.',
  },
};

const IT_DICT: TranslationDictionary = {
  ...EN_DICT,
  nav: {
    catalog: 'Catalogo',
    destinations: 'Paesi',
    quickSearch: 'Ricerca su misura',
    clientSpace: 'Area Clienti',
    admin: 'Amministrazione',
    legal: 'Conformità',
    signIn: 'Accedi',
    signOut: 'Esci',
  },
  hero: {
    hqLabel: 'Sede legale in Francia · Agenzia internazionale 100% online',
    slogan: 'La locazione immobiliare senza confini.',
    headline: 'Trova e calcola il tuo soggiorno verificato in quattro paesi europei.',
    subheadline:
      'RENTORIA seleziona appartamenti, case, monolocali e ville verificati in Francia, Germania, Italia e Spagna — con simulazione trasparente e gestione diretta dai nostri amministratori.',
    ctaCatalog: 'Esplora il catalogo',
    ctaQuickRequest: 'Richiesta rapida',
    trustVerified: 'Annunci e diritti di diffusione verificati',
    trustCountries: '4 paesi · Francia, Germania, Italia, Spagna',
    trustCentralized: 'Assistenza centralizzata RENTORIA',
  },
  countries: { FR: 'Francia', DE: 'Germania', IT: 'Italia', ES: 'Spagna', ANY: 'Tutti i paesi' },
  propertyTypes: { apartment: 'Appartamento', house: 'Casa', studio: 'Monolocale', villa: 'Villa' },
  detail: {
    ...EN_DICT.detail,
    backToCatalog: 'Torna al catalogo',
    galleryTitle: 'Galleria fotografica e condizioni visibili sotto ogni foto',
    conditionsUnderPhoto: 'Condizioni di locazione applicabili',
    rentalPrice: 'Prezzo di locazione',
    depositRequired: 'Acconto richiesto',
    remainingBalance: 'Saldo residuo',
    maxGuests: 'Ospiti massimi',
    minDuration: 'Durata soggiorno',
    cancellation: 'Cancellazione',
    extraFees: 'Spese aggiuntive',
    ctaWriteAdmin: 'SCRIVI AGLI AMMINISTRATORI PER PRENOTARE',
    estimationReadyNotice:
      'La tua stima è pronta. Scrivi al nostro team per verificare la disponibilità e finalizzare la prenotazione.',
  },
};

const ES_DICT: TranslationDictionary = {
  ...EN_DICT,
  nav: {
    catalog: 'Catálogo',
    destinations: 'Países',
    quickSearch: 'Búsqueda a medida',
    clientSpace: 'Área Cliente',
    admin: 'Administración',
    legal: 'Cumplimiento',
    signIn: 'Acceso Cliente',
    signOut: 'Cerrar sesión',
  },
  hero: {
    hqLabel: 'Sede central en Francia · Agencia internacional 100 % en línea',
    slogan: 'El alquiler inmobiliario sin fronteras.',
    headline: 'Encuentra y calcula tu alojamiento verificado en cuatro países europeos.',
    subheadline:
      'RENTORIA gestiona apartamentos, casas, estudios y villas verificados en Francia, Alemania, Italia y España — con simulación de estancia transparente y atención directa por nuestros administradores.',
    ctaCatalog: 'Explorar catálogo',
    ctaQuickRequest: 'Solicitud rápida',
    trustVerified: 'Anuncios y derechos de difusión verificados',
    trustCountries: '4 países · Francia, Alemania, Italia, España',
    trustCentralized: 'Equipo centralizado RENTORIA',
  },
  countries: { FR: 'Francia', DE: 'Alemania', IT: 'Italia', ES: 'España', ANY: 'Todos los países' },
  propertyTypes: { apartment: 'Apartamento', house: 'Casa', studio: 'Estudio', villa: 'Villa' },
  detail: {
    ...EN_DICT.detail,
    backToCatalog: 'Volver al catálogo',
    galleryTitle: 'Galería de fotos y condiciones visibles bajo cada imagen',
    conditionsUnderPhoto: 'Condiciones de alquiler aplicables',
    rentalPrice: 'Precio del alquiler',
    depositRequired: 'Depósito solicitado',
    remainingBalance: 'Saldo restante',
    maxGuests: 'Capacidad máxima',
    minDuration: 'Duración de estancia',
    cancellation: 'Cancelación',
    extraFees: 'Gastos adicionales',
    ctaWriteAdmin: 'ESCRIBIR A LOS ADMINISTRADORES PARA RESERVAR',
    estimationReadyNotice:
      'Su estimación está lista. Escriba a nuestro equipo para verificar la disponibilidad y finalizar su reserva.',
  },
};

export const TRANSLATIONS: Record<LanguageCode, TranslationDictionary> = {
  fr: FR_DICT,
  en: EN_DICT,
  de: DE_DICT,
  it: IT_DICT,
  es: ES_DICT,
};

export const LANGUAGE_NAMES: Record<LanguageCode, string> = {
  fr: 'FR · Français',
  en: 'EN · English',
  de: 'DE · Deutsch',
  it: 'IT · Italiano',
  es: 'ES · Español',
};
