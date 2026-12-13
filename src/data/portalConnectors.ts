import { CountryCode, IntegrationMode } from '../types/rentoria';

export interface PortalConnectorSpec {
  id: string;
  portalName: string;
  country: CountryCode;
  defaultMode: IntegrationMode;
  supportedProtocols: string[];
  standardSchema: string;
  defaultAgreementRef: string;
  documentationNote: string;
  sampleFeedFormat: 'xml' | 'json';
  samplePayload: string;
}

export const PORTAL_CONNECTORS: PortalConnectorSpec[] = [
  // FRANCE
  {
    id: 'fr-seloger',
    portalName: 'SeLoger',
    country: 'FR',
    defaultMode: 'xml_feed',
    supportedProtocols: ['Flux XML Poliris', 'API Partenaire SeLoger', 'Syndication Groupe AVIV'],
    standardSchema: 'Poliris / SeLoger XML',
    defaultAgreementRef: 'PARTNER-FR-SL-2026',
    documentationNote:
      'Intégration via flux XML Poliris ou contrat de multidiffusion autorisé avec mandat de commercialisation.',
    sampleFeedFormat: 'xml',
    samplePayload: `<annonces>
  <annonce>
    <reference>SL-FR-75007-402</reference>
    <titre>Appartement de Réception Champ-de-Mars</titre>
    <description>Appartement haussmannien lumineux de 3 pièces (82 m²) avec moulures, balcon sur avenue arborée, parquet en point de Hongrie et prestations haut de gamme. Flux partenaire SeLoger autorisé.</description>
    <type>appartement</type>
    <meuble>true</meuble>
    <pays>FR</pays>
    <ville>Paris</ville>
    <quartier>Gros-Caillou · 7e</quartier>
    <chambres>2</chambres>
    <surface>82</surface>
    <personnes_max>4</personnes_max>
    <prix_nuit>310</prix_nuit>
    <prix_semaine>1980</prix_semaine>
    <prix_mois>6800</prix_mois>
    <acompte_pct>40</acompte_pct>
    <duree_max>90</duree_max>
    <statut_disponibilite>available</statut_disponibilite>
    <disponible_du>2026-12-20</disponible_du>
    <disponible_au>2027-09-30</disponible_au>
    <equipements>Fibre optique, Climatisation, Ascenseur, Balcon, Lave-linge</equipements>
    <conditions>Durée libre choisie par le client. Bail mobilité ou séjour vérifié. Remise des clés coordonnée par RENTORIA.</conditions>
    <annulation>Annulation gratuite jusqu’à 14 jours avant l’arrivée.</annulation>
    <photo>/src/assets/images/hero_paris_haussmann_1797171921191.jpg</photo>
    <photo>/src/assets/images/interior_european_suite_1797171924198.jpg</photo>
    <photo>/src/assets/images/apt_european_kitchen_1797173322045.jpg</photo>
  </annonce>
</annonces>`,
  },
  {
    id: 'fr-leboncoin',
    portalName: 'Leboncoin',
    country: 'FR',
    defaultMode: 'official_api',
    supportedProtocols: ['Leboncoin Pro API', 'Flux XML Immobilier Partenaire'],
    standardSchema: 'Leboncoin Pro JSON / XML',
    defaultAgreementRef: 'PARTNER-FR-LBC-2026',
    documentationNote:
      'Connexion réservée aux comptes professionnels et agences disposant d’un accord écrit de rediffusion.',
    sampleFeedFormat: 'json',
    samplePayload: JSON.stringify(
      {
        listings: [
          {
            reference: 'LBC-FR-69002-19',
            title: 'Appartement Presqu’île Bellecour',
            description:
              'Bel appartement traversant rénové de 74 m² au cœur de la Presqu’île lyonnaise, proche Rhône et métro Bellecour. Diffusion autorisée partenaire Leboncoin Pro.',
            propertyType: 'apartment',
            furnished: true,
            city: 'Lyon',
            neighborhood: 'Presqu’île · Bellecour',
            bedrooms: 2,
            surfaceArea: 74,
            maxGuests: 4,
            pricePerNight: 165,
            pricePerWeek: 1050,
            pricePerMonth: 3500,
            depositPercent: 50,
            maxNights: 180,
            availabilityStatus: 'available',
            availableFrom: '2026-12-18',
            availableTo: '2027-11-30',
            amenities: ['Wi-Fi fibre', 'Cuisine équipée', 'Double vitrage', 'Lave-vaisselle'],
            rentalConditions: 'Durée libre dès 1 nuit. Séjours professionnels ou familiaux, calme respecté après 22h.',
            cancellationPolicy: 'Remboursement intégral jusqu’à 14 jours avant l’arrivée.',
            photos: [
              '/src/assets/images/apt_lyon_france_1797173319125.jpg',
              '/src/assets/images/apt_european_kitchen_1797173322045.jpg',
            ],
          },
        ],
      },
      null,
      2
    ),
  },
  {
    id: 'fr-bien-ici',
    portalName: "Bien'ici",
    country: 'FR',
    defaultMode: 'json_feed',
    supportedProtocols: ["API REST Bien'ici", 'Flux JSON/XML Syndication'],
    standardSchema: "Bien'ici Partner JSON",
    defaultAgreementRef: 'PARTNER-FR-BI-2026',
    documentationNote:
      "Passerelle de syndication Bien'ici avec validation préalable du mandat et des droits photographiques.",
    sampleFeedFormat: 'json',
    samplePayload: JSON.stringify(
      {
        listings: [
          {
            reference: 'BI-FR-06400-88',
            title: 'Villa Contemporaine Collines de Cannes',
            description:
              'Villa récente avec vue panoramique sur la baie, piscine miroir et terrasse ombragée. Annonce issue du partenariat autorisé Bien’ici.',
            propertyType: 'villa',
            furnished: true,
            city: 'Cannes',
            neighborhood: 'Californie',
            bedrooms: 4,
            surfaceArea: 210,
            maxGuests: 8,
            pricePerNight: 520,
            depositPercent: 50,
            maxNights: 60,
            availabilityStatus: 'available',
            availableFrom: '2027-01-05',
            availableTo: '2027-10-15',
            amenities: ['Piscine chauffée', 'Climatisation', 'Parking privé', 'Vue mer'],
            rentalConditions: 'Location saisonnière haut de gamme avec entretien hebdomadaire inclus.',
            cancellationPolicy: 'Annulation sans frais jusqu’à 30 jours avant l’arrivée.',
            photos: [
              '/src/assets/images/villa_provence_azure_1797171921785.jpg',
              '/src/assets/images/apt_nice_riviera_1797173319297.jpg',
            ],
          },
        ],
      },
      null,
      2
    ),
  },

  // ALLEMAGNE
  {
    id: 'de-immoscout24',
    portalName: 'ImmoScout24',
    country: 'DE',
    defaultMode: 'official_api',
    supportedProtocols: ['ImmoScout24 REST API v1.0', 'OpenImmo XML 1.2.7'],
    standardSchema: 'OpenImmo 1.2.7 XML',
    defaultAgreementRef: 'PARTNER-DE-IS24-2026',
    documentationNote:
      'OAuth/REST ImmoScout24 API ou export OpenImmo XML validé avec attestation de mise à disposition.',
    sampleFeedFormat: 'xml',
    samplePayload: `<openimmo>
  <anbieter>
    <immobilie>
      <verwaltung_techn>
        <objektnr_extern>IS24-DE-10117-55</objektnr_extern>
      </verwaltung_techn>
      <objektkategorie>
        <objektart><wohnung /></objektart>
      </objektkategorie>
      <geo>
        <ort>Berlin</ort>
        <regionaler_zusatz>Prenzlauer Berg · Kollwitzkiez</regionaler_zusatz>
      </geo>
      <preise>
        <kaltmiete>4200</kaltmiete>
        <tagespreis>195</tagespreis>
      </preise>
      <flaechen>
        <wohnflaeche>94</wohnflaeche>
        <anzahl_schlafzimmer>2</anzahl_schlafzimmer>
        <max_personen>4</max_personen>
      </flaechen>
      <freitexte>
        <objekttitel>Altbau Résidence Kollwitzplatz</objekttitel>
        <objektbeschreibung>Appartement Altbau rénové de 94 m² avec hauts plafonds, parquet massif et balcon sur cour arborée. Importé via flux OpenImmo ImmoScout24.</objektbeschreibung>
      </freitexte>
      <ausstattung>
        <moebliert>true</moebliert>
        <ausstattungsliste>Fibre 1 Gbps, Chauffage au sol, Balcon, Cuisine équipée</ausstattungsliste>
      </ausstattung>
      <anhang><daten><pfad>/src/assets/images/loft_berlin_mitte_1797171923783.jpg</pfad></daten></anhang>
    </immobilie>
  </anbieter>
</openimmo>`,
  },
  {
    id: 'de-immowelt',
    portalName: 'Immowelt',
    country: 'DE',
    defaultMode: 'xml_feed',
    supportedProtocols: ['OpenImmo XML Feed', 'Immowelt Partner Interface'],
    standardSchema: 'OpenImmo XML',
    defaultAgreementRef: 'PARTNER-DE-IW-2026',
    documentationNote:
      'Flux OpenImmo XML standardisé pour les biens meublés et non meublés en Allemagne.',
    sampleFeedFormat: 'xml',
    samplePayload: `<openimmo>
  <anbieter>
    <immobilie>
      <verwaltung_techn><objektnr_extern>IW-DE-20354-12</objektnr_extern></verwaltung_techn>
      <objektkategorie><objektart><wohnung /></objektart></objektkategorie>
      <geo><ort>Hambourg</ort><regionaler_zusatz>Eppendorf · Alster</regionaler_zusatz></geo>
      <preise><tagespreis>170</tagespreis></preise>
      <flaechen><wohnflaeche>68</wohnflaeche><anzahl_schlafzimmer>2</anzahl_schlafzimmer><max_personen>3</max_personen></flaechen>
      <freitexte>
        <objekttitel>Appartement Canal de l’Alster Eppendorf</objekttitel>
        <objektbeschreibung>Logement calme de 68 m² donnant sur les espaces verts d’Eppendorf, idéal pour missions professionnelles à Hambourg.</objektbeschreibung>
      </freitexte>
      <ausstattung><moebliert>true</moebliert><ausstattungsliste>Wi-Fi, Bureau, Ascenseur, Lave-linge</ausstattungsliste></ausstattung>
      <anhang><daten><pfad>/src/assets/images/apt_hamburg_loft_1797173839180.jpg</pfad></daten></anhang>
    </immobilie>
  </anbieter>
</openimmo>`,
  },
  {
    id: 'de-kleinanzeigen',
    portalName: 'Kleinanzeigen',
    country: 'DE',
    defaultMode: 'syndication_agreement',
    supportedProtocols: ['Kleinanzeigen Pro Feed', 'OpenImmo Partner Bridge'],
    standardSchema: 'OpenImmo / Partner JSON',
    defaultAgreementRef: 'PARTNER-DE-KA-2026',
    documentationNote:
      'Uniquement sur accord écrit de l’annonceur professionnel ou flux syndiqué autorisé.',
    sampleFeedFormat: 'json',
    samplePayload: JSON.stringify(
      {
        listings: [
          {
            reference: 'KA-DE-60311-08',
            title: 'Studio Exécutif Westend Francfort',
            description:
              'Studio meublé haut de gamme de 38 m² à 10 minutes du quartier financier de Francfort, avec terrasse et fibre dédiée.',
            propertyType: 'studio',
            furnished: true,
            city: 'Francfort',
            neighborhood: 'Westend-Süd',
            bedrooms: 1,
            surfaceArea: 38,
            maxGuests: 2,
            pricePerNight: 145,
            depositPercent: 30,
            maxNights: 365,
            availabilityStatus: 'available',
            amenities: ['Fibre optique', 'Terrasse', 'Ascenseur', 'Cuisine complète'],
            photos: ['/src/assets/images/apt_munich_germany_1797173319826.jpg'],
          },
        ],
      },
      null,
      2
    ),
  },

  // ITALIE
  {
    id: 'it-immobiliare-it',
    portalName: 'Immobiliare.it',
    country: 'IT',
    defaultMode: 'xml_feed',
    supportedProtocols: ['Immobiliare.it XML Feed', 'API Partner Immobiliare'],
    standardSchema: 'Immobiliare.it XML',
    defaultAgreementRef: 'PARTNER-IT-IMM-2026',
    documentationNote:
      'Flux XML officiel Immobiliare.it avec vérification du Code Identificativo Nazionale (CIN).',
    sampleFeedFormat: 'xml',
    samplePayload: `<properties>
  <property>
    <reference>IMM-IT-50123-71</reference>
    <title>Dimora Storica Oltrarno Santo Spirito</title>
    <description>Appartement florentin de caractère de 88 m² avec poutres apparentes, terrasse intérieure sur cour Renaissance et climatisation complète.</description>
    <type>appartamento</type>
    <furnished>true</furnished>
    <country>IT</country>
    <city>Florence</city>
    <neighborhood>Oltrarno · Santo Spirito</neighborhood>
    <bedrooms>2</bedrooms>
    <surfaceArea>88</surfaceArea>
    <maxGuests>4</maxGuests>
    <pricePerNight>230</pricePerNight>
    <depositPercent>40</depositPercent>
    <maxNights>120</maxNights>
    <availabilityStatus>available</availabilityStatus>
    <availableFrom>2026-12-22</availableFrom>
    <amenities>Climatisation, Wi-Fi fibre, Terrasse, Lave-vaisselle</amenities>
    <photo>/src/assets/images/apt_florence_italy_1797173839296.jpg</photo>
  </property>
</properties>`,
  },
  {
    id: 'it-idealista',
    portalName: 'Idealista',
    country: 'IT',
    defaultMode: 'official_api',
    supportedProtocols: ['Idealista Data Feed JSON', 'Idealista Partner API v3.5'],
    standardSchema: 'Idealista JSON Feed',
    defaultAgreementRef: 'PARTNER-IT-IDE-2026',
    documentationNote:
      'Synchronisation JSON Idealista Italia pour baux transitoires et séjours de moyenne durée.',
    sampleFeedFormat: 'json',
    samplePayload: JSON.stringify(
      {
        listings: [
          {
            reference: 'IDE-IT-22100-31',
            title: 'Résidence Lac de Côme Villa Olmo',
            description:
              'Appartement panoramique avec loggia face au lac de Côme et accès privé au parc. Flux JSON Idealista Italia autorisé.',
            propertyType: 'apartment',
            furnished: true,
            city: 'Côme',
            neighborhood: 'Villa Olmo',
            bedrooms: 2,
            surfaceArea: 85,
            maxGuests: 4,
            pricePerNight: 280,
            depositPercent: 50,
            maxNights: 90,
            availabilityStatus: 'available',
            amenities: ['Vue lac', 'Loggia', 'Climatisation', 'Parking privé'],
            photos: ['/src/assets/images/apartment_milan_brera_1797171923003.jpg'],
          },
        ],
      },
      null,
      2
    ),
  },

  // ESPAGNE
  {
    id: 'es-idealista',
    portalName: 'Idealista',
    country: 'ES',
    defaultMode: 'official_api',
    supportedProtocols: ['Idealista Partner API', 'Idealista JSON Data Feed'],
    standardSchema: 'Idealista JSON Feed',
    defaultAgreementRef: 'PARTNER-ES-IDE-2026',
    documentationNote:
      'Flux JSON Idealista España conforme aux contrats temporaires LAU et licences régionales.',
    sampleFeedFormat: 'json',
    samplePayload: JSON.stringify(
      {
        listings: [
          {
            reference: 'IDE-ES-41004-63',
            title: 'Casa Patio Santa Cruz Séville',
            description:
              'Maison andalouse réhabilitée de 125 m² autour d’un patio fleuri et terrasse solarium dans le quartier historique de Santa Cruz.',
            propertyType: 'house',
            furnished: true,
            city: 'Séville',
            neighborhood: 'Barrio de Santa Cruz',
            bedrooms: 3,
            surfaceArea: 125,
            maxGuests: 6,
            pricePerNight: 215,
            depositPercent: 40,
            maxNights: 90,
            availabilityStatus: 'available',
            amenities: ['Patio privé', 'Solarium', 'Climatisation', 'Fibre optique'],
            photos: ['/src/assets/images/apt_seville_spain_1797173837528.jpg'],
          },
        ],
      },
      null,
      2
    ),
  },
  {
    id: 'es-fotocasa',
    portalName: 'Fotocasa',
    country: 'ES',
    defaultMode: 'xml_feed',
    supportedProtocols: ['Adevinta / Fotocasa XML Feed', 'Fotocasa Real Estate API'],
    standardSchema: 'Fotocasa XML / JSON',
    defaultAgreementRef: 'PARTNER-ES-FC-2026',
    documentationNote:
      'Passerelle Adevinta Espagne avec validation écrite des droits de diffusion.',
    sampleFeedFormat: 'xml',
    samplePayload: `<properties>
  <property>
    <reference>FC-ES-46004-22</reference>
    <title>Appartement Moderniste Ensanche Valence</title>
    <description>Logement spacieux de 112 m² avec plafonds sculptés, balcons sur rue piétonne et cuisine contemporaine au cœur de Valence.</description>
    <type>piso</type>
    <furnished>true</furnished>
    <country>ES</country>
    <city>Valence</city>
    <neighborhood>L'Eixample · Pla del Remei</neighborhood>
    <bedrooms>3</bedrooms>
    <surfaceArea>112</surfaceArea>
    <maxGuests>5</maxGuests>
    <pricePerNight>185</pricePerNight>
    <depositPercent>40</depositPercent>
    <maxNights>180</maxNights>
    <availabilityStatus>available</availabilityStatus>
    <amenities>Climatisation, Ascenseur, Balcon, Fibre optique</amenities>
    <photo>/src/assets/images/penthouse_barcelona_eixample_1797171924602.jpg</photo>
  </property>
</properties>`,
  },
  {
    id: 'es-habitaclia',
    portalName: 'Habitaclia',
    country: 'ES',
    defaultMode: 'syndication_agreement',
    supportedProtocols: ['Habitaclia XML Syndication', 'Adevinta Partner Feed'],
    standardSchema: 'Habitaclia XML / JSON',
    defaultAgreementRef: 'PARTNER-ES-HB-2026',
    documentationNote:
      'Syndication autorisée Catalogne / Baléares / Levante avec contrôle des licences.',
    sampleFeedFormat: 'json',
    samplePayload: JSON.stringify(
      {
        listings: [
          {
            reference: 'HB-ES-07001-14',
            title: 'Résidence Vieille Ville Palma de Majorque',
            description:
              'Appartement élégant en pierre naturelle de 76 m² près de la cathédrale de Palma avec patio calme et prestations soignées.',
            propertyType: 'apartment',
            furnished: true,
            city: 'Palma de Majorque',
            neighborhood: 'Casco Antiguo · La Seu',
            bedrooms: 2,
            surfaceArea: 76,
            maxGuests: 4,
            pricePerNight: 255,
            depositPercent: 50,
            maxNights: 120,
            availabilityStatus: 'available',
            amenities: ['Climatisation', 'Patio', 'Fibre optique', 'Cuisine équipée'],
            photos: ['/src/assets/images/apt_nice_riviera_1797173319297.jpg'],
          },
        ],
      },
      null,
      2
    ),
  },
];

export const INTEGRATION_MODE_LABELS: Record<IntegrationMode, string> = {
  official_api: 'API Officielle',
  xml_feed: 'Flux XML',
  json_feed: 'Flux JSON',
  syndication_agreement: 'Accord de syndication',
};
