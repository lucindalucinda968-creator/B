import { CountryCode, Property } from '../types/rentoria';
import { IMAGE_ASSETS } from '../i18n/translations';

interface CitySpec {
  city: string;
  neighborhoods: string[];
  basePrice: number;
  portals: string[];
  photosPool: string[];
}

const COUNTRY_SPECS: Record<CountryCode, CitySpec[]> = {
  FR: [
    {
      city: 'Paris',
      neighborhoods: ['Le Marais (3e)', 'Saint-Germain (6e)', 'Monceau (8e)', 'Passy (16e)', 'Batignolles (17e)', 'Montmartre (18e)', 'Canal Saint-Martin (10e)', 'Opéra (9e)'],
      basePrice: 225,
      portals: ['SeLoger', 'Leboncoin', "Bien'ici"],
      photosPool: [IMAGE_ASSETS.heroParis, IMAGE_ASSETS.suiteInterior, IMAGE_ASSETS.aptKitchen, IMAGE_ASSETS.aptBordeaux],
    },
    {
      city: 'Lyon',
      neighborhoods: ['Presqu’île · Bellecour', 'Tête d’Or · Brotteaux', 'Croix-Rousse', 'Confluence', 'Vieux Lyon', 'Ainay'],
      basePrice: 145,
      portals: ['SeLoger', 'Leboncoin', "Bien'ici"],
      photosPool: [IMAGE_ASSETS.aptLyon, IMAGE_ASSETS.aptKitchen, IMAGE_ASSETS.suiteInterior, IMAGE_ASSETS.aptBordeaux],
    },
    {
      city: 'Nice',
      neighborhoods: ['Promenade des Anglais', 'Carré d’Or', 'Cimiez', 'Port Lympia', 'Mont Boron'],
      basePrice: 175,
      portals: ['SeLoger', "Bien'ici", 'Leboncoin'],
      photosPool: [IMAGE_ASSETS.aptNice, IMAGE_ASSETS.aptMarseille, IMAGE_ASSETS.villaProvence, IMAGE_ASSETS.suiteInterior],
    },
    {
      city: 'Bordeaux',
      neighborhoods: ['Chartrons', 'Triangle d’Or', 'Saint-Pierre', 'Caudéran', 'Jardin Public'],
      basePrice: 140,
      portals: ['Leboncoin', 'SeLoger', "Bien'ici"],
      photosPool: [IMAGE_ASSETS.aptBordeaux, IMAGE_ASSETS.aptLyon, IMAGE_ASSETS.suiteInterior, IMAGE_ASSETS.aptKitchen],
    },
    {
      city: 'Marseille',
      neighborhoods: ['Périer · Prado', 'Corniche Kennedy', 'Vauban', 'Endoume', 'Vieux-Port'],
      basePrice: 135,
      portals: ['Leboncoin', 'SeLoger', "Bien'ici"],
      photosPool: [IMAGE_ASSETS.aptMarseille, IMAGE_ASSETS.aptNice, IMAGE_ASSETS.villaProvence, IMAGE_ASSETS.aptKitchen],
    },
    {
      city: 'Strasbourg',
      neighborhoods: ['Orangerie', 'Petite France', 'Contades', 'Neustadt'],
      basePrice: 125,
      portals: ['SeLoger', 'Leboncoin'],
      photosPool: [IMAGE_ASSETS.aptLyon, IMAGE_ASSETS.aptBordeaux, IMAGE_ASSETS.aptKitchen, IMAGE_ASSETS.suiteInterior],
    },
    {
      city: 'Annecy',
      neighborhoods: ['Vieille Ville', 'Albigny · Lac', 'Novel', 'Bonlieu'],
      basePrice: 165,
      portals: ["Bien'ici", 'SeLoger'],
      photosPool: [IMAGE_ASSETS.aptNice, IMAGE_ASSETS.aptLyon, IMAGE_ASSETS.aptMarseille, IMAGE_ASSETS.suiteInterior],
    },
    {
      city: 'Toulouse',
      neighborhoods: ['Capitole', 'Carmes', 'Saint-Étienne', 'Côte Pavée'],
      basePrice: 120,
      portals: ['Leboncoin', "Bien'ici"],
      photosPool: [IMAGE_ASSETS.aptBordeaux, IMAGE_ASSETS.aptMarseille, IMAGE_ASSETS.aptKitchen, IMAGE_ASSETS.suiteInterior],
    },
  ],
  DE: [
    {
      city: 'Berlin',
      neighborhoods: ['Mitte', 'Prenzlauer Berg', 'Charlottenburg', 'Kreuzberg', 'Schöneberg', 'Friedrichshain', 'Zehlendorf'],
      basePrice: 175,
      portals: ['ImmoScout24', 'Immowelt', 'Kleinanzeigen'],
      photosPool: [IMAGE_ASSETS.loftBerlin, IMAGE_ASSETS.suiteInterior, IMAGE_ASSETS.aptKitchen, IMAGE_ASSETS.aptHamburg],
    },
    {
      city: 'Munich',
      neighborhoods: ['Schwabing', 'Bogenhausen', 'Maxvorstadt', 'Glockenbachviertel', 'Nymphenburg', 'Haidhausen'],
      basePrice: 195,
      portals: ['ImmoScout24', 'Immowelt', 'Kleinanzeigen'],
      photosPool: [IMAGE_ASSETS.aptMunich, IMAGE_ASSETS.suiteInterior, IMAGE_ASSETS.aptKitchen, IMAGE_ASSETS.loftBerlin],
    },
    {
      city: 'Hambourg',
      neighborhoods: ['Eppendorf', 'Winterhude', 'Eimsbüttel', 'HafenCity', 'Blankenese', 'Rotherbaum'],
      basePrice: 165,
      portals: ['ImmoScout24', 'Immowelt'],
      photosPool: [IMAGE_ASSETS.aptHamburg, IMAGE_ASSETS.loftBerlin, IMAGE_ASSETS.aptKitchen, IMAGE_ASSETS.suiteInterior],
    },
    {
      city: 'Francfort',
      neighborhoods: ['Westend', 'Nordend', 'Sachsenhausen', 'Europaviertel', 'Bornheim'],
      basePrice: 160,
      portals: ['ImmoScout24', 'Kleinanzeigen', 'Immowelt'],
      photosPool: [IMAGE_ASSETS.aptMunich, IMAGE_ASSETS.aptHamburg, IMAGE_ASSETS.loftBerlin, IMAGE_ASSETS.aptKitchen],
    },
    {
      city: 'Cologne',
      neighborhoods: ['Belgisches Viertel', 'Lindenthal', 'Südstadt', 'Agnesviertel'],
      basePrice: 140,
      portals: ['Immowelt', 'ImmoScout24', 'Kleinanzeigen'],
      photosPool: [IMAGE_ASSETS.loftBerlin, IMAGE_ASSETS.aptHamburg, IMAGE_ASSETS.aptMunich, IMAGE_ASSETS.suiteInterior],
    },
    {
      city: 'Düsseldorf',
      neighborhoods: ['Oberkassel', 'Pempelfort', 'Carlstadt', 'Zoo'],
      basePrice: 150,
      portals: ['ImmoScout24', 'Immowelt'],
      photosPool: [IMAGE_ASSETS.aptHamburg, IMAGE_ASSETS.aptMunich, IMAGE_ASSETS.suiteInterior, IMAGE_ASSETS.aptKitchen],
    },
    {
      city: 'Stuttgart',
      neighborhoods: ['Stuttgart-West', 'Killesberg', 'Degerloch', 'Süd'],
      basePrice: 145,
      portals: ['Immowelt', 'Kleinanzeigen'],
      photosPool: [IMAGE_ASSETS.aptMunich, IMAGE_ASSETS.suiteInterior, IMAGE_ASSETS.aptHamburg, IMAGE_ASSETS.aptKitchen],
    },
  ],
  IT: [
    {
      city: 'Milan',
      neighborhoods: ['Brera', 'Porta Nuova', 'Navigli', 'Porta Venezia', 'CityLife', 'Magenta', 'Isola'],
      basePrice: 210,
      portals: ['Immobiliare.it', 'Idealista'],
      photosPool: [IMAGE_ASSETS.apartmentMilan, IMAGE_ASSETS.suiteInterior, IMAGE_ASSETS.aptKitchen, IMAGE_ASSETS.aptFlorence],
    },
    {
      city: 'Rome',
      neighborhoods: ['Prati', 'Parioli', 'Trastevere', 'Centro Storico', 'Flaminio', 'Monti', 'Trieste'],
      basePrice: 185,
      portals: ['Immobiliare.it', 'Idealista'],
      photosPool: [IMAGE_ASSETS.aptRome, IMAGE_ASSETS.aptFlorence, IMAGE_ASSETS.aptKitchen, IMAGE_ASSETS.suiteInterior],
    },
    {
      city: 'Florence',
      neighborhoods: ['Oltrarno', 'Santa Croce', 'San Marco', 'Campo di Marte', 'Lungarno'],
      basePrice: 180,
      portals: ['Immobiliare.it', 'Idealista'],
      photosPool: [IMAGE_ASSETS.aptFlorence, IMAGE_ASSETS.aptRome, IMAGE_ASSETS.suiteInterior, IMAGE_ASSETS.aptKitchen],
    },
    {
      city: 'Turin',
      neighborhoods: ['Crocetta', 'Centro · Piazza Castello', 'San Salvario', 'Gran Madre'],
      basePrice: 135,
      portals: ['Immobiliare.it', 'Idealista'],
      photosPool: [IMAGE_ASSETS.apartmentMilan, IMAGE_ASSETS.aptVenice, IMAGE_ASSETS.aptFlorence, IMAGE_ASSETS.aptKitchen],
    },
    {
      city: 'Bologne',
      neighborhoods: ['Santo Stefano', 'Saragozza', 'Murri', 'Centro Storico'],
      basePrice: 145,
      portals: ['Idealista', 'Immobiliare.it'],
      photosPool: [IMAGE_ASSETS.aptFlorence, IMAGE_ASSETS.aptVenice, IMAGE_ASSETS.aptRome, IMAGE_ASSETS.suiteInterior],
    },
    {
      city: 'Venise',
      neighborhoods: ['Dorsoduro', 'San Marco', 'Cannaregio', 'San Polo'],
      basePrice: 220,
      portals: ['Immobiliare.it', 'Idealista'],
      photosPool: [IMAGE_ASSETS.aptVenice, IMAGE_ASSETS.apartmentMilan, IMAGE_ASSETS.aptFlorence, IMAGE_ASSETS.suiteInterior],
    },
    {
      city: 'Naples',
      neighborhoods: ['Chiaia', 'Posillipo', 'Vomero', 'San Ferdinando'],
      basePrice: 140,
      portals: ['Idealista', 'Immobiliare.it'],
      photosPool: [IMAGE_ASSETS.aptMarseille, IMAGE_ASSETS.aptRome, IMAGE_ASSETS.aptFlorence, IMAGE_ASSETS.aptKitchen],
    },
  ],
  ES: [
    {
      city: 'Barcelone',
      neighborhoods: ['Eixample Dreta', 'Sarrià-Sant Gervasi', 'Gràcia', 'El Born', 'Diagonal Mar', 'Les Corts', 'Poblenou'],
      basePrice: 195,
      portals: ['Idealista', 'Fotocasa', 'Habitaclia'],
      photosPool: [IMAGE_ASSETS.penthouseBarcelona, IMAGE_ASSETS.suiteInterior, IMAGE_ASSETS.aptKitchen, IMAGE_ASSETS.aptSeville],
    },
    {
      city: 'Madrid',
      neighborhoods: ['Salamanca', 'Chamberí', 'Retiro', 'Justicia', 'Chamartín', 'Argüelles', 'Cortes'],
      basePrice: 190,
      portals: ['Idealista', 'Fotocasa', 'Habitaclia'],
      photosPool: [IMAGE_ASSETS.aptMadrid, IMAGE_ASSETS.aptSeville, IMAGE_ASSETS.suiteInterior, IMAGE_ASSETS.aptKitchen],
    },
    {
      city: 'Valence',
      neighborhoods: ['Pla del Remei', 'Ruzafa', 'El Carmen', 'Ciudad de las Artes', 'Benimaclet'],
      basePrice: 145,
      portals: ['Fotocasa', 'Idealista', 'Habitaclia'],
      photosPool: [IMAGE_ASSETS.aptSeville, IMAGE_ASSETS.aptMarseille, IMAGE_ASSETS.penthouseBarcelona, IMAGE_ASSETS.aptKitchen],
    },
    {
      city: 'Séville',
      neighborhoods: ['Santa Cruz', 'Los Remedios', 'Triana', 'Nervión', 'El Arenal'],
      basePrice: 140,
      portals: ['Idealista', 'Fotocasa'],
      photosPool: [IMAGE_ASSETS.aptSeville, IMAGE_ASSETS.aptMadrid, IMAGE_ASSETS.aptKitchen, IMAGE_ASSETS.suiteInterior],
    },
    {
      city: 'Malaga',
      neighborhoods: ['La Malagueta', 'Centro Histórico', 'Soho', 'Pedregalejo'],
      basePrice: 155,
      portals: ['Idealista', 'Fotocasa', 'Habitaclia'],
      photosPool: [IMAGE_ASSETS.aptMarseille, IMAGE_ASSETS.aptSeville, IMAGE_ASSETS.aptNice, IMAGE_ASSETS.suiteInterior],
    },
    {
      city: 'Palma de Majorque',
      neighborhoods: ['Casco Antiguo', 'Santa Catalina', 'Paseo Marítimo', 'Portixol'],
      basePrice: 185,
      portals: ['Habitaclia', 'Idealista', 'Fotocasa'],
      photosPool: [IMAGE_ASSETS.aptNice, IMAGE_ASSETS.aptMarseille, IMAGE_ASSETS.penthouseBarcelona, IMAGE_ASSETS.suiteInterior],
    },
    {
      city: 'Bilbao',
      neighborhoods: ['Abando · Indautxu', 'Casco Viejo', 'Deusto'],
      basePrice: 135,
      portals: ['Idealista', 'Fotocasa'],
      photosPool: [IMAGE_ASSETS.aptMadrid, IMAGE_ASSETS.aptBordeaux, IMAGE_ASSETS.aptKitchen, IMAGE_ASSETS.suiteInterior],
    },
  ],
};

const TITLE_STYLES: Record<CountryCode, string[]> = {
  FR: [
    'Appartement Haussmannien',
    'Appartement Lumineux',
    'Résidence de Standing',
    'Appartement Traversant',
    'Appartement avec Balcon',
    'Appartement Rénové',
    'Grand Appartement Familial',
    'Appartement de Caractère',
  ],
  DE: [
    'Appartement Altbau',
    'Appartement Design',
    'Résidence Urbaine',
    'Appartement Lumineux',
    'Appartement Exécutif',
    'Appartement avec Loggia',
    'Loft Appartement',
    'Appartement Rénové',
  ],
  IT: [
    'Appartamento Storico',
    'Résidence Raffinée',
    'Appartement avec Terrasse',
    'Appartement Panoramique',
    'Appartement Palazzo',
    'Appartement Lumineux',
    'Résidence de Charme',
    'Appartement Rénové',
  ],
  ES: [
    'Appartement Moderniste',
    'Ático Appartement',
    'Résidence Ensoleillée',
    'Appartement avec Balcon',
    'Appartement de Prestige',
    'Appartement Central',
    'Appartement Familial',
    'Appartement Rénové',
  ],
};

const AMENITY_SETS = [
  ['Fibre optique', 'Cuisine équipée', 'Climatisation', 'Ascenseur', 'Lave-linge'],
  ['Wi-Fi haut débit', 'Balcon', 'Lave-vaisselle', 'Double vitrage', 'Espace bureau'],
  ['Fibre 1 Gbps', 'Chauffage individuel', 'Cuisine complète', 'Interphone', 'Linge fourni'],
  ['Climatisation', 'Terrasse', 'Ascenseur', 'Machine à café', 'Sèche-linge'],
];

const CANCELLATION_POLICIES = [
  'Annulation sans frais jusqu’à 14 jours avant l’arrivée ; 50 % retenu entre 14 et 7 jours.',
  'Annulation flexible gratuite jusqu’à 10 jours avant le début du séjour.',
  'Remboursement intégral de l’acompte jusqu’à 21 jours avant l’arrivée.',
  'Annulation gratuite jusqu’à 7 jours avant l’arrivée selon contrat.',
];

const APARTMENTS_PER_COUNTRY = 305;

function buildCountryApartments(country: CountryCode): Omit<Property, 'createdAt' | 'updatedAt'>[] {
  const cities = COUNTRY_SPECS[country];
  const titles = TITLE_STYLES[country];
  const result: Omit<Property, 'createdAt' | 'updatedAt'>[] = [];

  for (let i = 1; i <= APARTMENTS_PER_COUNTRY; i++) {
    const citySpec = cities[(i - 1) % cities.length];
    const neighborhood =
      citySpec.neighborhoods[(Math.floor((i - 1) / cities.length) + i) % citySpec.neighborhoods.length];
    const style = titles[(i * 3) % titles.length];
    const portal = citySpec.portals[i % citySpec.portals.length];

    const bedrooms = 1 + (i % 4);
    const surfaceArea = 28 + bedrooms * 22 + ((i * 7) % 18);
    const maxGuests = bedrooms * 2;
    const furnished = i % 7 !== 0; // ~85% meublé, ~15% non meublé
    const priceVariance = ((i * 17) % 95) - 35 + (bedrooms - 1) * 38;
    const pricePerNight = Math.max(75, Math.round((citySpec.basePrice + priceVariance) / 5) * 5);
    const pricePerWeek = Math.round(pricePerNight * 6.4);
    const pricePerMonth = Math.round(pricePerNight * 22.5);
    const depositPercent = [30, 40, 50][i % 3];
    const minNights = 1;
    const maxNights = furnished ? [90, 120, 180, 365][i % 4] : 365;
    const availabilityStatus = i % 11 === 0 ? 'limited' : 'available';

    const pool = citySpec.photosPool;
    const roundIdx = Math.floor((i - 1) / cities.length);
    const offset = roundIdx % pool.length;
    const photos = [
      pool[offset],
      pool[(offset + 1) % pool.length],
      pool[(offset + 2) % pool.length],
      pool[(offset + 3) % pool.length],
    ];

    const numTag = String(i).padStart(3, '0');
    const id = `cat-${country.toLowerCase()}-${numTag}`;

    result.push({
      id,
      title: `${style} · ${neighborhood} #${numTag}`,
      description: `Appartement ${furnished ? 'meublé' : 'non meublé'} de ${bedrooms} chambre${
        bedrooms > 1 ? 's' : ''
      } situé dans le quartier ${neighborhood} à ${
        citySpec.city
      }. Annonce vérifiée par RENTORIA avec diffusion autorisée via ${portal} et tarification transparente.`,
      country,
      city: citySpec.city,
      neighborhood,
      addressAuthorized: false,
      address: '',
      propertyType: 'apartment',
      furnished,
      bedrooms,
      surfaceArea,
      maxGuests,
      pricePerNight,
      pricePerWeek,
      pricePerMonth,
      extraFees: 0,
      depositPercent,
      minNights,
      maxNights,
      amenities: AMENITY_SETS[i % AMENITY_SETS.length],
      rentalConditions: furnished
        ? `Durée choisie librement par le client (dès 1 nuit, jusqu’à ${maxNights} nuits). Remise des clés coordonnée par l’équipe RENTORIA après confirmation de l’acompte.`
        : `Durée choisie librement par le client (dès 1 nuit, jusqu’à ${maxNights} nuits) en formule non meublée. Dossier vérifié et contrat conforme à la réglementation locale.`,
      cancellationPolicy: CANCELLATION_POLICIES[i % CANCELLATION_POLICIES.length],
      availabilityStatus,
      availableFrom: '2026-12-15',
      availableTo: '2027-12-31',
      photos,
      sourcePortal: portal,
      broadcastAuthorized: true,
      verified: true,
      featured: i <= 2,
    });
  }

  return result;
}

export const GENERATED_APARTMENTS: Omit<Property, 'createdAt' | 'updatedAt'>[] = [
  ...buildCountryApartments('FR'),
  ...buildCountryApartments('DE'),
  ...buildCountryApartments('IT'),
  ...buildCountryApartments('ES'),
];
