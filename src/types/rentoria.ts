export type LanguageCode = 'fr' | 'en' | 'de' | 'it' | 'es';

export type CountryCode = 'FR' | 'DE' | 'IT' | 'ES';

export type PropertyType = 'apartment' | 'house' | 'studio' | 'villa';

export type AvailabilityStatus = 'available' | 'limited' | 'unavailable';

export type BookingStatus =
  | 'pending_verification'
  | 'checking_owner'
  | 'payment_terms_sent'
  | 'deposit_sent_by_client'
  | 'owner_confirmed_receipt'
  | 'confirmed'
  | 'balance_settled'
  | 'cancelled'
  | 'unavailable';

export type DepositStatus = 'pending' | 'terms_sent' | 'client_declared' | 'owner_confirmed';

export type BalanceStatus = 'pending' | 'settled';

export type MessageType =
  | 'inquiry'
  | 'reply'
  | 'payment_terms'
  | 'availability_confirmed'
  | 'booking_confirmed';

export type RightsMode = 'reproduce_original' | 'synthesize_from_authorized';

export interface Property {
  id: string;
  title: string;
  description: string;
  country: CountryCode;
  city: string;
  neighborhood: string;
  addressAuthorized: boolean;
  address?: string;
  propertyType: PropertyType;
  furnished: boolean;
  bedrooms: number;
  surfaceArea?: number;
  maxGuests: number;
  pricePerNight: number;
  pricePerWeek?: number;
  pricePerMonth?: number;
  extraFees: number;
  depositPercent: number;
  minNights: number;
  maxNights: number;
  amenities: string[];
  rentalConditions: string;
  cancellationPolicy: string;
  availabilityStatus: AvailabilityStatus;
  availableFrom?: string;
  availableTo?: string;
  photos: string[];
  sourcePortal: string;
  sourceReference?: string;
  sourceUrl?: string;
  rightsMode?: RightsMode;
  broadcastAuthorized: boolean;
  verified: boolean;
  featured: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PropertyInternalNote {
  propertyId: string;
  ownerContactInternal: string;
  commissionTerms: string;
  verificationNotes: string;
  updatedAt?: unknown;
}

export interface ClientProfile {
  uid: string;
  fullName: string;
  email: string;
  phone?: string;
  country?: string;
  preferredLanguage: LanguageCode;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BookingRequest {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyCountry: CountryCode;
  propertyCity: string;
  clientUid: string;
  guestMode: boolean;
  fullName: string;
  email: string;
  phone: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  pricePerNight: number;
  subtotal: number;
  extraFees: number;
  totalPrice: number;
  depositPercent: number;
  depositAmount: number;
  remainingBalance: number;
  initialMessage?: string;
  status: BookingStatus;
  depositStatus: DepositStatus;
  balanceStatus: BalanceStatus;
  paymentInstructions?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BookingMessage {
  id: string;
  senderRole: 'client' | 'admin';
  senderUid: string;
  senderName: string;
  messageType: MessageType;
  body: string;
  createdAt?: unknown;
}

export interface SearchInquiry {
  id: string;
  clientUid: string;
  fullName: string;
  email: string;
  phone?: string;
  country: CountryCode | 'ANY';
  city?: string;
  budgetMax?: number;
  notes: string;
  status: 'new' | 'in_progress' | 'answered';
  adminReply?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type IntegrationMode =
  | 'official_api'
  | 'xml_feed'
  | 'json_feed'
  | 'syndication_agreement';

export interface ImportPartnerFeed {
  id: string;
  portalName: string;
  country: CountryCode;
  integrationMode: IntegrationMode;
  agreementRef: string;
  writtenAuthorizationRef?: string;
  feedEndpoint?: string;
  autoSyncEnabled?: boolean;
  syncIntervalHours?: number;
  diffusionAuthorized: boolean;
  importedCount: number;
  lastSyncAt?: unknown;
  updatedAt?: unknown;
}

export interface ParsedImportCandidate {
  externalRef: string;
  property: Omit<Property, 'createdAt' | 'updatedAt'>;
  detectedFormat: 'openimmo_xml' | 'poliris_xml' | 'generic_xml' | 'partner_json';
  warnings: string[];
  ownerContactInternal: string;
  originalDescription?: string;
  synthesizedDescription?: string;
}

export interface StayCalculation {
  nights: number;
  pricePerNight: number;
  subtotal: number;
  extraFees: number;
  totalPrice: number;
  depositPercent: number;
  depositAmount: number;
  remainingBalance: number;
  isValidDates: boolean;
  meetsMinNights: boolean;
  meetsMaxNights: boolean;
}
