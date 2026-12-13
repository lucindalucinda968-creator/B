import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { SEED_PROPERTIES } from '../i18n/translations';
import { PORTAL_CONNECTORS } from '../data/portalConnectors';
import {
  BookingMessage,
  BookingRequest,
  BookingStatus,
  ClientProfile,
  CountryCode,
  ImportPartnerFeed,
  LanguageCode,
  MessageType,
  ParsedImportCandidate,
  Property,
  PropertyInternalNote,
  SearchInquiry,
} from '../types/rentoria';
import { sanitizeDocId } from '../utils/calculations';

function clampStr(val: string | undefined, max: number): string {
  return (val ?? '').trim().slice(0, max);
}

export async function fetchPublicProperties(): Promise<Property[]> {
  const path = 'properties';
  try {
    const q = query(
      collection(db, path),
      where('broadcastAuthorized', '==', true),
      limit(250)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<Property, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllPropertiesAdmin(): Promise<Property[]> {
  const path = 'properties';
  try {
    const q = query(collection(db, path), limit(250));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<Property, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function seedInitialCatalogAdmin(): Promise<number> {
  const path = 'properties';
  try {
    const existingSnap = await getDocs(query(collection(db, path), limit(1)));
    if (!existingSnap.empty) {
      return 0;
    }

    const batch = writeBatch(db);
    for (const item of SEED_PROPERTIES) {
      const ref = doc(db, path, item.id);
      const { id: _id, ...payload } = item;
      batch.set(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    // Seed authorized partner feeds metadata across all 11 portals
    PORTAL_CONNECTORS.forEach((p) => {
      batch.set(doc(db, 'importFeeds', p.id), {
        portalName: p.portalName,
        country: p.country,
        integrationMode: p.defaultMode,
        agreementRef: p.defaultAgreementRef,
        writtenAuthorizationRef: `AUTH-ECRITE-${p.defaultAgreementRef}`,
        feedEndpoint: '',
        autoSyncEnabled: false,
        syncIntervalHours: 24,
        diffusionAuthorized: true,
        importedCount: 1,
        lastSyncAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    await batch.commit();
    return SEED_PROPERTIES.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function savePropertyAdmin(
  property: Omit<Property, 'createdAt' | 'updatedAt'>,
  isNew: boolean
): Promise<void> {
  const safeId = sanitizeDocId(property.id || `${property.country}-${property.city}-${Date.now()}`);
  const path = `properties/${safeId}`;
  try {
    const { id: _id, ...rest } = property;
    const surfaceNum = Number(rest.surfaceArea);
    const safeMinNights = Math.max(1, Math.min(365, Number(rest.minNights) || 1));
    const safeMaxNights = Math.max(safeMinNights, Math.min(1095, Number(rest.maxNights) || 365));
    const payload = {
      title: clampStr(rest.title, 140),
      description: clampStr(rest.description, 3000),
      country: rest.country,
      city: clampStr(rest.city, 80),
      neighborhood: clampStr(rest.neighborhood, 100),
      addressAuthorized: Boolean(rest.addressAuthorized),
      ...(rest.addressAuthorized && rest.address ? { address: clampStr(rest.address, 200) } : {}),
      propertyType: rest.propertyType,
      furnished: Boolean(rest.furnished),
      bedrooms: Math.max(0, Math.min(30, Number(rest.bedrooms) || 0)),
      ...(Number.isFinite(surfaceNum) && surfaceNum > 0
        ? { surfaceArea: Math.max(1, Math.min(10000, Math.round(surfaceNum))) }
        : {}),
      maxGuests: Math.max(1, Math.min(40, Number(rest.maxGuests) || 1)),
      pricePerNight: Math.max(10, Math.min(50000, Number(rest.pricePerNight) || 100)),
      ...(rest.pricePerWeek ? { pricePerWeek: Number(rest.pricePerWeek) } : {}),
      ...(rest.pricePerMonth ? { pricePerMonth: Number(rest.pricePerMonth) } : {}),
      extraFees: 0,
      depositPercent: Math.max(0, Math.min(100, Number(rest.depositPercent) || 0)),
      minNights: safeMinNights,
      maxNights: safeMaxNights,
      amenities: (rest.amenities || []).slice(0, 20).map((a) => clampStr(a, 60)).filter(Boolean),
      rentalConditions: clampStr(rest.rentalConditions, 1500),
      cancellationPolicy: clampStr(rest.cancellationPolicy, 1000),
      availabilityStatus: rest.availabilityStatus,
      ...(rest.availableFrom ? { availableFrom: clampStr(rest.availableFrom, 20) } : {}),
      ...(rest.availableTo ? { availableTo: clampStr(rest.availableTo, 20) } : {}),
      photos: (rest.photos || []).slice(0, 10).map((p) => clampStr(p, 300)).filter(Boolean),
      sourcePortal: clampStr(rest.sourcePortal || 'RENTORIA Direct', 60),
      ...(rest.sourceReference ? { sourceReference: clampStr(rest.sourceReference, 100) } : {}),
      ...(rest.sourceUrl && rest.sourceUrl.startsWith('https://')
        ? { sourceUrl: clampStr(rest.sourceUrl, 300) }
        : {}),
      rightsMode:
        rest.rightsMode === 'synthesize_from_authorized'
          ? 'synthesize_from_authorized'
          : 'reproduce_original',
      broadcastAuthorized: Boolean(rest.broadcastAuthorized),
      verified: Boolean(rest.verified),
      featured: Boolean(rest.featured),
    };

    if (isNew) {
      await setDoc(doc(db, 'properties', safeId), {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const existingSnap = await getDoc(doc(db, 'properties', safeId));
      const createdAt = existingSnap.exists() ? existingSnap.data().createdAt : serverTimestamp();
      await setDoc(doc(db, 'properties', safeId), {
        ...payload,
        createdAt,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deletePropertyAdmin(propertyId: string): Promise<void> {
  const path = `properties/${propertyId}`;
  try {
    await deleteDoc(doc(db, 'properties', propertyId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchPropertyInternalNoteAdmin(
  propertyId: string
): Promise<PropertyInternalNote | null> {
  const path = `propertyInternalNotes/${propertyId}`;
  try {
    const snap = await getDoc(doc(db, 'propertyInternalNotes', propertyId));
    if (!snap.exists()) return null;
    return { ...(snap.data() as Omit<PropertyInternalNote, 'propertyId'>), propertyId };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function savePropertyInternalNoteAdmin(note: PropertyInternalNote): Promise<void> {
  const path = `propertyInternalNotes/${note.propertyId}`;
  try {
    await setDoc(doc(db, 'propertyInternalNotes', note.propertyId), {
      ownerContactInternal: clampStr(note.ownerContactInternal, 500),
      commissionTerms: clampStr(note.commissionTerms, 500),
      verificationNotes: clampStr(note.verificationNotes, 1500),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function upsertClientProfile(params: {
  uid: string;
  fullName: string;
  email: string;
  phone?: string;
  country?: string;
  preferredLanguage: LanguageCode;
}): Promise<void> {
  const path = `clients/${params.uid}`;
  try {
    const ref = doc(db, 'clients', params.uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: params.uid,
        fullName: clampStr(params.fullName, 120) || 'Client RENTORIA',
        email: clampStr(params.email, 160),
        ...(params.phone ? { phone: clampStr(params.phone, 40) } : {}),
        ...(params.country ? { country: clampStr(params.country, 60) } : {}),
        preferredLanguage: params.preferredLanguage,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        fullName: clampStr(params.fullName, 120) || snap.data().fullName,
        phone: clampStr(params.phone, 40),
        country: clampStr(params.country, 60),
        preferredLanguage: params.preferredLanguage,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchClientProfile(uid: string): Promise<ClientProfile | null> {
  const path = `clients/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'clients', uid));
    if (!snap.exists()) return null;
    return snap.data() as ClientProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchAllClientsAdmin(): Promise<ClientProfile[]> {
  const path = 'clients';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    return snap.docs.map((d) => d.data() as ClientProfile);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createBookingRequest(params: {
  property: Property;
  clientUid: string | null;
  fullName: string;
  email: string;
  phone: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  subtotal: number;
  totalPrice: number;
  depositAmount: number;
  remainingBalance: number;
  initialMessage?: string;
}): Promise<string> {
  const requestId = `req-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const path = `bookingRequests/${requestId}`;
  const isGuest = !params.clientUid;
  try {
    await setDoc(doc(db, 'bookingRequests', requestId), {
      propertyId: params.property.id,
      propertyTitle: clampStr(params.property.title, 140),
      propertyCountry: params.property.country,
      propertyCity: clampStr(params.property.city, 80),
      clientUid: params.clientUid ?? '',
      guestMode: isGuest,
      fullName: clampStr(params.fullName, 120),
      email: clampStr(params.email, 160),
      phone: clampStr(params.phone, 40),
      checkIn: clampStr(params.checkIn, 20),
      checkOut: clampStr(params.checkOut, 20),
      nights: params.nights,
      guests: params.guests,
      pricePerNight: params.property.pricePerNight,
      subtotal: params.subtotal,
      extraFees: 0,
      totalPrice: params.totalPrice,
      depositPercent: params.property.depositPercent,
      depositAmount: params.depositAmount,
      remainingBalance: params.remainingBalance,
      ...(params.initialMessage?.trim()
        ? { initialMessage: clampStr(params.initialMessage, 2000) }
        : {}),
      status: 'pending_verification',
      depositStatus: 'pending',
      balanceStatus: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // If authenticated client, also create the initial thread message
    if (!isGuest && params.clientUid) {
      const msgId = `msg-${Date.now()}`;
      await setDoc(doc(db, 'bookingRequests', requestId, 'messages', msgId), {
        senderRole: 'client',
        senderUid: params.clientUid,
        senderName: clampStr(params.fullName, 120),
        messageType: 'inquiry',
        body: clampStr(
          params.initialMessage?.trim() ||
            `Demande de réservation pour ${params.property.title} du ${params.checkIn} au ${params.checkOut} (${params.nights} nuits, ${params.guests} pers.).`,
          2500
        ),
        createdAt: serverTimestamp(),
      });
    }

    return requestId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeClientBookingRequests(
  uid: string,
  onData: (items: BookingRequest[]) => void
): () => void {
  const path = 'bookingRequests';
  const q = query(collection(db, path), where('clientUid', '==', uid), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      const rows = snap.docs.map((d) => ({ ...(d.data() as Omit<BookingRequest, 'id'>), id: d.id }));
      onData(rows);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeAllBookingRequestsAdmin(
  onData: (items: BookingRequest[]) => void
): () => void {
  const path = 'bookingRequests';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const rows = snap.docs.map((d) => ({ ...(d.data() as Omit<BookingRequest, 'id'>), id: d.id }));
      onData(rows);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeBookingMessages(
  requestId: string,
  onData: (msgs: BookingMessage[]) => void
): () => void {
  const path = `bookingRequests/${requestId}/messages`;
  const q = query(collection(db, path), orderBy('createdAt', 'asc'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const msgs = snap.docs.map((d) => ({ ...(d.data() as Omit<BookingMessage, 'id'>), id: d.id }));
      onData(msgs);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function sendBookingMessage(params: {
  requestId: string;
  senderRole: 'client' | 'admin';
  senderUid: string;
  senderName: string;
  messageType: MessageType;
  body: string;
}): Promise<void> {
  const msgId = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const path = `bookingRequests/${params.requestId}/messages/${msgId}`;
  try {
    await setDoc(doc(db, 'bookingRequests', params.requestId, 'messages', msgId), {
      senderRole: params.senderRole,
      senderUid: params.senderUid,
      senderName: clampStr(params.senderName, 120),
      messageType: params.messageType,
      body: clampStr(params.body, 2500),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function clientDeclareDepositSent(requestId: string): Promise<void> {
  const path = `bookingRequests/${requestId}`;
  try {
    await updateDoc(doc(db, 'bookingRequests', requestId), {
      status: 'deposit_sent_by_client',
      depositStatus: 'client_declared',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminUpdateBookingRequest(params: {
  requestId: string;
  status: BookingStatus;
  depositStatus: 'pending' | 'terms_sent' | 'client_declared' | 'owner_confirmed';
  balanceStatus: 'pending' | 'settled';
  paymentInstructions?: string;
}): Promise<void> {
  const path = `bookingRequests/${params.requestId}`;
  try {
    await updateDoc(doc(db, 'bookingRequests', params.requestId), {
      status: params.status,
      depositStatus: params.depositStatus,
      balanceStatus: params.balanceStatus,
      ...(params.paymentInstructions !== undefined
        ? { paymentInstructions: clampStr(params.paymentInstructions, 1500) }
        : {}),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createSearchInquiry(params: {
  clientUid: string | null;
  fullName: string;
  email: string;
  phone?: string;
  country: CountryCode | 'ANY';
  city?: string;
  budgetMax?: number;
  notes: string;
}): Promise<string> {
  const inquiryId = `inq-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const path = `searchInquiries/${inquiryId}`;
  try {
    await setDoc(doc(db, 'searchInquiries', inquiryId), {
      clientUid: params.clientUid ?? '',
      fullName: clampStr(params.fullName, 120),
      email: clampStr(params.email, 160),
      ...(params.phone ? { phone: clampStr(params.phone, 40) } : {}),
      country: params.country,
      ...(params.city ? { city: clampStr(params.city, 80) } : {}),
      ...(params.budgetMax && params.budgetMax > 0 ? { budgetMax: Number(params.budgetMax) } : {}),
      notes: clampStr(params.notes, 2000),
      status: 'new',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return inquiryId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchClientInquiries(uid: string): Promise<SearchInquiry[]> {
  const path = 'searchInquiries';
  try {
    const q = query(collection(db, path), where('clientUid', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<SearchInquiry, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllSearchInquiriesAdmin(): Promise<SearchInquiry[]> {
  const path = 'searchInquiries';
  try {
    const snap = await getDocs(query(collection(db, path), orderBy('createdAt', 'desc'), limit(100)));
    return snap.docs.map((d) => ({ ...(d.data() as Omit<SearchInquiry, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function replySearchInquiryAdmin(
  inquiryId: string,
  adminReply: string,
  status: 'in_progress' | 'answered'
): Promise<void> {
  const path = `searchInquiries/${inquiryId}`;
  try {
    await updateDoc(doc(db, 'searchInquiries', inquiryId), {
      adminReply: clampStr(adminReply, 2000),
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchImportFeedsAdmin(): Promise<ImportPartnerFeed[]> {
  const path = 'importFeeds';
  try {
    const snap = await getDocs(query(collection(db, path), limit(50)));
    return snap.docs.map((d) => ({ ...(d.data() as Omit<ImportPartnerFeed, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveImportFeedAdmin(feed: ImportPartnerFeed): Promise<void> {
  const safeId = sanitizeDocId(feed.id);
  const path = `importFeeds/${safeId}`;
  try {
    await setDoc(doc(db, 'importFeeds', safeId), {
      portalName: clampStr(feed.portalName, 60),
      country: feed.country,
      integrationMode: feed.integrationMode,
      agreementRef: clampStr(feed.agreementRef, 100),
      ...(feed.writtenAuthorizationRef
        ? { writtenAuthorizationRef: clampStr(feed.writtenAuthorizationRef, 160) }
        : {}),
      ...(feed.feedEndpoint ? { feedEndpoint: clampStr(feed.feedEndpoint, 400) } : {}),
      autoSyncEnabled: Boolean(feed.autoSyncEnabled),
      syncIntervalHours: Math.min(168, Math.max(1, Number(feed.syncIntervalHours) || 24)),
      diffusionAuthorized: Boolean(feed.diffusionAuthorized),
      importedCount: Math.max(0, Number(feed.importedCount) || 0),
      lastSyncAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function publishImportedBatchAdmin(
  candidates: ParsedImportCandidate[],
  feed: ImportPartnerFeed
): Promise<number> {
  const path = 'properties';
  if (candidates.length === 0) return 0;
  try {
    const batch = writeBatch(db);
    for (const item of candidates.slice(0, 20)) {
      const safeId = sanitizeDocId(item.property.id);
      const { id: _id, ...rest } = item.property;
      const surfaceNum = Number(rest.surfaceArea);
      const activeRightsMode =
        rest.rightsMode === 'synthesize_from_authorized'
          ? 'synthesize_from_authorized'
          : 'reproduce_original';
      batch.set(doc(db, 'properties', safeId), {
        title: clampStr(rest.title, 140),
        description: clampStr(rest.description, 3000),
        country: rest.country,
        city: clampStr(rest.city, 80),
        neighborhood: clampStr(rest.neighborhood, 100),
        addressAuthorized: Boolean(rest.addressAuthorized),
        ...(rest.addressAuthorized && rest.address ? { address: clampStr(rest.address, 200) } : {}),
        propertyType: rest.propertyType,
        furnished: Boolean(rest.furnished),
        bedrooms: Math.max(0, Math.min(30, Number(rest.bedrooms) || 0)),
        ...(Number.isFinite(surfaceNum) && surfaceNum > 0
          ? { surfaceArea: Math.max(1, Math.min(10000, Math.round(surfaceNum))) }
          : {}),
        maxGuests: Math.max(1, Math.min(40, Number(rest.maxGuests) || 1)),
        pricePerNight: Math.max(10, Math.min(50000, Number(rest.pricePerNight) || 100)),
        ...(rest.pricePerWeek ? { pricePerWeek: Number(rest.pricePerWeek) } : {}),
        ...(rest.pricePerMonth ? { pricePerMonth: Number(rest.pricePerMonth) } : {}),
        extraFees: 0,
        depositPercent: Math.max(0, Math.min(100, Number(rest.depositPercent) || 0)),
        minNights: 1,
        maxNights: Math.max(1, Math.min(1095, Number(rest.maxNights) || 365)),
        amenities: (rest.amenities || []).slice(0, 20).map((a) => clampStr(a, 60)).filter(Boolean),
        rentalConditions: clampStr(rest.rentalConditions, 1500),
        cancellationPolicy: clampStr(rest.cancellationPolicy, 1000),
        availabilityStatus: rest.availabilityStatus,
        ...(rest.availableFrom ? { availableFrom: clampStr(rest.availableFrom, 20) } : {}),
        ...(rest.availableTo ? { availableTo: clampStr(rest.availableTo, 20) } : {}),
        photos: (rest.photos || []).slice(0, 10).map((p) => clampStr(p, 300)).filter(Boolean),
        sourcePortal: clampStr(feed.portalName, 60),
        sourceReference: clampStr(rest.sourceReference || item.externalRef, 100),
        ...(rest.sourceUrl && rest.sourceUrl.startsWith('https://')
          ? { sourceUrl: clampStr(rest.sourceUrl, 300) }
          : {}),
        rightsMode: activeRightsMode,
        broadcastAuthorized: true,
        verified: true,
        featured: Boolean(rest.featured),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      batch.set(doc(db, 'propertyInternalNotes', safeId), {
        ownerContactInternal: clampStr(item.ownerContactInternal, 500),
        commissionTerms: clampStr(`Accord syndication ${feed.agreementRef}`, 500),
        verificationNotes: clampStr(
          `Importé (${item.detectedFormat}) · Droits texte : ${activeRightsMode} · Réf. ${
            rest.sourceReference || item.externalRef
          } · Autorisation écrite : ${feed.writtenAuthorizationRef || feed.agreementRef}`,
          1500
        ),
        updatedAt: serverTimestamp(),
      });
    }

    const safeFeedId = sanitizeDocId(feed.id);
    batch.set(doc(db, 'importFeeds', safeFeedId), {
      portalName: clampStr(feed.portalName, 60),
      country: feed.country,
      integrationMode: feed.integrationMode,
      agreementRef: clampStr(feed.agreementRef, 100),
      ...(feed.writtenAuthorizationRef
        ? { writtenAuthorizationRef: clampStr(feed.writtenAuthorizationRef, 160) }
        : {}),
      ...(feed.feedEndpoint ? { feedEndpoint: clampStr(feed.feedEndpoint, 400) } : {}),
      autoSyncEnabled: Boolean(feed.autoSyncEnabled),
      syncIntervalHours: Math.min(168, Math.max(1, Number(feed.syncIntervalHours) || 24)),
      diffusionAuthorized: Boolean(feed.diffusionAuthorized),
      importedCount: Math.max(0, Number(feed.importedCount) || 0) + candidates.slice(0, 20).length,
      lastSyncAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
    return candidates.slice(0, 20).length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
