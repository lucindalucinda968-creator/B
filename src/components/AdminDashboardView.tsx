import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Database,
  Download,
  ImagePlus,
  Link2,
  Lock,
  Plus,
  Send,
  Shield,
  Sparkles,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { auth } from '../firebase';
import {
  AvailabilityStatus,
  BookingMessage,
  BookingRequest,
  BookingStatus,
  ClientProfile,
  CountryCode,
  ImportPartnerFeed,
  MessageType,
  Property,
  PropertyType,
  RightsMode,
  SearchInquiry,
} from '../types/rentoria';
import {
  IMAGE_ASSETS,
  SEED_PROPERTIES,
  TranslationDictionary,
} from '../i18n/translations';
import { GENERATED_APARTMENTS } from '../data/generatedCatalog';
import {
  adminUpdateBookingRequest,
  deletePropertyAdmin,
  fetchAllClientsAdmin,
  fetchAllPropertiesAdmin,
  fetchAllSearchInquiriesAdmin,
  fetchImportFeedsAdmin,
  fetchPropertyInternalNoteAdmin,
  replySearchInquiryAdmin,
  savePropertyAdmin,
  savePropertyInternalNoteAdmin,
  seedInitialCatalogAdmin,
  sendBookingMessage,
  subscribeAllBookingRequestsAdmin,
  subscribeBookingMessages,
} from '../services/firestoreService';
import { formatEuro } from '../utils/calculations';
import { AdminImportsWorkspace } from './AdminImportsWorkspace';

interface AdminDashboardViewProps {
  t: TranslationDictionary;
  user: { uid: string; email: string | null; displayName: string | null } | null;
  isAdmin: boolean;
  onCatalogMutated: () => void;
  onSignIn?: () => void;
  initialEditProperty?: Property | null;
  onConsumeInitialEdit?: () => void;
}

async function compressImageToDataUrl(file: File): Promise<string> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Impossible de lire le fichier image.'));
    reader.readAsDataURL(file);
  });

  if (file.size <= 750 * 1024 && (file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/webp')) {
    return rawDataUrl;
  }

  return await new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1600;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const scale = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawDataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', 0.86));
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}

const PHOTO_PRESETS = [
  { label: 'Paris Haussmannien', url: IMAGE_ASSETS.heroParis },
  { label: 'Villa Provence', url: IMAGE_ASSETS.villaProvence },
  { label: 'Loft Berlin Mitte', url: IMAGE_ASSETS.loftBerlin },
  { label: 'Appartement Milan Brera', url: IMAGE_ASSETS.apartmentMilan },
  { label: 'Penthouse Barcelone', url: IMAGE_ASSETS.penthouseBarcelona },
  { label: 'Suite Européenne', url: IMAGE_ASSETS.suiteInterior },
  { label: 'Appartement Lyon', url: IMAGE_ASSETS.aptLyon },
  { label: 'Appartement Nice Riviera', url: IMAGE_ASSETS.aptNice },
  { label: 'Appartement Munich', url: IMAGE_ASSETS.aptMunich },
  { label: 'Appartement Rome', url: IMAGE_ASSETS.aptRome },
  { label: 'Appartement Madrid', url: IMAGE_ASSETS.aptMadrid },
  { label: 'Cuisine Européenne', url: IMAGE_ASSETS.aptKitchen },
  { label: 'Appartement Bordeaux', url: IMAGE_ASSETS.aptBordeaux },
  { label: 'Appartement Marseille Mer', url: IMAGE_ASSETS.aptMarseille },
  { label: 'Loft Hambourg Canal', url: IMAGE_ASSETS.aptHamburg },
  { label: 'Appartement Florence', url: IMAGE_ASSETS.aptFlorence },
  { label: 'Palazzo Venise Canal', url: IMAGE_ASSETS.aptVenice },
  { label: 'Appartement Séville', url: IMAGE_ASSETS.aptSeville },
];

function createEmptyPropertyForm(): Omit<Property, 'createdAt' | 'updatedAt'> {
  return {
    id: `prop-${Date.now()}`,
    title: '',
    description: '',
    country: 'FR',
    city: '',
    neighborhood: '',
    addressAuthorized: false,
    address: '',
    propertyType: 'apartment',
    furnished: true,
    bedrooms: 2,
    surfaceArea: 80,
    maxGuests: 4,
    pricePerNight: 180,
    pricePerWeek: 1150,
    pricePerMonth: 4200,
    extraFees: 0,
    depositPercent: 50,
    minNights: 1,
    maxNights: 180,
    amenities: ['Fibre optique', 'Cuisine équipée', 'Climatisation'],
    rentalConditions: 'Séjour calme, remise des clés coordonnée par RENTORIA.',
    cancellationPolicy: 'Annulation sans frais jusqu’à 14 jours avant l’arrivée.',
    availabilityStatus: 'available',
    availableFrom: '2026-12-15',
    availableTo: '2027-12-31',
    photos: [IMAGE_ASSETS.heroParis, IMAGE_ASSETS.suiteInterior],
    sourcePortal: 'RENTORIA Direct',
    sourceReference: '',
    sourceUrl: '',
    rightsMode: 'reproduce_original',
    broadcastAuthorized: true,
    verified: true,
    featured: false,
  };
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  t,
  user,
  isAdmin,
  onCatalogMutated,
  onSignIn,
  initialEditProperty,
  onConsumeInitialEdit,
}) => {
  const [tab, setTab] = useState<
    'stats' | 'properties' | 'inbox' | 'imports' | 'clients' | 'compliance'
  >('inbox');
  const [properties, setProperties] = useState<Property[]>([]);
  const [bookings, setBookings] = useState<BookingRequest[]>([]);
  const [inquiries, setInquiries] = useState<SearchInquiry[]>([]);
  const [clients, setClients] = useState<ClientProfile[]>([]);
  const [feeds, setFeeds] = useState<ImportPartnerFeed[]>([]);

  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);
  const [messages, setMessages] = useState<BookingMessage[]>([]);
  const [replyBody, setReplyBody] = useState('');
  const [replyType, setReplyType] = useState<MessageType>('reply');
  const [paymentInstructions, setPaymentInstructions] = useState('');
  const [editStatus, setEditStatus] = useState<BookingStatus>('pending_verification');
  const [editDepositStatus, setEditDepositStatus] = useState<
    'pending' | 'terms_sent' | 'client_declared' | 'owner_confirmed'
  >('pending');
  const [editBalanceStatus, setEditBalanceStatus] = useState<'pending' | 'settled'>('pending');

  // Property Editor State
  const [editingProperty, setEditingProperty] = useState<Omit<
    Property,
    'createdAt' | 'updatedAt'
  > | null>(null);
  const [isNewProperty, setIsNewProperty] = useState(false);
  const [internalOwnerNote, setInternalOwnerNote] = useState('');
  const [internalCommission, setInternalCommission] = useState('');
  const [internalVerifNotes, setInternalVerifNotes] = useState('');
  const [amenitiesText, setAmenitiesText] = useState('');
  const [statusBanner, setStatusBanner] = useState('');
  const [customPhotoUrl, setCustomPhotoUrl] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoUploadError, setPhotoUploadError] = useState('');
  const [showPresetBank, setShowPresetBank] = useState(false);
  const [savingProperty, setSavingProperty] = useState(false);
  const [propertyFormError, setPropertyFormError] = useState('');
  const [draftingDescription, setDraftingDescription] = useState(false);

  // Admin Properties table filters & pagination
  const [propCountryFilter, setPropCountryFilter] = useState<CountryCode | 'ANY'>('ANY');
  const [propSearch, setPropSearch] = useState('');
  const [propPage, setPropPage] = useState(1);

  // Inquiry Reply State
  const [inquiryReplies, setInquiryReplies] = useState<Record<string, string>>({});

  const mergedProperties = useMemo(() => {
    const byId = new Map<string, Property>();
    for (const p of SEED_PROPERTIES as Property[]) byId.set(p.id, p);
    for (const p of GENERATED_APARTMENTS) byId.set(p.id, p);
    const customFirst: Property[] = [];
    for (const p of properties) {
      if (!byId.has(p.id)) {
        customFirst.push(p);
      }
      byId.set(p.id, p);
    }
    return [...customFirst, ...Array.from(byId.values())];
  }, [properties]);

  const filteredAdminProperties = useMemo(() => {
    const needle = propSearch.trim().toLowerCase();
    return mergedProperties.filter((p) => {
      if (propCountryFilter !== 'ANY' && p.country !== propCountryFilter) return false;
      if (needle) {
        const hay = `${p.title} ${p.city} ${p.neighborhood} ${p.sourcePortal}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [mergedProperties, propCountryFilter, propSearch]);

  const ADMIN_PAGE_SIZE = 25;
  const adminTotalPages = Math.max(1, Math.ceil(filteredAdminProperties.length / ADMIN_PAGE_SIZE));
  const safeAdminPage = Math.min(propPage, adminTotalPages);
  const paginatedAdminProperties = filteredAdminProperties.slice(
    (safeAdminPage - 1) * ADMIN_PAGE_SIZE,
    safeAdminPage * ADMIN_PAGE_SIZE
  );

  const loadAdminData = async () => {
    const [propsList, inqList, clientList, feedList] = await Promise.all([
      fetchAllPropertiesAdmin(),
      fetchAllSearchInquiriesAdmin(),
      fetchAllClientsAdmin(),
      fetchImportFeedsAdmin(),
    ]);
    setProperties(propsList);
    setInquiries(inqList);
    setClients(clientList);
    setFeeds(feedList);
  };

  useEffect(() => {
    if (!user || !isAdmin) return;
    void loadAdminData();
    const unsub = subscribeAllBookingRequestsAdmin((rows) => {
      setBookings(rows);
      if (rows.length > 0 && !selectedBookingId) {
        setSelectedBookingId(rows[0].id);
      }
    });
    return unsub;
  }, [user, isAdmin]);

  const selectedBooking = bookings.find((b) => b.id === selectedBookingId) || null;

  useEffect(() => {
    if (!selectedBooking) {
      setMessages([]);
      return;
    }
    setEditStatus(selectedBooking.status);
    setEditDepositStatus(selectedBooking.depositStatus);
    setEditBalanceStatus(selectedBooking.balanceStatus);
    setPaymentInstructions(selectedBooking.paymentInstructions || '');
    const unsub = subscribeBookingMessages(selectedBooking.id, setMessages);
    return unsub;
  }, [selectedBookingId, selectedBooking?.status]);

  if (!user || !isAdmin) {
    return (
      <div className="max-w-[780px] mx-auto px-6 py-20">
        <div className="bg-white border border-[#E2E6EE] p-10 text-center space-y-5">
          <Lock className="w-8 h-8 text-[#0B1C36] mx-auto" />
          <h1 className="font-editorial text-3xl font-semibold text-[#0B1C36]">
            {t.admin.title}
          </h1>
          <p className="text-sm text-slate-600">{t.admin.accessDenied}</p>
          {!user && onSignIn && (
            <button
              type="button"
              onClick={onSignIn}
              className="px-6 py-3 bg-[#0B1C36] hover:bg-[#13294B] text-white text-xs font-semibold tracking-wide cursor-pointer"
            >
              Se connecter en tant qu’administrateur (Google)
            </button>
          )}
        </div>
      </div>
    );
  }

  const handleSeedCatalog = async () => {
    const count = await seedInitialCatalogAdmin();
    setStatusBanner(
      count > 0
        ? `${count} logements vérifiés et flux partenaires publiés dans Firestore.`
        : 'Le catalogue contient déjà des annonces publiées.'
    );
    await loadAdminData();
    onCatalogMutated();
  };

  const openPropertyEditor = async (prop?: Property) => {
    setPhotoUploadError('');
    setPropertyFormError('');
    setCustomPhotoUrl('');
    setShowPresetBank(false);
    if (prop) {
      setTab('properties');
      setEditingProperty({ ...prop, extraFees: 0 });
      setIsNewProperty(!properties.some((fp) => fp.id === prop.id));
      setAmenitiesText(prop.amenities.join(', '));
      try {
        const note = await fetchPropertyInternalNoteAdmin(prop.id);
        setInternalOwnerNote(note?.ownerContactInternal || '');
        setInternalCommission(note?.commissionTerms || '');
        setInternalVerifNotes(note?.verificationNotes || '');
      } catch {
        setInternalOwnerNote('');
        setInternalCommission('');
        setInternalVerifNotes('');
      }
    } else {
      const fresh = createEmptyPropertyForm();
      setTab('properties');
      setEditingProperty(fresh);
      setIsNewProperty(true);
      setAmenitiesText(fresh.amenities.join(', '));
      setInternalOwnerNote('');
      setInternalCommission('15 % sur montant total');
      setInternalVerifNotes('Mandat / autorisation de diffusion vérifié.');
    }
  };

  useEffect(() => {
    if (user && isAdmin && initialEditProperty) {
      void openPropertyEditor(initialEditProperty);
      onConsumeInitialEdit?.();
    }
  }, [user, isAdmin, initialEditProperty]);

  const handleUploadLocalPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0 || !editingProperty) return;
    setPhotoUploadError('');
    setUploadingPhoto(true);
    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) {
        throw new Error('Reconnectez-vous en tant qu’administrateur pour téléverser des photos.');
      }

      const remainingSlots = Math.max(0, 10 - editingProperty.photos.length);
      if (remainingSlots === 0) {
        throw new Error('Maximum de 10 photographies par appartement atteint.');
      }

      const files = Array.from(fileList).slice(0, remainingSlots);
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const dataUrl = await compressImageToDataUrl(file);
        const res = await fetch('/api/uploads/photo', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ dataUrl }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || `Échec du téléversement pour ${file.name}.`);
        }
        if (data.url) {
          uploadedUrls.push(String(data.url));
        }
      }

      if (uploadedUrls.length > 0) {
        setEditingProperty((prev) =>
          prev
            ? {
                ...prev,
                photos: [...prev.photos, ...uploadedUrls].slice(0, 10),
              }
            : null
        );
      }
    } catch (err) {
      setPhotoUploadError(err instanceof Error ? err.message : 'Erreur lors du téléversement.');
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const handleAddCustomPhotoUrl = () => {
    if (!editingProperty) return;
    setPhotoUploadError('');
    const url = customPhotoUrl.trim();
    if (!url) return;
    if (!url.startsWith('https://') && !url.startsWith('/')) {
      setPhotoUploadError('Veuillez saisir un lien HTTPS valide (https://...) ou un chemin local.');
      return;
    }
    if (url.length > 300) {
      setPhotoUploadError('Le lien de la photographie est trop long (max 300 caractères).');
      return;
    }
    if (editingProperty.photos.length >= 10) {
      setPhotoUploadError('Maximum de 10 photographies par appartement.');
      return;
    }
    if (!editingProperty.photos.includes(url)) {
      setEditingProperty({
        ...editingProperty,
        photos: [...editingProperty.photos, url],
      });
    }
    setCustomPhotoUrl('');
  };

  const handleMovePhoto = (idx: number, direction: 'up' | 'down' | 'cover') => {
    if (!editingProperty) return;
    const list = [...editingProperty.photos];
    if (direction === 'cover' && idx > 0) {
      const [picked] = list.splice(idx, 1);
      list.unshift(picked);
    } else if (direction === 'up' && idx > 0) {
      [list[idx - 1], list[idx]] = [list[idx], list[idx - 1]];
    } else if (direction === 'down' && idx < list.length - 1) {
      [list[idx], list[idx + 1]] = [list[idx + 1], list[idx]];
    }
    setEditingProperty({ ...editingProperty, photos: list });
  };

  const handleRemovePhoto = (idx: number) => {
    if (!editingProperty) return;
    if (editingProperty.photos.length <= 1) {
      setPhotoUploadError('Ajoutez une autre photo avant de retirer la dernière image.');
      return;
    }
    setEditingProperty({
      ...editingProperty,
      photos: editingProperty.photos.filter((_, i) => i !== idx),
    });
  };

  const handleDraftDescription = async () => {
    if (!editingProperty) return;
    setDraftingDescription(true);
    setPropertyFormError('');
    try {
      const res = await fetch('/api/imports/synthesize-description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          property: {
            ...editingProperty,
            amenities: amenitiesText
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean),
          },
        }),
      });
      const data = await res.json();
      if (res.ok && data.description) {
        setEditingProperty({
          ...editingProperty,
          description: String(data.description),
        });
      }
    } finally {
      setDraftingDescription(false);
    }
  };

  const handleSaveProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProperty) return;
    setPropertyFormError('');

    if (editingProperty.photos.length === 0) {
      setPropertyFormError('Ajoutez au moins une photographie pour cet appartement.');
      return;
    }
    if (editingProperty.description.trim().length < 10) {
      setPropertyFormError('La description doit contenir au moins 10 caractères.');
      return;
    }

    setSavingProperty(true);
    try {
      const updated: Omit<Property, 'createdAt' | 'updatedAt'> = {
        ...editingProperty,
        amenities: amenitiesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      await savePropertyAdmin(updated, isNewProperty);
      await savePropertyInternalNoteAdmin({
        propertyId: updated.id,
        ownerContactInternal: internalOwnerNote || 'Dossier interne en cours',
        commissionTerms: internalCommission || 'Conditions standards RENTORIA',
        verificationNotes: internalVerifNotes || 'Vérifié par administrateur',
      });
      setEditingProperty(null);
      setStatusBanner(`Logement « ${updated.title} » enregistré avec succès (photos et description mises à jour).`);
      await loadAdminData();
      onCatalogMutated();
    } catch (err) {
      setPropertyFormError(
        err instanceof Error ? err.message : 'Erreur lors de l’enregistrement du logement.'
      );
    } finally {
      setSavingProperty(false);
    }
  };

  const handleDeleteProperty = async (id: string) => {
    await deletePropertyAdmin(id);
    setStatusBanner('Logement supprimé du catalogue.');
    await loadAdminData();
    onCatalogMutated();
  };

  const handleSaveBookingStatus = async () => {
    if (!selectedBooking) return;
    await adminUpdateBookingRequest({
      requestId: selectedBooking.id,
      status: editStatus,
      depositStatus: editDepositStatus,
      balanceStatus: editBalanceStatus,
      paymentInstructions,
    });
    setStatusBanner(`Dossier ${selectedBooking.id} mis à jour.`);
  };

  const handleSendAdminReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBooking || !replyBody.trim()) return;
    await sendBookingMessage({
      requestId: selectedBooking.id,
      senderRole: 'admin',
      senderUid: user.uid,
      senderName: 'RENTORIA Administration',
      messageType: replyType,
      body: replyBody.trim(),
    });
    setReplyBody('');
  };

  const handleExportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      platform: 'RENTORIA',
      counts: {
        properties: properties.length,
        bookingRequests: bookings.length,
        searchInquiries: inquiries.length,
        clients: clients.length,
        importFeeds: feeds.length,
      },
      properties,
      bookingRequests: bookings,
      searchInquiries: inquiries,
      clients,
      importFeeds: feeds,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rentoria-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const totalVolume = bookings.reduce((acc, b) => acc + (b.totalPrice || 0), 0);
  const confirmedCount = bookings.filter(
    (b) => b.status === 'confirmed' || b.status === 'balance_settled'
  ).length;

  return (
    <div className="max-w-[1320px] mx-auto px-6 py-10 space-y-8">
      <div className="border-b border-[#E2E6EE] pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#9E7B26] uppercase tracking-wider mb-1">
            RENTORIA · Console Interne Sécurisée
          </p>
          <h1 className="font-editorial text-4xl font-semibold text-[#0B1C36]">
            {t.admin.title}
          </h1>
          <p className="text-sm text-slate-600 mt-1">{t.admin.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {properties.length === 0 && (
            <button
              type="button"
              onClick={handleSeedCatalog}
              className="px-4 py-2.5 bg-[#B8933A] text-white text-xs font-semibold inline-flex items-center gap-2 hover:bg-[#9E7B26] cursor-pointer"
            >
              <Database className="w-4 h-4" />
              <span>{t.admin.seedButton}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => openPropertyEditor()}
            className="px-4 py-2.5 bg-[#0B1C36] text-white text-xs font-semibold inline-flex items-center gap-2 hover:bg-[#13294B] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t.admin.addProperty}</span>
          </button>
        </div>
      </div>

      {statusBanner && (
        <div className="bg-[#F7F2E4] border border-[#CFAF5E] px-4 py-3 text-xs font-medium text-[#0B1C36] flex items-center justify-between">
          <span>{statusBanner}</span>
          <button type="button" onClick={() => setStatusBanner('')} className="underline ml-4 cursor-pointer">
            Fermer
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F1F3F7] border border-[#E2E6EE]">
        {(
          [
            ['inbox', `${t.admin.tabs.inbox} (${bookings.length})`],
            ['properties', `${t.admin.tabs.properties} (${mergedProperties.length})`],
            ['imports', t.admin.tabs.imports],
            ['clients', `${t.admin.tabs.clients} (${clients.length})`],
            ['stats', t.admin.tabs.stats],
            ['compliance', t.admin.tabs.compliance],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`px-4 py-2 text-xs font-semibold whitespace-nowrap cursor-pointer ${
              tab === key ? 'bg-white text-[#0B1C36] shadow-xs' : 'text-slate-600 hover:text-[#0B1C36]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TAB: STATS */}
      {tab === 'stats' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#E2E6EE] p-6">
              <p className="text-xs text-slate-500">Logements vérifiés</p>
              <p className="font-mono text-3xl font-semibold text-[#0B1C36] mt-2 tabular-nums">
                {mergedProperties.length}
              </p>
            </div>
            <div className="bg-white border border-[#E2E6EE] p-6">
              <p className="text-xs text-slate-500">Demandes de réservation</p>
              <p className="font-mono text-3xl font-semibold text-[#0B1C36] mt-2 tabular-nums">
                {bookings.length}
              </p>
            </div>
            <div className="bg-white border border-[#E2E6EE] p-6">
              <p className="text-xs text-slate-500">Réservations confirmées</p>
              <p className="font-mono text-3xl font-semibold text-[#9E7B26] mt-2 tabular-nums">
                {confirmedCount}
              </p>
            </div>
            <div className="bg-white border border-[#E2E6EE] p-6">
              <p className="text-xs text-slate-500">Volume brut des estimations</p>
              <p className="font-mono text-3xl font-semibold text-[#0B1C36] mt-2 tabular-nums">
                {formatEuro(totalVolume)}
              </p>
            </div>
          </div>

          <div className="bg-white border border-[#E2E6EE] p-6">
            <h2 className="font-editorial text-2xl font-semibold text-[#0B1C36] mb-4">
              Répartition par pays
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              {(['FR', 'DE', 'IT', 'ES'] as CountryCode[]).map((c) => {
                const count = mergedProperties.filter((p) => p.country === c).length;
                return (
                  <div key={c} className="p-4 bg-[#F8F9FB] border border-[#E2E6EE]">
                    <span className="text-xs text-slate-500">{t.countries[c]}</span>
                    <p className="font-mono text-2xl font-semibold text-[#0B1C36] mt-1 tabular-nums">
                      {count}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB: INBOX & RESERVATIONS */}
      {tab === 'inbox' && (
        <div className="space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4 space-y-2.5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Demandes de réservation ({bookings.length})
              </h2>
              {bookings.length === 0 ? (
                <div className="bg-white border border-[#E2E6EE] p-6 text-xs text-slate-500">
                  Aucune demande reçue pour le moment.
                </div>
              ) : (
                bookings.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedBookingId(b.id)}
                    className={`w-full text-left p-4 border cursor-pointer transition-colors ${
                      selectedBookingId === b.id
                        ? 'bg-[#0B1C36] text-white border-[#0B1C36]'
                        : 'bg-white text-[#0B1C36] border-[#E2E6EE] hover:bg-[#F8F9FB]'
                    }`}
                  >
                    <div className="flex justify-between text-xs font-mono opacity-80">
                      <span>{b.fullName}</span>
                      <span className="tabular-nums">{formatEuro(b.totalPrice)}</span>
                    </div>
                    <p className="font-semibold text-sm mt-1 truncate">{b.propertyTitle}</p>
                    <p className="text-xs opacity-75 mt-0.5 tabular-nums">
                      {b.checkIn} → {b.checkOut} ({b.nights} n.)
                    </p>
                    <p
                      className={`text-[11px] mt-2 font-medium ${
                        selectedBookingId === b.id ? 'text-[#CFAF5E]' : 'text-[#9E7B26]'
                      }`}
                    >
                      {t.statusLabels[b.status] || b.status}
                    </p>
                  </button>
                ))
              )}
            </div>

            <div className="lg:col-span-8">
              {selectedBooking ? (
                <div className="bg-white border border-[#E2E6EE] divide-y divide-[#E2E6EE]">
                  {/* Client & Stay Info */}
                  <div className="p-6 space-y-4">
                    <div className="flex flex-wrap justify-between gap-4">
                      <div>
                        <span className="font-mono text-xs text-slate-500">
                          {selectedBooking.id} · {selectedBooking.guestMode ? 'Sans compte' : 'Compte Client'}
                        </span>
                        <h3 className="font-editorial text-2xl font-semibold text-[#0B1C36]">
                          {selectedBooking.fullName}
                        </h3>
                        <p className="text-xs text-slate-600 font-mono">
                          {selectedBooking.email} · {selectedBooking.phone}
                        </p>
                      </div>
                      <div className="text-right font-mono text-xs space-y-1 tabular-nums">
                        <div>
                          Total : <strong className="text-sm">{formatEuro(selectedBooking.totalPrice)}</strong>
                        </div>
                        <div className="text-[#9E7B26]">
                          Acompte ({selectedBooking.depositPercent}%) :{' '}
                          <strong>{formatEuro(selectedBooking.depositAmount)}</strong>
                        </div>
                        <div>Solde : {formatEuro(selectedBooking.remainingBalance)}</div>
                      </div>
                    </div>

                    {selectedBooking.initialMessage && (
                      <div className="p-3 bg-[#F8F9FB] border border-[#E2E6EE] text-xs text-slate-700">
                        <strong>Message initial du client : </strong>
                        {selectedBooking.initialMessage}
                      </div>
                    )}

                    {/* Administrative Payment & Workflow Controls */}
                    <div className="bg-[#F8F9FB] border border-[#E2E6EE] p-4 space-y-3">
                      <p className="text-xs font-semibold text-[#0B1C36]">
                        Traitement administratif & suivi des paiements (sans détention des fonds)
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[11px] text-slate-600 mb-1">
                            Étape du dossier
                          </label>
                          <select
                            value={editStatus}
                            onChange={(e) => setEditStatus(e.target.value as BookingStatus)}
                            className="w-full h-9 px-2 text-xs border border-[#E2E6EE] bg-white"
                          >
                            {Object.entries(t.statusLabels).map(([k, label]) => (
                              <option key={k} value={k}>
                                {label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-600 mb-1">
                            Statut Acompte
                          </label>
                          <select
                            value={editDepositStatus}
                            onChange={(e) =>
                              setEditDepositStatus(
                                e.target.value as
                                  | 'pending'
                                  | 'terms_sent'
                                  | 'client_declared'
                                  | 'owner_confirmed'
                              )
                            }
                            className="w-full h-9 px-2 text-xs border border-[#E2E6EE] bg-white"
                          >
                            <option value="pending">En attente</option>
                            <option value="terms_sent">Modalités envoyées</option>
                            <option value="client_declared">Déclaré versé par le client</option>
                            <option value="owner_confirmed">Confirmé par le propriétaire</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-600 mb-1">
                            Statut Solde
                          </label>
                          <select
                            value={editBalanceStatus}
                            onChange={(e) =>
                              setEditBalanceStatus(e.target.value as 'pending' | 'settled')
                            }
                            className="w-full h-9 px-2 text-xs border border-[#E2E6EE] bg-white"
                          >
                            <option value="pending">À régler selon contrat</option>
                            <option value="settled">Solde réglé</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-600 mb-1">
                          Modalités de paiement transmises au client (IBAN du propriétaire / référence)
                        </label>
                        <textarea
                          rows={2}
                          value={paymentInstructions}
                          onChange={(e) => setPaymentInstructions(e.target.value)}
                          placeholder="Ex: Disponibilité confirmée par le propriétaire. Virement de l’acompte directement sur le compte du propriétaire IBAN FR76..."
                          className="w-full p-2.5 text-xs border border-[#E2E6EE] bg-white"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={handleSaveBookingStatus}
                        className="px-4 py-2 bg-[#0B1C36] text-white text-xs font-semibold hover:bg-[#13294B] cursor-pointer"
                      >
                        Mettre à jour le dossier et les modalités
                      </button>
                    </div>
                  </div>

                  {/* Centralized Conversation Thread */}
                  <div className="p-6 space-y-4">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Historique des conversations avec le client
                    </h4>
                    <div className="space-y-2.5 max-h-[300px] overflow-y-auto bg-[#F8F9FB] border border-[#E2E6EE] p-4">
                      {messages.length === 0 ? (
                        <p className="text-xs text-slate-500">
                          Aucun message échangé dans ce fil pour l’instant.
                        </p>
                      ) : (
                        messages.map((m) => (
                          <div
                            key={m.id}
                            className={`p-3 border text-xs ${
                              m.senderRole === 'admin'
                                ? 'bg-[#0B1C36] text-white border-[#0B1C36] ml-6'
                                : 'bg-white text-[#0B1C36] border-[#E2E6EE] mr-6'
                            }`}
                          >
                            <div className="flex justify-between text-[11px] opacity-75 mb-1">
                              <span className="font-semibold">{m.senderName}</span>
                              <span>{m.messageType}</span>
                            </div>
                            <p className="whitespace-pre-line">{m.body}</p>
                          </div>
                        ))
                      )}
                    </div>

                    {selectedBooking.guestMode ? (
                      <p className="text-xs text-slate-600 bg-[#F7F2E4] border border-[#CFAF5E] p-3">
                        Ce client a envoyé sa demande sans compte. Répondez-lui directement par e-mail à{' '}
                        <strong>{selectedBooking.email}</strong> (ou par téléphone au{' '}
                        <strong>{selectedBooking.phone}</strong>).
                      </p>
                    ) : (
                      <form onSubmit={handleSendAdminReply} className="space-y-2">
                        <div className="flex flex-wrap gap-2">
                          <select
                            value={replyType}
                            onChange={(e) => setReplyType(e.target.value as MessageType)}
                            className="h-10 px-3 text-xs border border-[#E2E6EE] bg-[#F8F9FB]"
                          >
                            <option value="reply">Réponse standard</option>
                            <option value="availability_confirmed">Disponibilité confirmée</option>
                            <option value="payment_terms">Modalités de paiement</option>
                            <option value="booking_confirmed">Confirmation de réservation</option>
                          </select>
                          <input
                            type="text"
                            value={replyBody}
                            onChange={(e) => setReplyBody(e.target.value)}
                            placeholder="Écrire au client..."
                            className="flex-1 h-10 px-3 text-sm border border-[#E2E6EE] bg-[#F8F9FB]"
                          />
                          <button
                            type="submit"
                            className="px-4 h-10 bg-[#B8933A] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#9E7B26] cursor-pointer"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>Envoyer</span>
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                </div>
              ) : (
                <div className="bg-white border border-[#E2E6EE] p-8 text-sm text-slate-500">
                  Sélectionnez une demande dans la liste pour consulter et traiter le dossier.
                </div>
              )}
            </div>
          </div>

          {/* Search Inquiries Inbox */}
          <div className="bg-white border border-[#E2E6EE] p-6 space-y-4">
            <h3 className="font-editorial text-2xl font-semibold text-[#0B1C36]">
              Demandes de recherche rapide ({inquiries.length})
            </h3>
            {inquiries.length === 0 ? (
              <p className="text-xs text-slate-500">Aucune demande de recherche rapide.</p>
            ) : (
              <div className="space-y-4">
                {inquiries.map((inq) => (
                  <div key={inq.id} className="p-4 border border-[#E2E6EE] bg-[#F8F9FB] space-y-2">
                    <div className="flex flex-wrap justify-between text-xs text-slate-600">
                      <span>
                        <strong>{inq.fullName}</strong> ({inq.email}) · {t.countries[inq.country]}{' '}
                        {inq.city ? `· ${inq.city}` : ''}
                      </span>
                      <span className="font-mono">{inq.status}</span>
                    </div>
                    <p className="text-sm text-[#0B1C36]">{inq.notes}</p>
                    <div className="flex gap-2 pt-2">
                      <input
                        type="text"
                        value={inquiryReplies[inq.id] ?? inq.adminReply ?? ''}
                        onChange={(e) =>
                          setInquiryReplies((prev) => ({ ...prev, [inq.id]: e.target.value }))
                        }
                        placeholder="Réponse de l’administrateur RENTORIA..."
                        className="flex-1 h-9 px-3 text-xs border border-[#E2E6EE] bg-white"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          const text = inquiryReplies[inq.id] ?? inq.adminReply ?? '';
                          if (!text.trim()) return;
                          await replySearchInquiryAdmin(inq.id, text, 'answered');
                          await loadAdminData();
                          setStatusBanner('Réponse enregistrée sur la demande de recherche.');
                        }}
                        className="px-4 h-9 bg-[#0B1C36] text-white text-xs font-semibold cursor-pointer"
                      >
                        Répondre
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB: PROPERTIES */}
      {tab === 'properties' && (
        <div className="space-y-6">
          {editingProperty && (
            <form
              onSubmit={handleSaveProperty}
              className="bg-white border border-[#0B1C36] p-8 space-y-6"
            >
              <div className="flex justify-between items-center border-b border-[#E2E6EE] pb-4">
                <h2 className="font-editorial text-2xl font-semibold text-[#0B1C36]">
                  {isNewProperty ? 'Nouveau logement vérifié' : `Modifier : ${editingProperty.title}`}
                </h2>
                <button
                  type="button"
                  onClick={() => setEditingProperty(null)}
                  className="text-xs text-slate-600 underline cursor-pointer"
                >
                  Annuler
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium mb-1">Titre de l’annonce</label>
                  <input
                    type="text"
                    required
                    value={editingProperty.title}
                    onChange={(e) =>
                      setEditingProperty({ ...editingProperty, title: e.target.value })
                    }
                    className="w-full h-10 px-3 text-sm border border-[#E2E6EE] bg-[#F8F9FB]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Pays</label>
                  <select
                    value={editingProperty.country}
                    onChange={(e) =>
                      setEditingProperty({
                        ...editingProperty,
                        country: e.target.value as CountryCode,
                      })
                    }
                    className="w-full h-10 px-3 text-sm border border-[#E2E6EE] bg-[#F8F9FB]"
                  >
                    <option value="FR">France</option>
                    <option value="DE">Allemagne</option>
                    <option value="IT">Italie</option>
                    <option value="ES">Espagne</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Ville</label>
                  <input
                    type="text"
                    required
                    value={editingProperty.city}
                    onChange={(e) =>
                      setEditingProperty({ ...editingProperty, city: e.target.value })
                    }
                    className="w-full h-10 px-3 text-sm border border-[#E2E6EE] bg-[#F8F9FB]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Quartier</label>
                  <input
                    type="text"
                    required
                    value={editingProperty.neighborhood}
                    onChange={(e) =>
                      setEditingProperty({ ...editingProperty, neighborhood: e.target.value })
                    }
                    className="w-full h-10 px-3 text-sm border border-[#E2E6EE] bg-[#F8F9FB]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Type de logement</label>
                  <select
                    value={editingProperty.propertyType}
                    onChange={(e) =>
                      setEditingProperty({
                        ...editingProperty,
                        propertyType: e.target.value as PropertyType,
                      })
                    }
                    className="w-full h-10 px-3 text-sm border border-[#E2E6EE] bg-[#F8F9FB]"
                  >
                    <option value="apartment">Appartement</option>
                    <option value="house">Maison</option>
                    <option value="studio">Studio</option>
                    <option value="villa">Villa</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Prix / nuit (€)</label>
                  <input
                    type="number"
                    required
                    value={editingProperty.pricePerNight}
                    onChange={(e) =>
                      setEditingProperty({
                        ...editingProperty,
                        pricePerNight: Number(e.target.value),
                      })
                    }
                    className="w-full h-10 px-3 text-sm font-mono border border-[#E2E6EE] bg-[#F8F9FB]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Acompte (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    required
                    value={editingProperty.depositPercent}
                    onChange={(e) =>
                      setEditingProperty({
                        ...editingProperty,
                        depositPercent: Number(e.target.value),
                      })
                    }
                    className="w-full h-10 px-3 text-sm font-mono border border-[#E2E6EE] bg-[#F8F9FB]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Superficie (m²)</label>
                  <input
                    type="number"
                    min={1}
                    max={10000}
                    value={editingProperty.surfaceArea || ''}
                    placeholder="Ex: 85"
                    onChange={(e) =>
                      setEditingProperty({
                        ...editingProperty,
                        surfaceArea: Number(e.target.value) || undefined,
                      })
                    }
                    className="w-full h-10 px-3 text-sm font-mono border border-[#E2E6EE] bg-[#F8F9FB]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Chambres</label>
                  <input
                    type="number"
                    required
                    value={editingProperty.bedrooms}
                    onChange={(e) =>
                      setEditingProperty({
                        ...editingProperty,
                        bedrooms: Number(e.target.value),
                      })
                    }
                    className="w-full h-10 px-3 text-sm font-mono border border-[#E2E6EE] bg-[#F8F9FB]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Max pers.</label>
                  <input
                    type="number"
                    required
                    value={editingProperty.maxGuests}
                    onChange={(e) =>
                      setEditingProperty({
                        ...editingProperty,
                        maxGuests: Number(e.target.value),
                      })
                    }
                    className="w-full h-10 px-3 text-sm font-mono border border-[#E2E6EE] bg-[#F8F9FB]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Nuits max.</label>
                  <input
                    type="number"
                    min={1}
                    max={1095}
                    required
                    value={editingProperty.maxNights}
                    onChange={(e) =>
                      setEditingProperty({
                        ...editingProperty,
                        maxNights: Math.max(1, Number(e.target.value) || 180),
                      })
                    }
                    className="w-full h-10 px-3 text-sm font-mono border border-[#E2E6EE] bg-[#F8F9FB]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <label className="block text-xs font-semibold text-[#0B1C36]">
                      Description complète de l’appartement ({editingProperty.description.length} / 3000)
                    </label>
                    <button
                      type="button"
                      disabled={draftingDescription}
                      onClick={() => void handleDraftDescription()}
                      className="px-2.5 py-1 text-[11px] border border-[#E2E6EE] bg-[#F8F9FB] text-[#0B1C36] inline-flex items-center gap-1 hover:bg-[#F1F3F7] cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3 text-[#9E7B26]" />
                      <span>{draftingDescription ? 'Rédaction...' : 'Proposer une ébauche'}</span>
                    </button>
                  </div>
                  <textarea
                    rows={6}
                    required
                    minLength={10}
                    maxLength={3000}
                    value={editingProperty.description}
                    onChange={(e) =>
                      setEditingProperty({ ...editingProperty, description: e.target.value })
                    }
                    placeholder="Décrivez librement l'appartement : pièces, luminosité, exposition, ambiance du quartier, prestations incluses..."
                    className="w-full p-3 text-sm border border-[#E2E6EE] bg-[#F8F9FB] text-[#0B1C36] leading-relaxed"
                  />
                </div>
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div>
                      <label className="block text-xs font-medium mb-1">Disponibilité</label>
                      <select
                        value={editingProperty.availabilityStatus}
                        onChange={(e) =>
                          setEditingProperty({
                            ...editingProperty,
                            availabilityStatus: e.target.value as AvailabilityStatus,
                          })
                        }
                        className="w-full h-10 px-2 text-xs border border-[#E2E6EE] bg-[#F8F9FB]"
                      >
                        <option value="available">Disponible</option>
                        <option value="limited">Disponibilité limitée</option>
                        <option value="unavailable">Indisponible</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Disponible du</label>
                      <input
                        type="date"
                        value={editingProperty.availableFrom || ''}
                        onChange={(e) =>
                          setEditingProperty({
                            ...editingProperty,
                            availableFrom: e.target.value || undefined,
                          })
                        }
                        className="w-full h-10 px-2 text-xs font-mono border border-[#E2E6EE] bg-[#F8F9FB]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Jusqu’au</label>
                      <input
                        type="date"
                        value={editingProperty.availableTo || ''}
                        onChange={(e) =>
                          setEditingProperty({
                            ...editingProperty,
                            availableTo: e.target.value || undefined,
                          })
                        }
                        className="w-full h-10 px-2 text-xs font-mono border border-[#E2E6EE] bg-[#F8F9FB]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      Équipements (séparés par des virgules)
                    </label>
                    <input
                      type="text"
                      value={amenitiesText}
                      onChange={(e) => setAmenitiesText(e.target.value)}
                      className="w-full h-10 px-3 text-sm border border-[#E2E6EE] bg-[#F8F9FB]"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-[#F8F9FB] border border-[#E2E6EE] p-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Source portail / partenaire</label>
                  <input
                    type="text"
                    required
                    maxLength={60}
                    value={editingProperty.sourcePortal}
                    onChange={(e) =>
                      setEditingProperty({ ...editingProperty, sourcePortal: e.target.value })
                    }
                    className="w-full h-9 px-3 text-xs border border-[#E2E6EE] bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Référence externe source</label>
                  <input
                    type="text"
                    maxLength={100}
                    value={editingProperty.sourceReference || ''}
                    placeholder="Ex: SL-2026-8841"
                    onChange={(e) =>
                      setEditingProperty({ ...editingProperty, sourceReference: e.target.value })
                    }
                    className="w-full h-9 px-3 text-xs font-mono border border-[#E2E6EE] bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">URL source (HTTPS)</label>
                  <input
                    type="url"
                    maxLength={300}
                    value={editingProperty.sourceUrl || ''}
                    placeholder="https://..."
                    onChange={(e) =>
                      setEditingProperty({ ...editingProperty, sourceUrl: e.target.value })
                    }
                    className="w-full h-9 px-3 text-xs font-mono border border-[#E2E6EE] bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Droits de texte</label>
                  <select
                    value={editingProperty.rightsMode || 'reproduce_original'}
                    onChange={(e) =>
                      setEditingProperty({
                        ...editingProperty,
                        rightsMode: e.target.value as RightsMode,
                      })
                    }
                    className="w-full h-9 px-2 text-xs border border-[#E2E6EE] bg-white"
                  >
                    <option value="reproduce_original">Texte d’origine autorisé</option>
                    <option value="synthesize_from_authorized">Description originale RENTORIA</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Conditions de location</label>
                  <textarea
                    rows={2}
                    required
                    value={editingProperty.rentalConditions}
                    onChange={(e) =>
                      setEditingProperty({
                        ...editingProperty,
                        rentalConditions: e.target.value,
                      })
                    }
                    className="w-full p-2.5 text-sm border border-[#E2E6EE] bg-[#F8F9FB]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Conditions d’annulation
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={editingProperty.cancellationPolicy}
                    onChange={(e) =>
                      setEditingProperty({
                        ...editingProperty,
                        cancellationPolicy: e.target.value,
                      })
                    }
                    className="w-full p-2.5 text-sm border border-[#E2E6EE] bg-[#F8F9FB]"
                  />
                </div>
              </div>

              {/* Custom Photos Upload & Gallery Manager */}
              <div className="border border-[#E2E6EE] bg-[#F8F9FB] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-[#0B1C36] flex items-center gap-2">
                      <ImagePlus className="w-4 h-4 text-[#9E7B26]" />
                      <span>
                        Photographies de l’appartement ({editingProperty.photos.length} / 10)
                      </span>
                    </h3>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      Téléversez vos propres photos depuis votre ordinateur ou téléphone, ajoutez un lien autorisé ou réorganisez l’ordre d’affichage.
                    </p>
                  </div>

                  <label className="px-4 py-2.5 bg-[#0B1C36] hover:bg-[#13294B] text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>
                      {uploadingPhoto
                        ? 'Envoi en cours...'
                        : 'Importer mes photos (JPG, PNG, WebP)'}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      disabled={uploadingPhoto}
                      onChange={(e) => void handleUploadLocalPhotos(e)}
                      className="sr-only"
                    />
                  </label>
                </div>

                {/* Add Photo via Authorized URL */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex-1 min-w-[220px] relative">
                    <Link2 className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={customPhotoUrl}
                      onChange={(e) => setCustomPhotoUrl(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddCustomPhotoUrl();
                        }
                      }}
                      placeholder="Ou collez l'URL d'une photo autorisée (https://...)"
                      className="w-full h-9 pl-8 pr-3 text-xs font-mono border border-[#E2E6EE] bg-white"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddCustomPhotoUrl}
                    className="px-3.5 h-9 border border-[#0B1C36] bg-white text-[#0B1C36] text-xs font-semibold hover:bg-[#F1F3F7] cursor-pointer"
                  >
                    Ajouter le lien
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowPresetBank((v) => !v)}
                    className="px-3.5 h-9 border border-[#E2E6EE] bg-white text-slate-700 text-xs hover:bg-[#F1F3F7] cursor-pointer"
                  >
                    {showPresetBank ? 'Masquer la photothèque' : 'Photothèque RENTORIA (18)'}
                  </button>
                </div>

                {photoUploadError && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2">
                    {photoUploadError}
                  </p>
                )}

                {/* Visual Photo Gallery Grid with Reorder & Remove */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  {editingProperty.photos.map((photoUrl, idx) => (
                    <div
                      key={`${photoUrl}-${idx}`}
                      className="bg-white border border-[#E2E6EE] flex flex-col"
                    >
                      <div className="aspect-[4/3] w-full bg-[#F1F3F7] overflow-hidden relative border-b border-[#E2E6EE]">
                        <img
                          src={photoUrl}
                          alt={`Vue ${idx + 1}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-2 flex items-center justify-between gap-1 text-[11px]">
                        <span className="font-mono font-semibold text-[#0B1C36]">
                          {idx === 0 ? 'Couverture' : `Photo ${idx + 1}`}
                        </span>
                        <div className="flex items-center gap-1">
                          {idx > 0 && (
                            <button
                              type="button"
                              title="Définir en photo de couverture"
                              onClick={() => handleMovePhoto(idx, 'cover')}
                              className="p-1 border border-[#E2E6EE] hover:bg-[#F8F9FB] text-[#9E7B26] cursor-pointer"
                            >
                              <Star className="w-3 h-3" />
                            </button>
                          )}
                          {idx > 0 && (
                            <button
                              type="button"
                              title="Déplacer avant"
                              onClick={() => handleMovePhoto(idx, 'up')}
                              className="p-1 border border-[#E2E6EE] hover:bg-[#F8F9FB] text-[#0B1C36] cursor-pointer"
                            >
                              <ArrowUp className="w-3 h-3" />
                            </button>
                          )}
                          {idx < editingProperty.photos.length - 1 && (
                            <button
                              type="button"
                              title="Déplacer après"
                              onClick={() => handleMovePhoto(idx, 'down')}
                              className="p-1 border border-[#E2E6EE] hover:bg-[#F8F9FB] text-[#0B1C36] cursor-pointer"
                            >
                              <ArrowDown className="w-3 h-3" />
                            </button>
                          )}
                          <button
                            type="button"
                            title="Retirer cette photo"
                            onClick={() => handleRemovePhoto(idx)}
                            className="p-1 border border-[#E2E6EE] hover:bg-red-50 text-red-700 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Optional RENTORIA Preset Gallery Bank */}
                {showPresetBank && (
                  <div className="pt-3 border-t border-[#E2E6EE] space-y-2">
                    <p className="text-[11px] font-medium text-slate-600">
                      Cliquez pour ajouter ou retirer un visuel de la banque RENTORIA :
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {PHOTO_PRESETS.map((preset) => {
                        const selected = editingProperty.photos.includes(preset.url);
                        return (
                          <button
                            key={preset.url}
                            type="button"
                            onClick={() => {
                              const next = selected
                                ? editingProperty.photos.filter((u) => u !== preset.url)
                                : [...editingProperty.photos, preset.url].slice(0, 10);
                              if (next.length > 0) {
                                setEditingProperty({ ...editingProperty, photos: next });
                              }
                            }}
                            className={`px-3 py-1.5 text-xs border cursor-pointer ${
                              selected
                                ? 'bg-[#0B1C36] text-white border-[#0B1C36]'
                                : 'bg-white text-[#0B1C36] border-[#E2E6EE]'
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {propertyFormError && (
                <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-700">
                  {propertyFormError}
                </div>
              )}

              {/* Toggles */}
              <div className="flex flex-wrap gap-6 text-xs pt-2 border-t border-[#E2E6EE]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProperty.furnished}
                    onChange={(e) =>
                      setEditingProperty({ ...editingProperty, furnished: e.target.checked })
                    }
                  />
                  <span>Logement meublé</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProperty.addressAuthorized}
                    onChange={(e) =>
                      setEditingProperty({
                        ...editingProperty,
                        addressAuthorized: e.target.checked,
                      })
                    }
                  />
                  <span>Publication adresse autorisée</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProperty.broadcastAuthorized}
                    onChange={(e) =>
                      setEditingProperty({
                        ...editingProperty,
                        broadcastAuthorized: e.target.checked,
                      })
                    }
                  />
                  <span>Droits de diffusion vérifiés</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProperty.featured}
                    onChange={(e) =>
                      setEditingProperty({ ...editingProperty, featured: e.target.checked })
                    }
                  />
                  <span>Mettre en avant sur l’accueil</span>
                </label>
              </div>

              {editingProperty.addressAuthorized && (
                <div>
                  <label className="block text-xs font-medium mb-1">Adresse complète autorisée</label>
                  <input
                    type="text"
                    value={editingProperty.address || ''}
                    onChange={(e) =>
                      setEditingProperty({ ...editingProperty, address: e.target.value })
                    }
                    className="w-full h-10 px-3 text-sm border border-[#E2E6EE] bg-[#F8F9FB]"
                  />
                </div>
              )}

              {/* Admin-Only Internal Owner Dossier */}
              <div className="bg-[#F8F9FB] border border-[#E2E6EE] p-4 space-y-3">
                <p className="text-xs font-semibold text-[#0B1C36]">
                  Dossier interne propriétaire (strictement confidentiel, jamais affiché aux clients)
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input
                    type="text"
                    placeholder="Contact interne propriétaire (tél / email)"
                    value={internalOwnerNote}
                    onChange={(e) => setInternalOwnerNote(e.target.value)}
                    className="h-9 px-3 text-xs border border-[#E2E6EE] bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Conditions commission RENTORIA"
                    value={internalCommission}
                    onChange={(e) => setInternalCommission(e.target.value)}
                    className="h-9 px-3 text-xs border border-[#E2E6EE] bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Notes de vérification mandat / portail"
                    value={internalVerifNotes}
                    onChange={(e) => setInternalVerifNotes(e.target.value)}
                    className="h-9 px-3 text-xs border border-[#E2E6EE] bg-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingProperty || uploadingPhoto}
                className="px-6 py-3 bg-[#0B1C36] text-white text-xs font-semibold hover:bg-[#13294B] disabled:opacity-50 cursor-pointer"
              >
                {savingProperty ? 'Enregistrement en cours...' : 'Enregistrer le logement et les photos'}
              </button>
            </form>
          )}

          {/* Filter & Pagination Toolbar */}
          <div className="bg-white border border-[#E2E6EE] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {(['ANY', 'FR', 'DE', 'IT', 'ES'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    setPropCountryFilter(code);
                    setPropPage(1);
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold border cursor-pointer ${
                    propCountryFilter === code
                      ? 'bg-[#0B1C36] text-white border-[#0B1C36]'
                      : 'bg-[#F8F9FB] text-[#0B1C36] border-[#E2E6EE]'
                  }`}
                >
                  {code === 'ANY' ? 'Tous' : t.countries[code]} (
                  {code === 'ANY'
                    ? mergedProperties.length
                    : mergedProperties.filter((p) => p.country === code).length}
                  )
                </button>
              ))}
            </div>

            <input
              type="text"
              value={propSearch}
              onChange={(e) => {
                setPropSearch(e.target.value);
                setPropPage(1);
              }}
              placeholder="Filtrer par ville, titre ou portail..."
              className="h-9 px-3 text-xs border border-[#E2E6EE] bg-[#F8F9FB] w-64"
            />
          </div>

          {/* Properties Table */}
          <div className="bg-white border border-[#E2E6EE] overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E2E6EE] bg-[#F8F9FB] text-slate-600">
                  <th className="py-3 px-4 font-semibold">Logement</th>
                  <th className="py-3 px-4 font-semibold">Pays / Ville</th>
                  <th className="py-3 px-4 font-semibold">Surface</th>
                  <th className="py-3 px-4 font-semibold">Source & Réf.</th>
                  <th className="py-3 px-4 font-semibold text-right">Nuitée</th>
                  <th className="py-3 px-4 font-semibold text-right">Acompte</th>
                  <th className="py-3 px-4 font-semibold">Statut</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E6EE]">
                {paginatedAdminProperties.map((p) => {
                  const isFirestoreStored = properties.some((fp) => fp.id === p.id);
                  return (
                    <tr key={p.id} className="hover:bg-[#F8F9FB]">
                      <td className="py-3 px-4 font-medium text-[#0B1C36]">{p.title}</td>
                      <td className="py-3 px-4 text-slate-600">
                        {t.countries[p.country]} · {p.city}
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-slate-600">
                        {p.surfaceArea ? `${p.surfaceArea} m²` : '—'}
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        <span className="font-medium text-[#0B1C36]">{p.sourcePortal}</span>
                        {p.sourceReference ? (
                          <span className="block font-mono text-[11px] text-slate-500">
                            {p.sourceReference}
                          </span>
                        ) : null}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">
                        {formatEuro(p.pricePerNight)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">
                        {p.depositPercent}%
                      </td>
                      <td className="py-3 px-4 text-[#9E7B26] font-medium">
                        {t.availability[p.availabilityStatus]}
                      </td>
                      <td className="py-3 px-4 text-right space-x-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openPropertyEditor(p)}
                          className="text-[#0B1C36] underline cursor-pointer"
                        >
                          Modifier
                        </button>
                        {isFirestoreStored && (
                          <button
                            type="button"
                            onClick={() => handleDeleteProperty(p.id)}
                            className="text-red-700 inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Admin Table Pagination */}
          {adminTotalPages > 1 && (
            <div className="flex items-center justify-between text-xs text-slate-600 bg-white border border-[#E2E6EE] px-4 py-3">
              <span className="font-mono tabular-nums">
                Page {safeAdminPage} / {adminTotalPages} · {filteredAdminProperties.length} biens
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safeAdminPage <= 1}
                  onClick={() => setPropPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 border border-[#E2E6EE] bg-[#F8F9FB] text-[#0B1C36] disabled:opacity-40 cursor-pointer"
                >
                  Précédent
                </button>
                <button
                  type="button"
                  disabled={safeAdminPage >= adminTotalPages}
                  onClick={() => setPropPage((p) => Math.min(adminTotalPages, p + 1))}
                  className="px-3 py-1.5 border border-[#E2E6EE] bg-[#F8F9FB] text-[#0B1C36] disabled:opacity-40 cursor-pointer"
                >
                  Suivant
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB: AUTHORIZED PORTAL IMPORTS */}
      {tab === 'imports' && (
        <AdminImportsWorkspace
          t={t}
          feeds={feeds}
          onRefreshData={loadAdminData}
          onCatalogMutated={onCatalogMutated}
          onStatusBanner={setStatusBanner}
        />
      )}

      {/* TAB: CLIENTS */}
      {tab === 'clients' && (
        <div className="bg-white border border-[#E2E6EE] overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E2E6EE] bg-[#F8F9FB] text-slate-600">
                <th className="py-3 px-4 font-semibold">Nom complet</th>
                <th className="py-3 px-4 font-semibold">E-mail</th>
                <th className="py-3 px-4 font-semibold">Téléphone</th>
                <th className="py-3 px-4 font-semibold">Pays</th>
                <th className="py-3 px-4 font-semibold">Langue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E6EE]">
              {clients.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 px-4 text-center text-slate-500">
                    Aucun compte client enregistré.
                  </td>
                </tr>
              ) : (
                clients.map((c) => (
                  <tr key={c.uid} className="hover:bg-[#F8F9FB]">
                    <td className="py-3 px-4 font-medium text-[#0B1C36]">{c.fullName}</td>
                    <td className="py-3 px-4 font-mono">{c.email}</td>
                    <td className="py-3 px-4 font-mono">{c.phone || '—'}</td>
                    <td className="py-3 px-4">{c.country || '—'}</td>
                    <td className="py-3 px-4 uppercase font-mono">{c.preferredLanguage}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB: SECURITY & BACKUPS */}
      {tab === 'compliance' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white border border-[#E2E6EE] p-6 space-y-4">
            <h2 className="font-editorial text-2xl font-semibold text-[#0B1C36] flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#9E7B26]" />
              <span>Sauvegardes & Exportation</span>
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Exportez à tout moment une sauvegarde complète des annonces vérifiées, demandes de réservation, comptes clients et journaux de flux partenaires.
            </p>
            <button
              type="button"
              onClick={handleExportBackup}
              className="px-5 py-3 bg-[#0B1C36] text-white text-xs font-semibold inline-flex items-center gap-2 hover:bg-[#13294B] cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{t.admin.exportBackup}</span>
            </button>
          </div>

          <div className="bg-white border border-[#E2E6EE] p-6 space-y-3">
            <h2 className="font-editorial text-2xl font-semibold text-[#0B1C36]">
              Contrôles de sécurité actifs
            </h2>
            <ul className="space-y-2 text-xs text-slate-700">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#9E7B26] shrink-0" />
                <span>Isolation stricte des données personnelles (PII) dans Firestore par compte vérifié.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#9E7B26] shrink-0" />
                <span>Séparation complète des notes internes propriétaires (collection admin uniquement).</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#9E7B26] shrink-0" />
                <span>Aucun espace propriétaire public ni messagerie directe client-propriétaire.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#9E7B26] shrink-0" />
                <span>Vérification obligatoire des droits de diffusion avant publication d’une annonce.</span>
              </li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
