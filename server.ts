import crypto from 'node:crypto';
import dns from 'node:dns/promises';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import express from 'express';
import { createServer as createViteServer } from 'vite';

import { GoogleGenAI } from '@google/genai';

const PORT = Number(process.env.PORT) || 3000;
const BOOTSTRAP_ADMIN_EMAIL = 'josianeababi@gmail.com';
const UPLOADS_DIR = path.resolve(process.cwd(), 'src/assets/uploads');

let FIREBASE_WEB_API_KEY = '';
let FIREBASE_PROJECT_ID = '';
let FIREBASE_DB_ID = '';
try {
  const rawCfg = fs.readFileSync(path.resolve(process.cwd(), 'firebase-applet-config.json'), 'utf8');
  const parsedCfg = JSON.parse(rawCfg) as {
    apiKey?: string;
    projectId?: string;
    firestoreDatabaseId?: string;
  };
  FIREBASE_WEB_API_KEY = parsedCfg.apiKey || '';
  FIREBASE_PROJECT_ID = parsedCfg.projectId || '';
  FIREBASE_DB_ID = parsedCfg.firestoreDatabaseId || '(default)';
} catch {
  // Optional config if unavailable
}

async function verifyAdminBearer(authHeader: string | undefined): Promise<{ uid: string; email: string }> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new Error('AUTH_REQUIRED');
  }
  const idToken = authHeader.slice(7).trim();
  if (!idToken || !FIREBASE_WEB_API_KEY) {
    throw new Error('AUTH_REQUIRED');
  }

  const lookupRes = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(FIREBASE_WEB_API_KEY)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
      signal: AbortSignal.timeout(5000),
    }
  );
  if (!lookupRes.ok) {
    throw new Error('INVALID_TOKEN');
  }
  const data = (await lookupRes.json()) as {
    users?: { localId?: string; email?: string; emailVerified?: boolean }[];
  };
  const user = data.users?.[0];
  if (!user || !user.localId || !user.email || !user.emailVerified) {
    throw new Error('UNVERIFIED_USER');
  }
  if (user.email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase()) {
    return { uid: user.localId, email: user.email };
  }
  if (FIREBASE_PROJECT_ID) {
    const adminDocRes = await fetch(
      `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
        FIREBASE_PROJECT_ID
      )}/databases/${encodeURIComponent(FIREBASE_DB_ID)}/documents/admins/${encodeURIComponent(
        user.localId
      )}`,
      {
        headers: { Authorization: `Bearer ${idToken}` },
        signal: AbortSignal.timeout(5000),
      }
    );
    if (adminDocRes.ok) {
      return { uid: user.localId, email: user.email };
    }
  }
  throw new Error('ADMIN_REQUIRED');
}

function detectImageExtension(buf: Buffer): 'jpg' | 'png' | 'webp' | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'jpg';
  }
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return 'png';
  }
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

const DEFAULT_IMAGES_BY_COUNTRY: Record<string, string[]> = {
  FR: [
    '/src/assets/images/hero_paris_haussmann_1797171921191.jpg',
    '/src/assets/images/apt_lyon_france_1797173319125.jpg',
    '/src/assets/images/apt_bordeaux_france_1797173836979.jpg',
    '/src/assets/images/apt_european_kitchen_1797173322045.jpg',
  ],
  DE: [
    '/src/assets/images/loft_berlin_mitte_1797171923783.jpg',
    '/src/assets/images/apt_munich_germany_1797173319826.jpg',
    '/src/assets/images/apt_hamburg_loft_1797173839180.jpg',
    '/src/assets/images/interior_european_suite_1797171924198.jpg',
  ],
  IT: [
    '/src/assets/images/apartment_milan_brera_1797171923003.jpg',
    '/src/assets/images/apt_rome_italy_1797173318677.jpg',
    '/src/assets/images/apt_florence_italy_1797173839296.jpg',
    '/src/assets/images/apt_venice_canal_1797173840263.jpg',
  ],
  ES: [
    '/src/assets/images/penthouse_barcelona_eixample_1797171924602.jpg',
    '/src/assets/images/apt_madrid_spain_1797173320532.jpg',
    '/src/assets/images/apt_seville_spain_1797173837528.jpg',
    '/src/assets/images/interior_european_suite_1797171924198.jpg',
  ],
};

function isPrivateIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    if (parts[0] === 10) return true;
    if (parts[0] === 127) return true;
    if (parts[0] === 0) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    return false;
  }
  const lower = ip.toLowerCase();
  return (
    lower === '::1' ||
    lower.startsWith('fc') ||
    lower.startsWith('fd') ||
    lower.startsWith('fe80')
  );
}

async function assertSafeExternalHttpsUrl(rawUrl: string): Promise<URL> {
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== 'https:') {
    throw new Error('Seules les URLs HTTPS sécurisées sont autorisées pour la synchronisation.');
  }
  const host = parsed.hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    net.isIP(host) !== 0
  ) {
    if (net.isIP(host) === 0 || isPrivateIp(host)) {
      throw new Error('Hôte réseau privé ou non autorisé.');
    }
  }
  const resolved = await dns.lookup(host, { all: true });
  for (const entry of resolved) {
    if (isPrivateIp(entry.address)) {
      throw new Error('Résolution DNS vers une adresse IP privée refusée.');
    }
  }
  return parsed;
}

function stripCdata(val: string): string {
  return val
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractXmlTag(block: string, tags: string[]): string {
  for (const tag of tags) {
    const regex = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i');
    const match = block.match(regex);
    if (match && match[1]) {
      const cleaned = stripCdata(match[1]);
      if (cleaned) return cleaned;
    }
  }
  return '';
}

function extractAllXmlTags(block: string, tag: string): string[] {
  const regex = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'gi');
  const results: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = regex.exec(block)) !== null) {
    const cleaned = stripCdata(m[1]);
    if (cleaned) results.push(cleaned);
  }
  return results;
}

function normalizeCountry(raw: unknown, fallbackCountry: string): 'FR' | 'DE' | 'IT' | 'ES' {
  const s = String(raw || fallbackCountry).trim().toUpperCase();
  if (s === 'FR' || s.includes('FRANCE')) return 'FR';
  if (s === 'DE' || s.includes('GERMAN') || s.includes('ALLEMAGNE') || s.includes('DEUTSCH')) {
    return 'DE';
  }
  if (s === 'IT' || s.includes('ITAL')) return 'IT';
  if (s === 'ES' || s.includes('SPAIN') || s.includes('ESPAGNE') || s.includes('ESPAÑ')) {
    return 'ES';
  }
  return (['FR', 'DE', 'IT', 'ES'].includes(fallbackCountry) ? fallbackCountry : 'FR') as
    | 'FR'
    | 'DE'
    | 'IT'
    | 'ES';
}

function normalizePropertyType(raw: unknown): 'apartment' | 'house' | 'studio' | 'villa' {
  const s = String(raw || '').toLowerCase();
  if (s.includes('villa') || s.includes('bastide')) return 'villa';
  if (s.includes('studio') || s.includes('monolocale') || s.includes('estudio')) return 'studio';
  if (
    s.includes('house') ||
    s.includes('maison') ||
    s.includes('haus') ||
    s.includes('casa') ||
    s.includes('chalet')
  ) {
    return 'house';
  }
  return 'apartment';
}

function toBoolean(raw: unknown, fallback = true): boolean {
  if (typeof raw === 'boolean') return raw;
  const s = String(raw ?? '').trim().toLowerCase();
  if (!s) return fallback;
  return s === 'true' || s === '1' || s === 'oui' || s === 'yes' || s === 'ja' || s === 'si';
}

function toNumber(raw: unknown, fallback: number): number {
  const n = Number(String(raw ?? '').replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

function sanitizeIdPart(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

type RightsMode = 'reproduce_original' | 'synthesize_from_authorized';

interface NormalizeContext {
  portalName: string;
  country: 'FR' | 'DE' | 'IT' | 'ES';
  detectedFormat: 'openimmo_xml' | 'poliris_xml' | 'generic_xml' | 'partner_json';
  rightsMode?: RightsMode;
}

function buildSynthesizedDescription(fields: {
  propertyType: 'apartment' | 'house' | 'studio' | 'villa';
  furnished: boolean;
  bedrooms: number;
  surfaceArea?: number;
  maxGuests: number;
  city: string;
  neighborhood: string;
  country: 'FR' | 'DE' | 'IT' | 'ES';
  amenities: string[];
  availabilityStatus: 'available' | 'limited' | 'unavailable';
  availableFrom?: string;
  availableTo?: string;
  rentalConditions: string;
}): string {
  const typeLabelMap = {
    apartment: 'Appartement',
    house: 'Maison',
    studio: 'Studio',
    villa: 'Villa',
  };
  const countryLabelMap = {
    FR: 'France',
    DE: 'Allemagne',
    IT: 'Italie',
    ES: 'Espagne',
  };
  const parts: string[] = [
    `${typeLabelMap[fields.propertyType]} ${fields.furnished ? 'meublé' : 'non meublé'} situé dans le quartier ${fields.neighborhood} à ${fields.city} (${countryLabelMap[fields.country]}).`,
  ];
  const specs: string[] = [];
  if (fields.surfaceArea && fields.surfaceArea > 0) specs.push(`${fields.surfaceArea} m²`);
  specs.push(`${fields.bedrooms} chambre${fields.bedrooms > 1 ? 's' : ''}`);
  specs.push(`jusqu’à ${fields.maxGuests} personnes`);
  parts.push(`Configuration vérifiée : ${specs.join(', ')}.`);
  if (fields.amenities.length > 0) {
    parts.push(`Équipements principaux : ${fields.amenities.slice(0, 8).join(', ')}.`);
  }
  if (fields.availableFrom || fields.availableTo) {
    parts.push(
      `Disponibilité communiquée : ${fields.availableFrom || 'immédiate'}${
        fields.availableTo ? ` au ${fields.availableTo}` : ''
      }.`
    );
  }
  if (fields.rentalConditions) {
    parts.push(fields.rentalConditions);
  }
  return parts.join(' ').slice(0, 3000);
}

function normalizeAvailabilityStatus(raw: unknown): 'available' | 'limited' | 'unavailable' {
  const s = String(raw || '').trim().toLowerCase();
  if (!s) return 'available';
  if (s === 'unavailable' || s.includes('indisp') || s.includes('occup') || s.includes('loue')) {
    return 'unavailable';
  }
  if (s === 'limited' || s.includes('limit') || s.includes('partiel')) {
    return 'limited';
  }
  return 'available';
}

function normalizeRawItem(
  raw: Record<string, unknown>,
  idx: number,
  ctx: NormalizeContext
) {
  const warnings: string[] = [];
  const country = normalizeCountry(raw.country, ctx.country);
  const title = String(raw.title || `Résidence Partenaire ${ctx.portalName} #${idx + 1}`).slice(
    0,
    140
  );
  const city = String(raw.city || 'Paris').slice(0, 80);
  const neighborhood = String(raw.neighborhood || 'Centre').slice(0, 100);
  const propertyType = normalizePropertyType(raw.propertyType);
  const furnished = toBoolean(raw.furnished, true);
  const bedrooms = Math.max(0, Math.min(30, toNumber(raw.bedrooms, 2)));
  const surfaceRaw = toNumber(raw.surfaceArea, 0);
  const surfaceArea = surfaceRaw > 0 ? Math.min(10000, Math.round(surfaceRaw)) : undefined;
  const maxGuests = Math.max(1, Math.min(40, toNumber(raw.maxGuests, Math.max(2, bedrooms * 2))));

  let pricePerNight = toNumber(raw.pricePerNight, 0);
  const pricePerMonth = toNumber(raw.pricePerMonth, 0);
  const pricePerWeek = toNumber(raw.pricePerWeek, 0);

  if (pricePerNight <= 0 && pricePerMonth > 0) {
    pricePerNight = Math.max(25, Math.round(pricePerMonth / 28));
    warnings.push('Prix à la nuitée calculé depuis le tarif mensuel du flux.');
  } else if (pricePerNight <= 0 && pricePerWeek > 0) {
    pricePerNight = Math.max(25, Math.round(pricePerWeek / 7));
    warnings.push('Prix à la nuitée calculé depuis le tarif hebdomadaire du flux.');
  } else if (pricePerNight <= 0) {
    pricePerNight = 160;
    warnings.push('Tarif par nuit par défaut appliqué (160 €) — à vérifier avant publication.');
  }

  const rawPhotosList = Array.isArray(raw.photos)
    ? raw.photos
    : Array.isArray(raw.images)
      ? raw.images
      : Array.isArray(raw.pictures)
        ? raw.pictures
        : [];
  const rawPhotos = rawPhotosList
    .map(String)
    .map((u) => u.trim())
    .filter((u) => u.startsWith('/') || u.startsWith('https://'));
  const photos =
    rawPhotos.length > 0
      ? Array.from(new Set(rawPhotos)).slice(0, 10)
      : DEFAULT_IMAGES_BY_COUNTRY[country] || DEFAULT_IMAGES_BY_COUNTRY.FR;

  if (rawPhotos.length === 0) {
    warnings.push(
      'Aucune photo HTTPS/locale autorisée dans le flux — visuels vérifiés RENTORIA assignés.'
    );
  }

  const amenitiesRaw = raw.amenities ?? raw.equipments ?? raw.features;
  const amenitiesList = Array.isArray(amenitiesRaw)
    ? amenitiesRaw.map((a) => String(a).trim()).filter(Boolean)
    : String(amenitiesRaw || '')
        .split(/[,;|•]/)
        .map((a) => a.trim())
        .filter(Boolean);
  const finalAmenities =
    amenitiesList.length > 0 ? amenitiesList.slice(0, 20) : ['Wi-Fi', 'Cuisine équipée'];

  const externalRef = String(raw.reference || `${ctx.portalName}-${idx + 1}`).slice(0, 80);
  const propId = sanitizeIdPart(`imp-${country}-${ctx.portalName}-${externalRef}-${Date.now().toString().slice(-4)}`);
  const sourceUrl =
    typeof raw.sourceUrl === 'string' && raw.sourceUrl.startsWith('https://')
      ? raw.sourceUrl.slice(0, 300)
      : undefined;

  const availabilityStatus = normalizeAvailabilityStatus(raw.availabilityStatus);
  const availableFrom = raw.availableFrom ? String(raw.availableFrom).trim().slice(0, 20) : undefined;
  const availableTo = raw.availableTo ? String(raw.availableTo).trim().slice(0, 20) : undefined;

  const minNights = 1;
  const maxNights = Math.max(1, Math.min(1095, toNumber(raw.maxNights, 180)));

  const rentalConditions = String(
    raw.rentalConditions ||
      'Durée choisie librement par le client (dès 1 nuit). Remise des clés coordonnée par RENTORIA après réception de l’acompte.'
  ).slice(0, 1500);

  const originalDescription = String(raw.description || '').trim().slice(0, 3000);
  const synthesizedDescription = buildSynthesizedDescription({
    propertyType,
    furnished,
    bedrooms,
    surfaceArea,
    maxGuests,
    city,
    neighborhood,
    country,
    amenities: finalAmenities,
    availabilityStatus,
    availableFrom,
    availableTo,
    rentalConditions,
  });

  const activeRightsMode: RightsMode =
    ctx.rightsMode === 'synthesize_from_authorized'
      ? 'synthesize_from_authorized'
      : 'reproduce_original';

  const description =
    activeRightsMode === 'synthesize_from_authorized' || originalDescription.length < 10
      ? synthesizedDescription
      : originalDescription;

  if (!originalDescription) {
    warnings.push('Description originale absente — rédaction générée depuis les caractéristiques autorisées.');
  } else if (activeRightsMode === 'synthesize_from_authorized') {
    warnings.push('Mode synthèse activé : description originale RENTORIA créée depuis les données autorisées.');
  }

  return {
    externalRef,
    detectedFormat: ctx.detectedFormat,
    warnings,
    ownerContactInternal: `Flux partenaire ${ctx.portalName} · Réf. externe ${externalRef}${
      sourceUrl ? ` · ${sourceUrl}` : ''
    }`,
    originalDescription: originalDescription || undefined,
    synthesizedDescription,
    property: {
      id: propId,
      title,
      description,
      country,
      city,
      neighborhood,
      addressAuthorized: Boolean(raw.addressAuthorized || raw.address),
      ...(raw.address ? { address: String(raw.address).slice(0, 200) } : {}),
      propertyType,
      furnished,
      bedrooms,
      ...(surfaceArea ? { surfaceArea } : {}),
      maxGuests,
      pricePerNight,
      ...(pricePerWeek > 0 ? { pricePerWeek } : {}),
      ...(pricePerMonth > 0 ? { pricePerMonth } : {}),
      extraFees: 0,
      depositPercent: Math.min(100, Math.max(0, toNumber(raw.depositPercent, 40))),
      minNights,
      maxNights,
      amenities: finalAmenities,
      rentalConditions,
      cancellationPolicy: String(
        raw.cancellationPolicy || 'Annulation sans frais jusqu’à 14 jours avant l’arrivée.'
      ).slice(0, 1000),
      availabilityStatus,
      ...(availableFrom ? { availableFrom } : {}),
      ...(availableTo ? { availableTo } : {}),
      photos,
      sourcePortal: ctx.portalName,
      sourceReference: externalRef,
      ...(sourceUrl ? { sourceUrl } : {}),
      rightsMode: activeRightsMode,
      broadcastAuthorized: true,
      verified: true,
      featured: false,
    },
  };
}

function parseXmlFeed(
  rawXml: string,
  portalName: string,
  country: 'FR' | 'DE' | 'IT' | 'ES',
  rightsMode?: RightsMode
) {
  const isOpenImmo = /<openimmo|<immobilie/i.test(rawXml);
  const isPoliris = /<annonces|<annonce/i.test(rawXml);
  const detectedFormat: NormalizeContext['detectedFormat'] = isOpenImmo
    ? 'openimmo_xml'
    : isPoliris
      ? 'poliris_xml'
      : 'generic_xml';

  const blockRegex = /<(immobilie|annonce|property|listing|immobile|bien)\b[^>]*>([\s\S]*?)<\/\1>/gi;
  const blocks: string[] = [];
  let match: RegExpExecArray | null;
  while ((match = blockRegex.exec(rawXml)) !== null) {
    blocks.push(match[2]);
  }
  if (blocks.length === 0 && /<(title|titre|objekttitel)>/i.test(rawXml)) {
    blocks.push(rawXml);
  }

  return blocks.slice(0, 30).map((block, idx) => {
    const rawTypeTag =
      extractXmlTag(block, ['type', 'propertyType', 'categorie', 'objektart']) ||
      (/<villa\s*\/?>/i.test(block)
        ? 'villa'
        : /<haus\s*\/?>/i.test(block)
          ? 'house'
          : /<studio\s*\/?>/i.test(block)
            ? 'studio'
            : 'apartment');

    const extractedPhotos = extractAllXmlTags(block, 'photo')
      .concat(extractAllXmlTags(block, 'url'))
      .concat(extractAllXmlTags(block, 'image'))
      .concat(extractAllXmlTags(block, 'pfad'));

    const rawRecord: Record<string, unknown> = {
      reference: extractXmlTag(block, ['reference', 'objektnr_extern', 'id', 'ref']),
      sourceUrl: extractXmlTag(block, ['sourceUrl', 'lien_annonce', 'detail_url', 'web']),
      title: extractXmlTag(block, ['title', 'titre', 'objekttitel', 'headline', 'titolo', 'titulo']),
      description: extractXmlTag(block, [
        'description',
        'objektbeschreibung',
        'texte',
        'descrizione',
        'descripcion',
      ]),
      propertyType: rawTypeTag,
      furnished: extractXmlTag(block, ['furnished', 'meuble', 'moebliert']),
      country: extractXmlTag(block, ['country', 'pays', 'land']),
      city: extractXmlTag(block, ['city', 'ville', 'ort', 'citta', 'ciudad']),
      neighborhood: extractXmlTag(block, [
        'neighborhood',
        'quartier',
        'regionaler_zusatz',
        'zona',
        'barrio',
      ]),
      address: extractXmlTag(block, ['address', 'adresse', 'strasse', 'via', 'calle']),
      bedrooms: extractXmlTag(block, [
        'bedrooms',
        'chambres',
        'anzahl_schlafzimmer',
        'camere',
        'habitaciones',
      ]),
      surfaceArea: extractXmlTag(block, [
        'surfaceArea',
        'surface',
        'wohnflaeche',
        'superficie',
        'area',
        'sqm',
        'm2',
      ]),
      maxGuests: extractXmlTag(block, ['maxGuests', 'personnes_max', 'max_personen']),
      pricePerNight: extractXmlTag(block, ['pricePerNight', 'prix_nuit', 'tagespreis']),
      pricePerWeek: extractXmlTag(block, ['pricePerWeek', 'prix_semaine']),
      pricePerMonth: extractXmlTag(block, ['pricePerMonth', 'prix_mois', 'kaltmiete', 'precio']),
      depositPercent: extractXmlTag(block, ['depositPercent', 'acompte_pct']),
      minNights: extractXmlTag(block, ['minNights', 'duree_min']),
      maxNights: extractXmlTag(block, ['maxNights', 'duree_max']),
      amenities: extractXmlTag(block, [
        'amenities',
        'equipements',
        'ausstattungsliste',
        'dotaciones',
      ]),
      rentalConditions: extractXmlTag(block, ['rentalConditions', 'conditions', 'condizioni']),
      cancellationPolicy: extractXmlTag(block, ['cancellationPolicy', 'annulation']),
      availabilityStatus: extractXmlTag(block, [
        'availabilityStatus',
        'disponibilite',
        'statut_disponibilite',
        'disponibilita',
        'disponibilidad',
      ]),
      availableFrom: extractXmlTag(block, [
        'availableFrom',
        'disponible_du',
        'ab_datum',
        'disponible_desde',
      ]),
      availableTo: extractXmlTag(block, [
        'availableTo',
        'disponible_au',
        'bis_datum',
        'disponible_hasta',
      ]),
      photos: extractedPhotos,
    };

    return normalizeRawItem(rawRecord, idx, {
      portalName,
      country,
      detectedFormat,
      rightsMode,
    });
  });
}

function parseJsonFeed(
  rawJson: string,
  portalName: string,
  country: 'FR' | 'DE' | 'IT' | 'ES',
  rightsMode?: RightsMode
) {
  const parsed = JSON.parse(rawJson);
  let items: Record<string, unknown>[] = [];
  if (Array.isArray(parsed)) {
    items = parsed;
  } else if (parsed && typeof parsed === 'object') {
    const obj = parsed as Record<string, unknown>;
    if (Array.isArray(obj.listings)) items = obj.listings as Record<string, unknown>[];
    else if (Array.isArray(obj.properties)) items = obj.properties as Record<string, unknown>[];
    else if (Array.isArray(obj.items)) items = obj.items as Record<string, unknown>[];
    else if (Array.isArray(obj.data)) items = obj.data as Record<string, unknown>[];
    else items = [obj];
  }
  return items
    .slice(0, 30)
    .map((item, idx) =>
      normalizeRawItem(item, idx, {
        portalName,
        country,
        detectedFormat: 'partner_json',
        rightsMode,
      })
    );
}

function parseFeedAuto(params: {
  rawContent: string;
  format?: 'auto' | 'xml' | 'json';
  portalName: string;
  country: 'FR' | 'DE' | 'IT' | 'ES';
  rightsMode?: RightsMode;
}) {
  const trimmed = params.rawContent.trim();
  if (!trimmed) {
    throw new Error('Le flux fourni est vide.');
  }
  const format =
    params.format && params.format !== 'auto'
      ? params.format
      : trimmed.startsWith('<')
        ? 'xml'
        : 'json';

  if (format === 'xml') {
    const candidates = parseXmlFeed(trimmed, params.portalName, params.country, params.rightsMode);
    if (candidates.length === 0) {
      throw new Error('Aucune annonce détectée dans ce flux XML.');
    }
    return candidates;
  }

  const candidates = parseJsonFeed(trimmed, params.portalName, params.country, params.rightsMode);
  if (candidates.length === 0) {
    throw new Error('Aucune annonce détectée dans ce flux JSON.');
  }
  return candidates;
}

async function startServer() {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  const app = express();
  app.use(express.json({ limit: '10mb' }));
  app.use('/src/assets/uploads', express.static(UPLOADS_DIR, { maxAge: '7d' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'rentoria-import-engine' });
  });

  app.post('/api/uploads/photo', async (req, res) => {
    try {
      await verifyAdminBearer(req.headers.authorization);
    } catch (authErr) {
      const code = authErr instanceof Error && authErr.message === 'ADMIN_REQUIRED' ? 403 : 401;
      res.status(code).json({
        error: 'Connexion administrateur vérifiée requise pour téléverser des photographies.',
      });
      return;
    }

    try {
      const { dataUrl, dataBase64 } = (req.body || {}) as {
        dataUrl?: string;
        dataBase64?: string;
      };
      let rawBase64 = '';
      if (typeof dataUrl === 'string' && dataUrl.startsWith('data:image/')) {
        const commaIdx = dataUrl.indexOf(',');
        if (commaIdx === -1) {
          res.status(400).json({ error: 'Format image invalide.' });
          return;
        }
        rawBase64 = dataUrl.slice(commaIdx + 1);
      } else if (typeof dataBase64 === 'string') {
        rawBase64 = dataBase64;
      } else {
        res.status(400).json({ error: 'Fichier image requis (JPG, PNG ou WebP).' });
        return;
      }

      const buf = Buffer.from(rawBase64, 'base64');
      if (buf.length === 0 || buf.length > 5 * 1024 * 1024) {
        res.status(413).json({
          error: 'Chaque photographie ne doit pas dépasser 5 Mo.',
        });
        return;
      }

      const ext = detectImageExtension(buf);
      if (!ext) {
        res.status(400).json({
          error: 'Format non supporté. Utilisez uniquement JPG, PNG ou WebP.',
        });
        return;
      }

      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
      const fileName = `rentoria-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
      const targetPath = path.join(UPLOADS_DIR, fileName);
      fs.writeFileSync(targetPath, buf);

      res.json({ url: `/src/assets/uploads/${fileName}` });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Erreur lors de l’enregistrement de la photo.',
      });
    }
  });

  app.post('/api/imports/parse-feed', (req, res) => {
    try {
      const { rawContent, format, portalName, country, rightsMode } = req.body || {};
      if (typeof rawContent !== 'string' || typeof portalName !== 'string') {
        res.status(400).json({ error: 'Paramètres rawContent et portalName requis.' });
        return;
      }
      const safeCountry = (['FR', 'DE', 'IT', 'ES'].includes(country) ? country : 'FR') as
        | 'FR'
        | 'DE'
        | 'IT'
        | 'ES';
      const safeRightsMode: RightsMode =
        rightsMode === 'synthesize_from_authorized'
          ? 'synthesize_from_authorized'
          : 'reproduce_original';
      const candidates = parseFeedAuto({
        rawContent,
        format,
        portalName: portalName.slice(0, 60),
        country: safeCountry,
        rightsMode: safeRightsMode,
      });
      res.json({ count: candidates.length, candidates });
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Erreur lors de l’analyse du flux.',
      });
    }
  });

  app.post('/api/imports/fetch-url', async (req, res) => {
    try {
      const { feedUrl, portalName, country, apiBearerToken, rightsMode } = req.body || {};
      if (typeof feedUrl !== 'string' || typeof portalName !== 'string') {
        res.status(400).json({ error: 'Paramètres feedUrl et portalName requis.' });
        return;
      }
      const safeUrl = await assertSafeExternalHttpsUrl(feedUrl.trim());
      const headers: Record<string, string> = {
        Accept: 'application/json, application/xml, text/xml, */*',
        'User-Agent': 'RENTORIA-Partner-Syndication/1.0',
      };
      if (typeof apiBearerToken === 'string' && apiBearerToken.trim()) {
        headers.Authorization = `Bearer ${apiBearerToken.trim()}`;
      }

      const upstream = await fetch(safeUrl.toString(), {
        method: 'GET',
        headers,
        signal: AbortSignal.timeout(8000),
      });

      if (!upstream.ok) {
        res.status(502).json({
          error: `Le serveur partenaire a répondu avec le statut HTTP ${upstream.status}.`,
        });
        return;
      }

      const text = await upstream.text();
      if (text.length > 2 * 1024 * 1024) {
        res.status(413).json({ error: 'Le flux distant dépasse la limite autorisée de 2 Mo.' });
        return;
      }

      const safeCountry = (['FR', 'DE', 'IT', 'ES'].includes(country) ? country : 'FR') as
        | 'FR'
        | 'DE'
        | 'IT'
        | 'ES';
      const safeRightsMode: RightsMode =
        rightsMode === 'synthesize_from_authorized'
          ? 'synthesize_from_authorized'
          : 'reproduce_original';
      const candidates = parseFeedAuto({
        rawContent: text,
        format: 'auto',
        portalName: portalName.slice(0, 60),
        country: safeCountry,
        rightsMode: safeRightsMode,
      });

      res.json({ count: candidates.length, candidates });
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Impossible de récupérer ce flux distant.',
      });
    }
  });

  app.post('/api/imports/synthesize-description', async (req, res) => {
    try {
      const p = (req.body?.property || {}) as Record<string, unknown>;
      const propertyType = normalizePropertyType(p.propertyType);
      const furnished = toBoolean(p.furnished, true);
      const bedrooms = Math.max(0, Math.min(30, toNumber(p.bedrooms, 2)));
      const surfaceRaw = toNumber(p.surfaceArea, 0);
      const surfaceArea = surfaceRaw > 0 ? Math.min(10000, Math.round(surfaceRaw)) : undefined;
      const maxGuests = Math.max(1, Math.min(40, toNumber(p.maxGuests, 4)));
      const city = String(p.city || 'Paris').slice(0, 80);
      const neighborhood = String(p.neighborhood || 'Centre').slice(0, 100);
      const country = normalizeCountry(p.country, 'FR');
      const amenities = Array.isArray(p.amenities)
        ? p.amenities.map(String).filter(Boolean).slice(0, 20)
        : [];
      const availabilityStatus = normalizeAvailabilityStatus(p.availabilityStatus);
      const availableFrom = p.availableFrom ? String(p.availableFrom).slice(0, 20) : undefined;
      const availableTo = p.availableTo ? String(p.availableTo).slice(0, 20) : undefined;
      const rentalConditions = String(p.rentalConditions || '').slice(0, 1500);

      const fallback = buildSynthesizedDescription({
        propertyType,
        furnished,
        bedrooms,
        surfaceArea,
        maxGuests,
        city,
        neighborhood,
        country,
        amenities,
        availabilityStatus,
        availableFrom,
        availableTo,
        rentalConditions,
      });

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        res.json({ description: fallback, method: 'structured_template' });
        return;
      }

      try {
        const ai = new GoogleGenAI({ apiKey });
        const prompt = `Rédige une description immobilière originale, professionnelle et fidèle en français (3 à 5 phrases) pour le catalogue RENTORIA uniquement à partir de ces caractéristiques autorisées :
- Type : ${propertyType}, ${furnished ? 'meublé' : 'non meublé'}
- Localisation : ${city}, quartier ${neighborhood} (${country})
- Superficie : ${surfaceArea ? `${surfaceArea} m²` : 'non précisée'}
- Chambres : ${bedrooms}, Capacité : ${maxGuests} personnes
- Équipements : ${amenities.join(', ') || 'standards'}
- Disponibilité : ${availabilityStatus}${availableFrom ? ` du ${availableFrom}` : ''}${availableTo ? ` au ${availableTo}` : ''}
- Conditions : ${rentalConditions || 'standard RENTORIA'}
Ne mentionne aucune marque concurrente et ne copie pas de phrases tierces.`;
        const result = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
        });
        const generated = (result.text || '').trim();
        res.json({
          description: generated.length >= 20 ? generated.slice(0, 3000) : fallback,
          method: generated.length >= 20 ? 'original_ai_synthesis' : 'structured_template',
        });
      } catch {
        res.json({ description: fallback, method: 'structured_template' });
      }
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Erreur lors de la génération.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RENTORIA server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
