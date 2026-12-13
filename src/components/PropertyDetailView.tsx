import React, { useMemo, useState } from 'react';
import { ArrowLeft, Building2, Check, Pencil, ShieldCheck } from 'lucide-react';
import { Property } from '../types/rentoria';
import { TranslationDictionary } from '../i18n/translations';
import { calculateStayBreakdown, formatEuro } from '../utils/calculations';
import { createBookingRequest } from '../services/firestoreService';

interface PropertyDetailViewProps {
  property: Property;
  t: TranslationDictionary;
  user: { uid: string; email: string | null; displayName: string | null } | null;
  onBack: () => void;
  onGoClientSpace: () => void;
  onAdminEdit?: (property: Property) => void;
}

export const PropertyDetailView: React.FC<PropertyDetailViewProps> = ({
  property,
  t,
  user,
  onBack,
  onGoClientSpace,
  onAdminEdit,
}) => {
  const today = new Date();
  const defaultStart = new Date(today.getTime() + 14 * 86400000).toISOString().slice(0, 10);
  const defaultEnd = new Date(today.getTime() + (14 + 3) * 86400000).toISOString().slice(0, 10);

  const [fullName, setFullName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [checkIn, setCheckIn] = useState(defaultStart);
  const [checkOut, setCheckOut] = useState(defaultEnd);
  const [nightsInput, setNightsInput] = useState('3');
  const [guests, setGuests] = useState(Math.min(2, property.maxGuests));
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedRequestId, setSubmittedRequestId] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});

  const applyDurationNights = (desiredNights: number, anchorCheckIn = checkIn) => {
    const safeNights = Math.max(1, Math.min(property.maxNights, Math.round(desiredNights) || 1));
    const base = anchorCheckIn ? new Date(`${anchorCheckIn}T00:00:00`) : new Date();
    if (Number.isNaN(base.getTime())) return;
    const nextOut = new Date(base.getTime() + safeNights * 86400000);
    setCheckOut(nextOut.toISOString().slice(0, 10));
    setNightsInput(String(safeNights));
  };

  const calc = useMemo(
    () =>
      calculateStayBreakdown({
        checkIn,
        checkOut,
        pricePerNight: property.pricePerNight,
        extraFees: 0,
        depositPercent: property.depositPercent,
        minNights: 1,
        maxNights: property.maxNights,
      }),
    [checkIn, checkOut, property]
  );

  const validationError = useMemo(() => {
    if (!calc.isValidDates) return t.detail.dateError;
    if (calc.nights < 1) return t.detail.minStayError;
    if (!calc.meetsMaxNights) return `${t.detail.maxStayError} (${property.maxNights} ${t.card.nights})`;
    if (guests < 1 || guests > property.maxGuests)
      return `${t.detail.maxGuestsError} (${property.maxGuests})`;
    return '';
  }, [calc, guests, property, t]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (validationError) {
      setSubmitError(validationError);
      return;
    }
    if (!fullName.trim() || !email.trim() || !phone.trim()) {
      setSubmitError('Veuillez renseigner votre nom, e-mail et numéro de téléphone.');
      return;
    }

    setSubmitting(true);
    try {
      const reqId = await createBookingRequest({
        property,
        clientUid: user?.uid ?? null,
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        checkIn,
        checkOut,
        nights: calc.nights,
        guests,
        subtotal: calc.subtotal,
        totalPrice: calc.totalPrice,
        depositAmount: calc.depositAmount,
        remainingBalance: calc.remainingBalance,
        initialMessage: message.trim() || undefined,
      });
      setSubmittedRequestId(reqId);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Impossible d’envoyer la demande pour le moment.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1320px] mx-auto px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#0B1C36] hover:text-[#9E7B26] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.detail.backToCatalog}</span>
        </button>

        {onAdminEdit && (
          <button
            type="button"
            onClick={() => onAdminEdit(property)}
            className="px-4 py-2 border border-[#B8933A] bg-[#F7F2E4] hover:bg-[#EFE5C6] text-[#0B1C36] text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5 text-[#9E7B26]" />
            <span>Modifier les photos & la description</span>
          </button>
        )}
      </div>

      {/* Header overview */}
      <div className="border-b border-[#E2E6EE] pb-6 mb-10">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2">
          <span>{t.countries[property.country]}</span>
          <span aria-hidden="true">·</span>
          <span>{property.city}</span>
          <span aria-hidden="true">·</span>
          <span>{property.neighborhood}</span>
          <span aria-hidden="true">·</span>
          <span>{t.propertyTypes[property.propertyType]}</span>
          <span aria-hidden="true">·</span>
          <span>{property.furnished ? t.card.furnished : t.card.unfurnished}</span>
          {property.surfaceArea ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono font-medium text-[#0B1C36] tabular-nums">
                {property.surfaceArea} m²
              </span>
            </>
          ) : null}
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {property.bedrooms} {t.card.bedrooms}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {t.card.verifiedSource} : {property.sourcePortal}
          </span>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <h1 className="font-editorial text-4xl lg:text-5xl font-semibold text-[#0B1C36]">
            {property.title}
          </h1>
          <div className="text-left lg:text-right shrink-0">
            <span className="font-mono text-2xl font-medium text-[#0B1C36] tabular-nums">
              {formatEuro(property.pricePerNight)}
            </span>
            <span className="text-sm text-slate-500 ml-1">{t.card.perNight}</span>
            <p className="text-xs text-[#9E7B26] font-medium mt-1">
              {t.availability[property.availabilityStatus]}
              {property.availableFrom && property.availableTo
                ? ` · ${property.availableFrom} → ${property.availableTo}`
                : ''}
            </p>
          </div>
        </div>
      </div>

      {/* Main 2-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left column: Photo gallery with mandatory conditions visible under EACH photo + details */}
        <div className="lg:col-span-7 space-y-10">
          <section>
            <h2 className="font-editorial text-2xl font-semibold text-[#0B1C36] mb-5">
              {t.detail.galleryTitle}
            </h2>

            <div className="space-y-8">
              {property.photos.map((photoUrl, idx) => (
                <figure key={`${photoUrl}-${idx}`} className="border border-[#E2E6EE] bg-white">
                  <div className="aspect-[16/10] w-full bg-[#F1F3F7] overflow-hidden">
                    {!failedImages[idx] ? (
                      <img
                        src={photoUrl}
                        alt={`${property.title} — vue ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        onError={() => setFailedImages((prev) => ({ ...prev, [idx]: true }))}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-[#0B1C36] text-white p-8">
                        <Building2 className="w-10 h-10 text-[#CFAF5E] mb-2" />
                        <span className="font-editorial text-xl">
                          {property.title} ({idx + 1})
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Mandatory visible rental conditions under EVERY gallery photo */}
                  <figcaption className="p-5 bg-[#F8F9FB] border-t border-[#E2E6EE]">
                    <div className="flex items-center justify-between gap-4 mb-3 pb-2 border-b border-[#E2E6EE]">
                      <span className="text-xs font-semibold text-[#0B1C36]">
                        {t.detail.conditionsUnderPhoto} · Photo {idx + 1}/{property.photos.length}
                      </span>
                      <span className="text-xs text-[#9E7B26] font-medium">
                        {t.availability[property.availabilityStatus]}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-x-4 gap-y-3 text-xs">
                      <div>
                        <span className="text-slate-500 block">{t.detail.rentalPrice}</span>
                        <span className="font-mono font-medium text-[#0B1C36] tabular-nums">
                          {formatEuro(property.pricePerNight)} {t.card.perNight}
                          {calc.isValidDates ? ` (${formatEuro(calc.subtotal)} / ${calc.nights} n.)` : ''}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">{t.detail.depositRequired}</span>
                        <span className="font-mono font-medium text-[#0B1C36] tabular-nums">
                          {property.depositPercent}% ({formatEuro(calc.depositAmount)})
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">{t.detail.remainingBalance}</span>
                        <span className="font-mono font-medium text-[#0B1C36] tabular-nums">
                          {100 - property.depositPercent}% ({formatEuro(calc.remainingBalance)})
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">{t.detail.maxGuests}</span>
                        <span className="font-mono font-medium text-[#0B1C36] tabular-nums">
                          {property.maxGuests} {t.card.guests}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">{t.detail.minDuration}</span>
                        <span className="font-mono font-medium text-[#0B1C36] tabular-nums">
                          Libre · dès 1 nuit (max {property.maxNights})
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-[#E2E6EE] text-xs text-slate-600">
                      <span className="font-semibold text-[#0B1C36]">{t.detail.cancellation} : </span>
                      {property.cancellationPolicy}
                    </div>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>

          {/* Description & Location */}
          <section className="border-t border-[#E2E6EE] pt-8 space-y-6">
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#0B1C36] mb-3">
                Description & localisation
              </h2>
              <p className="text-base text-slate-700 leading-relaxed">{property.description}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-[#F8F9FB] border border-[#E2E6EE] p-5 text-sm">
              <div>
                <span className="text-xs text-slate-500 block mb-1">Caractéristiques principales</span>
                <span className="font-mono text-[#0B1C36] tabular-nums">
                  {property.surfaceArea ? `${property.surfaceArea} m² · ` : ''}
                  {property.bedrooms} {t.card.bedrooms} · {property.maxGuests} {t.card.guests}
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block mb-1">Disponibilité communiquée</span>
                <span className="font-mono text-[#0B1C36] tabular-nums">
                  {t.availability[property.availabilityStatus]}
                  {property.availableFrom || property.availableTo
                    ? ` (${property.availableFrom || 'immédiat'} → ${
                        property.availableTo || 'ouvert'
                      })`
                    : ''}
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block mb-1">{t.detail.addressLabel}</span>
                <span className="font-medium text-[#0B1C36]">
                  {property.addressAuthorized && property.address
                    ? property.address
                    : t.detail.addressProtected}
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block mb-1">Tarifs de référence</span>
                <span className="font-mono text-[#0B1C36] tabular-nums">
                  {formatEuro(property.pricePerNight)} {t.card.perNight}
                  {property.pricePerWeek ? ` · ${formatEuro(property.pricePerWeek)} ${t.card.perWeek}` : ''}
                  {property.pricePerMonth ? ` · ${formatEuro(property.pricePerMonth)} ${t.card.perMonth}` : ''}
                </span>
              </div>
            </div>
          </section>

          {/* Amenities */}
          <section className="border-t border-[#E2E6EE] pt-8">
            <h2 className="font-editorial text-2xl font-semibold text-[#0B1C36] mb-4">
              {t.detail.amenitiesTitle}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {property.amenities.map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-2 text-sm text-slate-700 py-2 border-b border-[#F1F3F7]"
                >
                  <Check className="w-4 h-4 text-[#9E7B26] shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Detailed conditions */}
          <section className="border-t border-[#E2E6EE] pt-8">
            <h2 className="font-editorial text-2xl font-semibold text-[#0B1C36] mb-4">
              {t.detail.conditionsTitle}
            </h2>
            <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
              <p>{property.rentalConditions}</p>
              <p>
                <strong className="text-[#0B1C36]">{t.detail.cancellation} : </strong>
                {property.cancellationPolicy}
              </p>
            </div>
          </section>
        </div>

        {/* Right column: Reservation Calculator & Admin Request Form */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-white border border-[#E2E6EE] p-7">
          <div className="border-b border-[#E2E6EE] pb-4 mb-6">
            <h2 className="font-editorial text-2xl font-semibold text-[#0B1C36]">
              {t.detail.calculatorTitle}
            </h2>
            <p className="text-xs text-slate-500 mt-1">{t.detail.calculatorSubtitle}</p>
          </div>

          {submittedRequestId ? (
            <div className="space-y-5">
              <div className="bg-[#F8F9FB] border border-[#B8933A] p-5">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-[#9E7B26] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-semibold text-[#0B1C36] mb-1">
                      {t.detail.submittedTitle}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{t.detail.submittedDesc}</p>
                    <p className="font-mono text-xs text-[#0B1C36] mt-3 tabular-nums">
                      Réf. dossier : {submittedRequestId}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                {user ? (
                  <button
                    type="button"
                    onClick={onGoClientSpace}
                    className="w-full py-3 px-4 bg-[#0B1C36] text-white text-xs font-semibold tracking-wide hover:bg-[#13294B] transition-colors cursor-pointer"
                  >
                    {t.detail.goToClientSpace}
                  </button>
                ) : (
                  <p className="text-xs text-slate-600">
                    Notre équipe administrative vous répondra par e-mail à <strong>{email}</strong>. Vous pouvez également vous connecter à l’Espace Client avec Google.
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => setSubmittedRequestId(null)}
                  className="w-full py-2.5 px-4 border border-[#E2E6EE] text-xs font-medium text-[#0B1C36] hover:bg-[#F8F9FB] cursor-pointer"
                >
                  Effectuer une nouvelle simulation
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {t.detail.checkIn}
                  </label>
                  <input
                    type="date"
                    required
                    value={checkIn}
                    onChange={(e) => {
                      const nextIn = e.target.value;
                      setCheckIn(nextIn);
                      if (nextIn && checkOut && nextIn >= checkOut) {
                        applyDurationNights(calc.isValidDates ? calc.nights : 3, nextIn);
                      } else if (nextIn && checkOut) {
                        const s = new Date(`${nextIn}T00:00:00`);
                        const en = new Date(`${checkOut}T00:00:00`);
                        if (!Number.isNaN(s.getTime()) && !Number.isNaN(en.getTime())) {
                          const diff = Math.round((en.getTime() - s.getTime()) / 86400000);
                          if (diff >= 1) setNightsInput(String(diff));
                        }
                      }
                    }}
                    className="w-full h-10 px-3 text-sm border border-[#E2E6EE] bg-[#F8F9FB] text-[#0B1C36] font-mono focus:outline-none focus:border-[#0B1C36]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {t.detail.checkOut}
                  </label>
                  <input
                    type="date"
                    required
                    value={checkOut}
                    onChange={(e) => {
                      const nextOut = e.target.value;
                      setCheckOut(nextOut);
                      const s = new Date(`${checkIn}T00:00:00`);
                      const en = new Date(`${nextOut}T00:00:00`);
                      if (!Number.isNaN(s.getTime()) && !Number.isNaN(en.getTime())) {
                        const diff = Math.round((en.getTime() - s.getTime()) / 86400000);
                        if (diff >= 1) setNightsInput(String(diff));
                      }
                    }}
                    className="w-full h-10 px-3 text-sm border border-[#E2E6EE] bg-[#F8F9FB] text-[#0B1C36] font-mono focus:outline-none focus:border-[#0B1C36]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      {t.detail.nightsCount} (au choix)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={property.maxNights}
                      required
                      value={nightsInput}
                      onChange={(e) => {
                        const raw = e.target.value;
                        setNightsInput(raw);
                        const parsed = Number(raw);
                        if (Number.isFinite(parsed) && parsed >= 1) {
                          const clamped = Math.min(property.maxNights, Math.round(parsed));
                          const base = checkIn ? new Date(`${checkIn}T00:00:00`) : new Date();
                          if (!Number.isNaN(base.getTime())) {
                            setCheckOut(new Date(base.getTime() + clamped * 86400000).toISOString().slice(0, 10));
                          }
                        }
                      }}
                      onBlur={() => {
                        const parsed = Number(nightsInput);
                        applyDurationNights(Number.isFinite(parsed) && parsed >= 1 ? parsed : 1);
                      }}
                      className="w-full h-10 px-3 text-sm border border-[#E2E6EE] bg-[#F8F9FB] text-[#0B1C36] font-mono focus:outline-none focus:border-[#0B1C36]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      {t.detail.guestsCount} (max {property.maxGuests})
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={property.maxGuests}
                      required
                      value={guests}
                      onChange={(e) => setGuests(Number(e.target.value))}
                      className="w-full h-10 px-3 text-sm border border-[#E2E6EE] bg-[#F8F9FB] text-[#0B1C36] font-mono focus:outline-none focus:border-[#0B1C36]"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[1, 2, 3, 5, 7, 14, 30]
                    .filter((d) => d <= property.maxNights)
                    .map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => applyDurationNights(d)}
                        className={`px-2.5 py-1 text-[11px] font-mono border cursor-pointer ${
                          calc.isValidDates && calc.nights === d
                            ? 'bg-[#0B1C36] text-white border-[#0B1C36]'
                            : 'bg-[#F8F9FB] text-[#0B1C36] border-[#E2E6EE] hover:bg-white'
                        }`}
                      >
                        {d} {d === 1 ? 'nuit' : 'nuits'}
                      </button>
                    ))}
                </div>
              </div>

              {/* Automatic Stay Financial Breakdown */}
              <div className="bg-[#0B1C36] text-white p-5 space-y-2.5 text-sm">
                <div className="flex justify-between text-slate-300 text-xs">
                  <span>{t.detail.nightlyRate}</span>
                  <span className="font-mono tabular-nums">{formatEuro(property.pricePerNight)}</span>
                </div>
                <div className="flex justify-between text-slate-300 text-xs">
                  <span>
                    {t.detail.staySubtotal} ({calc.isValidDates ? calc.nights : 1} {t.card.nights})
                  </span>
                  <span className="font-mono tabular-nums">{formatEuro(calc.subtotal)}</span>
                </div>
                <div className="pt-2.5 border-t border-white/15 flex justify-between font-semibold text-base">
                  <span>{t.detail.totalStay}</span>
                  <span className="font-mono tabular-nums text-[#CFAF5E]">
                    {formatEuro(calc.totalPrice)}
                  </span>
                </div>
                <div className="pt-2 border-t border-white/10 space-y-1 text-xs">
                  <div className="flex justify-between text-[#CFAF5E]">
                    <span>
                      {t.detail.depositToOwner} ({property.depositPercent}%)
                    </span>
                    <span className="font-mono font-semibold tabular-nums">
                      {formatEuro(calc.depositAmount)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>{t.detail.balanceRemaining}</span>
                    <span className="font-mono tabular-nums">{formatEuro(calc.remainingBalance)}</span>
                  </div>
                </div>
              </div>

              <div className="bg-[#F7F2E4] border border-[#CFAF5E] p-3.5 text-xs text-[#0B1C36] leading-relaxed font-medium">
                {t.detail.estimationReadyNotice}
              </div>

              {validationError && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2">
                  {validationError}
                </p>
              )}

              {/* Contact details */}
              <div className="space-y-3 pt-2 border-t border-[#E2E6EE]">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {t.detail.fullName}
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Camille Laurent"
                    className="w-full h-10 px-3 text-sm border border-[#E2E6EE] bg-[#F8F9FB] text-[#0B1C36] focus:outline-none focus:border-[#0B1C36]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      {t.detail.email}
                    </label>
                    <input
                      type="email"
                      required
                      maxLength={160}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="camille@exemple.eu"
                      className="w-full h-10 px-3 text-sm border border-[#E2E6EE] bg-[#F8F9FB] text-[#0B1C36] focus:outline-none focus:border-[#0B1C36]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      {t.detail.phone}
                    </label>
                    <input
                      type="tel"
                      required
                      maxLength={40}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+33 6 12 34 56 78"
                      className="w-full h-10 px-3 text-sm border border-[#E2E6EE] bg-[#F8F9FB] text-[#0B1C36] focus:outline-none focus:border-[#0B1C36]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {t.detail.optionalMessage}
                  </label>
                  <textarea
                    rows={3}
                    maxLength={2000}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Horaires d'arrivée, besoins professionnels..."
                    className="w-full p-3 text-sm border border-[#E2E6EE] bg-[#F8F9FB] text-[#0B1C36] focus:outline-none focus:border-[#0B1C36]"
                  />
                </div>
              </div>

              {submitError && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2">
                  {submitError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || Boolean(validationError)}
                className="w-full py-3.5 px-4 bg-[#B8933A] hover:bg-[#9E7B26] disabled:opacity-50 text-white text-xs font-bold tracking-wider transition-colors cursor-pointer"
              >
                {submitting ? 'Transmission en cours...' : t.detail.ctaWriteAdmin}
              </button>

              <p className="text-[11px] text-slate-500 leading-relaxed">
                {t.detail.simulationDisclaimer}
              </p>
              <p className="text-[11px] text-[#0B1C36] font-medium leading-relaxed border-t border-[#E2E6EE] pt-2">
                {t.detail.noOwnerChatNotice}
              </p>
            </form>
          )}
        </aside>
      </div>
    </div>
  );
};
