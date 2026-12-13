import React, { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { ArrowRight, Building2, Globe, Search, ShieldCheck } from 'lucide-react';
import {
  auth,
  BOOTSTRAP_ADMIN_EMAIL,
  db,
  googleProvider,
} from './firebase';
import {
  CountryCode,
  LanguageCode,
  Property,
  PropertyType,
} from './types/rentoria';
import {
  AUTHORIZED_PORTALS_BY_COUNTRY,
  IMAGE_ASSETS,
  SEED_PROPERTIES,
  TRANSLATIONS,
} from './i18n/translations';
import { GENERATED_APARTMENTS } from './data/generatedCatalog';
import {
  fetchPublicProperties,
  seedInitialCatalogAdmin,
  upsertClientProfile,
} from './services/firestoreService';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppRoute, Header } from './components/Header';
import { PropertyCard } from './components/PropertyCard';
import { PropertyDetailView } from './components/PropertyDetailView';
import { QuickInquirySection } from './components/QuickInquirySection';
import { ClientSpaceView } from './components/ClientSpaceView';
import { AdminDashboardView } from './components/AdminDashboardView';
import { LegalComplianceView } from './components/LegalComplianceView';

const COUNTRY_IMAGES: Record<CountryCode, string> = {
  FR: IMAGE_ASSETS.villaProvence,
  DE: IMAGE_ASSETS.loftBerlin,
  IT: IMAGE_ASSETS.apartmentMilan,
  ES: IMAGE_ASSETS.penthouseBarcelona,
};

const COUNTRY_CITIES: Record<CountryCode, string> = {
  FR: 'Paris · Provence · Lyon · Côte d’Azur',
  DE: 'Berlin · Munich · Hambourg · Francfort',
  IT: 'Milan · Rome · Florence · Côme',
  ES: 'Barcelone · Madrid · Valence · Séville',
};

function getRouteFromLocation(): AppRoute {
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  const path = window.location.pathname.replace(/^\/+/, '').toLowerCase();
  const search = new URLSearchParams(window.location.search);
  const candidate = hash || path;
  if (candidate === 'admin' || search.has('admin')) return 'admin';
  if (candidate === 'catalog' || candidate === 'catalogue') return 'catalog';
  if (candidate === 'client') return 'client';
  if (candidate === 'legal') return 'legal';
  return 'home';
}

function RentoriaApp() {
  const [lang, setLang] = useState<LanguageCode>('fr');
  const [route, setRoute] = useState<AppRoute>(() => getRouteFromLocation());
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [adminEditTarget, setAdminEditTarget] = useState<Property | null>(null);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const [liveProperties, setLiveProperties] = useState<Property[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);

  // Search filters & pagination
  const [filterCountry, setFilterCountry] = useState<CountryCode | 'ANY'>('ANY');
  const [filterCity, setFilterCity] = useState('');
  const [filterType, setFilterType] = useState<PropertyType | 'ALL'>('ALL');
  const [filterFurnished, setFilterFurnished] = useState<'ALL' | 'YES' | 'NO'>('ALL');
  const [filterGuests, setFilterGuests] = useState<number>(1);
  const [filterMaxPrice, setFilterMaxPrice] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);

  const t = TRANSLATIONS[lang];

  const loadCatalog = async () => {
    setLoadingCatalog(true);
    try {
      const rows = await fetchPublicProperties();
      if (rows.length > 0) {
        setLiveProperties(rows);
      } else {
        setLiveProperties(SEED_PROPERTIES as Property[]);
      }
    } catch {
      setLiveProperties(SEED_PROPERTIES as Property[]);
    } finally {
      setLoadingCatalog(false);
    }
  };

  useEffect(() => {
    void loadCatalog();
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        let adminFlag =
          Boolean(firebaseUser.emailVerified) &&
          firebaseUser.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase();

        if (!adminFlag) {
          try {
            const adminSnap = await getDoc(doc(db, 'admins', firebaseUser.uid));
            adminFlag = adminSnap.exists();
          } catch {
            adminFlag = false;
          }
        }
        setIsAdmin(adminFlag);

        // Ensure client profile exists cleanly
        if (firebaseUser.emailVerified && firebaseUser.email) {
          void upsertClientProfile({
            uid: firebaseUser.uid,
            fullName: firebaseUser.displayName || 'Client RENTORIA',
            email: firebaseUser.email,
            preferredLanguage: lang,
          }).catch(() => {});
        }

        // Guarded one-time catalog initialization when admin logs in first time
        if (adminFlag && !localStorage.getItem('rentoria_catalog_seeded')) {
          try {
            const seeded = await seedInitialCatalogAdmin();
            localStorage.setItem('rentoria_catalog_seeded', '1');
            if (seeded > 0) {
              await loadCatalog();
            }
          } catch {
            // Admin can still manually seed from dashboard
          }
        }
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const handleAuthAction = async () => {
    if (user) {
      await signOut(auth);
      if (route === 'admin') setRoute('home');
      return;
    }
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error('Auth error:', err);
    }
  };

  useEffect(() => {
    const onHashChange = () => {
      setRoute(getRouteFromLocation());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleNavigate = (nextRoute: AppRoute, sectionId?: string) => {
    setRoute(nextRoute);
    if (nextRoute === 'home') {
      if (window.location.hash) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    } else if (nextRoute !== 'detail') {
      window.location.hash = nextRoute;
    }
    if (nextRoute !== 'detail') {
      setSelectedProperty(null);
    }
    if (sectionId) {
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSelectProperty = (prop: Property) => {
    setSelectedProperty(prop);
    setRoute('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAdminEditProperty = (prop: Property) => {
    setAdminEditTarget(prop);
    setRoute('admin');
    window.location.hash = 'admin';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const allCatalogProperties = useMemo(() => {
    const byId = new Map<string, Property>();
    for (const p of SEED_PROPERTIES as Property[]) byId.set(p.id, p);
    for (const p of GENERATED_APARTMENTS) byId.set(p.id, p);
    const customFirst: Property[] = [];
    for (const p of liveProperties) {
      if (!byId.has(p.id)) {
        customFirst.push(p);
      }
      byId.set(p.id, p);
    }
    return [...customFirst, ...Array.from(byId.values())];
  }, [liveProperties]);

  const activeSelectedProperty = useMemo(() => {
    if (!selectedProperty) return null;
    return allCatalogProperties.find((p) => p.id === selectedProperty.id) || selectedProperty;
  }, [selectedProperty, allCatalogProperties]);

  const filteredProperties = useMemo(() => {
    return allCatalogProperties.filter((p) => {
      if (filterCountry !== 'ANY' && p.country !== filterCountry) return false;
      if (filterType !== 'ALL' && p.propertyType !== filterType) return false;
      if (filterFurnished === 'YES' && !p.furnished) return false;
      if (filterFurnished === 'NO' && p.furnished) return false;
      if (p.maxGuests < filterGuests) return false;
      if (filterMaxPrice && Number(filterMaxPrice) > 0 && p.pricePerNight > Number(filterMaxPrice)) {
        return false;
      }
      if (filterCity.trim()) {
        const needle = filterCity.trim().toLowerCase();
        const hay = `${p.city} ${p.neighborhood} ${p.title}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [
    allCatalogProperties,
    filterCountry,
    filterType,
    filterFurnished,
    filterGuests,
    filterMaxPrice,
    filterCity,
  ]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filterCountry, filterCity, filterType, filterFurnished, filterGuests, filterMaxPrice]);

  const CATALOG_PAGE_SIZE = 24;
  const totalPages = Math.max(1, Math.ceil(filteredProperties.length / CATALOG_PAGE_SIZE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedProperties = useMemo(
    () =>
      filteredProperties.slice(
        (safeCurrentPage - 1) * CATALOG_PAGE_SIZE,
        safeCurrentPage * CATALOG_PAGE_SIZE
      ),
    [filteredProperties, safeCurrentPage]
  );

  const featuredProperties = useMemo(() => {
    const featured = allCatalogProperties.filter((p) => p.featured);
    return featured.length >= 3 ? featured.slice(0, 6) : allCatalogProperties.slice(0, 6);
  }, [allCatalogProperties]);

  const resetFilters = () => {
    setFilterCountry('ANY');
    setFilterCity('');
    setFilterType('ALL');
    setFilterFurnished('ALL');
    setFilterGuests(1);
    setFilterMaxPrice('');
    setCurrentPage(1);
  };

  const renderSearchBar = (redirectToCatalog: boolean) => (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (redirectToCatalog) {
          setRoute('catalog');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }}
      className="bg-white border border-[#E2E6EE] p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-[#F1F3F7]">
        <h2 className="text-sm font-semibold text-[#0B1C36] flex items-center gap-2">
          <Search className="w-4 h-4 text-[#9E7B26]" />
          <span>{t.search.title}</span>
        </h2>
        <span className="text-xs text-slate-500 font-mono tabular-nums">
          {filteredProperties.length} {t.search.resultsCount}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <div>
          <select
            aria-label="Pays"
            value={filterCountry}
            onChange={(e) => setFilterCountry(e.target.value as CountryCode | 'ANY')}
            className="w-full h-11 px-3 text-sm border border-[#E2E6EE] bg-[#F8F9FB] text-[#0B1C36]"
          >
            <option value="ANY">{t.search.countryAll}</option>
            <option value="FR">{t.countries.FR}</option>
            <option value="DE">{t.countries.DE}</option>
            <option value="IT">{t.countries.IT}</option>
            <option value="ES">{t.countries.ES}</option>
          </select>
        </div>
        <div className="lg:col-span-2">
          <input
            type="text"
            value={filterCity}
            onChange={(e) => setFilterCity(e.target.value)}
            placeholder={t.search.cityPlaceholder}
            className="w-full h-11 px-3 text-sm border border-[#E2E6EE] bg-[#F8F9FB] text-[#0B1C36]"
          />
        </div>
        <div>
          <select
            aria-label="Type"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as PropertyType | 'ALL')}
            className="w-full h-11 px-3 text-sm border border-[#E2E6EE] bg-[#F8F9FB] text-[#0B1C36]"
          >
            <option value="ALL">{t.search.typeAll}</option>
            <option value="apartment">{t.propertyTypes.apartment}</option>
            <option value="house">{t.propertyTypes.house}</option>
            <option value="studio">{t.propertyTypes.studio}</option>
            <option value="villa">{t.propertyTypes.villa}</option>
          </select>
        </div>
        <div>
          <select
            aria-label="Meublé"
            value={filterFurnished}
            onChange={(e) => setFilterFurnished(e.target.value as 'ALL' | 'YES' | 'NO')}
            className="w-full h-11 px-3 text-sm border border-[#E2E6EE] bg-[#F8F9FB] text-[#0B1C36]"
          >
            <option value="ALL">{t.search.furnishedAll}</option>
            <option value="YES">{t.search.furnishedYes}</option>
            <option value="NO">{t.search.furnishedNo}</option>
          </select>
        </div>
        <div className="flex gap-2">
          <input
            type="number"
            min={0}
            value={filterMaxPrice}
            onChange={(e) => setFilterMaxPrice(e.target.value)}
            placeholder={t.search.maxPriceLabel}
            className="w-full h-11 px-3 text-sm font-mono border border-[#E2E6EE] bg-[#F8F9FB] text-[#0B1C36]"
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-xs text-slate-600">
          <label className="flex items-center gap-2">
            <span>{t.search.guestsLabel}</span>
            <input
              type="number"
              min={1}
              max={20}
              value={filterGuests}
              onChange={(e) => setFilterGuests(Math.max(1, Number(e.target.value) || 1))}
              className="w-16 h-8 px-2 font-mono border border-[#E2E6EE] bg-[#F8F9FB] text-[#0B1C36]"
            />
          </label>
          <button
            type="button"
            onClick={resetFilters}
            className="underline text-slate-500 hover:text-[#0B1C36] cursor-pointer"
          >
            {t.search.reset}
          </button>
        </div>

        <button
          type="submit"
          className="h-10 px-6 bg-[#0B1C36] text-white text-xs font-semibold tracking-wide hover:bg-[#13294B] transition-colors cursor-pointer whitespace-nowrap"
        >
          {t.search.submit}
        </button>
      </div>
    </form>
  );

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0B1C36]">
      <Header
        route={route}
        onNavigate={handleNavigate}
        lang={lang}
        onChangeLang={setLang}
        t={t}
        userEmail={user?.email || null}
        isAdmin={isAdmin}
        onAuthAction={handleAuthAction}
      />

      <main className="flex-1">
        {!authReady ? (
          <div className="max-w-[1320px] mx-auto px-6 py-24 text-sm text-slate-500">
            Initialisation de la plateforme RENTORIA...
          </div>
        ) : route === 'detail' && activeSelectedProperty ? (
          <PropertyDetailView
            property={activeSelectedProperty}
            t={t}
            user={
              user
                ? { uid: user.uid, email: user.email, displayName: user.displayName }
                : null
            }
            onBack={() => handleNavigate('catalog')}
            onGoClientSpace={() => handleNavigate('client')}
            onAdminEdit={isAdmin ? handleAdminEditProperty : undefined}
          />
        ) : route === 'client' ? (
          <ClientSpaceView
            t={t}
            lang={lang}
            user={
              user
                ? { uid: user.uid, email: user.email, displayName: user.displayName }
                : null
            }
            onSignIn={handleAuthAction}
          />
        ) : route === 'admin' ? (
          <AdminDashboardView
            t={t}
            user={
              user
                ? { uid: user.uid, email: user.email, displayName: user.displayName }
                : null
            }
            isAdmin={isAdmin}
            onCatalogMutated={loadCatalog}
            onSignIn={handleAuthAction}
            initialEditProperty={adminEditTarget}
            onConsumeInitialEdit={() => setAdminEditTarget(null)}
          />
        ) : route === 'legal' ? (
          <LegalComplianceView t={t} />
        ) : route === 'catalog' ? (
          /* CATALOG VIEW */
          <div className="max-w-[1320px] mx-auto px-6 py-12 space-y-8">
            <div className="border-b border-[#E2E6EE] pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#9E7B26] uppercase tracking-wider mb-1">
                  RENTORIA · France · Allemagne · Italie · Espagne
                </p>
                <h1 className="font-editorial text-4xl lg:text-5xl font-semibold text-[#0B1C36]">
                  {t.nav.catalog}
                </h1>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(['ANY', 'FR', 'DE', 'IT', 'ES'] as const).map((code) => {
                  const count =
                    code === 'ANY'
                      ? allCatalogProperties.length
                      : allCatalogProperties.filter((p) => p.country === code).length;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setFilterCountry(code)}
                      className={`px-3.5 py-2 text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                        filterCountry === code
                          ? 'bg-[#0B1C36] text-white border-[#0B1C36]'
                          : 'bg-[#F8F9FB] text-[#0B1C36] border-[#E2E6EE] hover:bg-white'
                      }`}
                    >
                      {code === 'ANY' ? t.countries.ANY : t.countries[code]} ({count})
                    </button>
                  );
                })}
              </div>
            </div>

            {renderSearchBar(false)}

            {loadingCatalog ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-[420px] bg-[#F8F9FB] border border-[#E2E6EE]" />
                ))}
              </div>
            ) : filteredProperties.length === 0 ? (
              <div className="bg-[#F8F9FB] border border-[#E2E6EE] p-12 text-center space-y-4">
                <p className="text-sm text-slate-600">
                  Aucun logement ne correspond exactement à ces critères.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-5 py-2.5 bg-[#0B1C36] text-white text-xs font-semibold cursor-pointer"
                >
                  {t.search.reset}
                </button>
              </div>
            ) : (
              <div className="space-y-8">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E6EE] pb-3 text-xs text-slate-600">
                  <span className="font-mono tabular-nums">
                    Affichage {(safeCurrentPage - 1) * CATALOG_PAGE_SIZE + 1}–
                    {Math.min(safeCurrentPage * CATALOG_PAGE_SIZE, filteredProperties.length)} sur{' '}
                    {filteredProperties.length} logements
                  </span>
                  {totalPages > 1 && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={safeCurrentPage <= 1}
                        onClick={() => {
                          setCurrentPage((p) => Math.max(1, p - 1));
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="px-3 py-1.5 border border-[#E2E6EE] bg-[#F8F9FB] text-[#0B1C36] disabled:opacity-40 cursor-pointer"
                      >
                        Précédent
                      </button>
                      <span className="font-mono tabular-nums px-2">
                        Page {safeCurrentPage} / {totalPages}
                      </span>
                      <button
                        type="button"
                        disabled={safeCurrentPage >= totalPages}
                        onClick={() => {
                          setCurrentPage((p) => Math.min(totalPages, p + 1));
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="px-3 py-1.5 border border-[#E2E6EE] bg-[#F8F9FB] text-[#0B1C36] disabled:opacity-40 cursor-pointer"
                      >
                        Suivant
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {paginatedProperties.map((prop) => (
                    <PropertyCard
                      key={prop.id}
                      property={prop}
                      t={t}
                      onSelect={handleSelectProperty}
                      onAdminEdit={isAdmin ? handleAdminEditProperty : undefined}
                    />
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E6EE] pt-6 text-xs text-slate-600">
                    <span className="font-mono tabular-nums">
                      Page {safeCurrentPage} sur {totalPages} · {filteredProperties.length} biens
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={safeCurrentPage <= 1}
                        onClick={() => {
                          setCurrentPage((p) => Math.max(1, p - 1));
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="px-4 py-2 border border-[#E2E6EE] bg-white text-[#0B1C36] font-semibold hover:bg-[#F8F9FB] disabled:opacity-40 cursor-pointer"
                      >
                        Précédent
                      </button>
                      <button
                        type="button"
                        disabled={safeCurrentPage >= totalPages}
                        onClick={() => {
                          setCurrentPage((p) => Math.min(totalPages, p + 1));
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="px-4 py-2 bg-[#0B1C36] text-white font-semibold hover:bg-[#13294B] disabled:opacity-40 cursor-pointer"
                      >
                        Suivant
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          /* HOMEPAGE VIEW */
          <div>
            {/* 1. Split Hero Section */}
            <section className="bg-[#F8F9FB] border-b border-[#E2E6EE]">
              <div className="max-w-[1320px] mx-auto px-6 py-14 lg:py-20">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
                  <div className="lg:col-span-6 flex flex-col justify-between space-y-8 pr-0 lg:pr-6">
                    <div className="space-y-5">
                      <p className="text-xs font-semibold tracking-wider text-[#9E7B26] uppercase">
                        {t.hero.hqLabel}
                      </p>
                      <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[54px] font-semibold text-[#0B1C36] leading-[1.08]">
                        {t.hero.headline}
                      </h1>
                      <p className="text-base text-slate-600 leading-relaxed max-w-xl">
                        {t.hero.subheadline}
                      </p>
                      <p className="font-editorial italic text-xl text-[#0B1C36]">
                        « {t.hero.slogan} »
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 pt-2">
                      <button
                        type="button"
                        onClick={() => handleNavigate('catalog')}
                        className="px-6 py-3.5 bg-[#0B1C36] hover:bg-[#13294B] text-white text-xs font-semibold tracking-wide inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>{t.hero.ctaCatalog}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleNavigate('home', 'quick-inquiry')}
                        className="px-6 py-3.5 bg-white border border-[#0B1C36] text-[#0B1C36] hover:bg-[#F1F3F7] text-xs font-semibold tracking-wide transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {t.hero.ctaQuickRequest}
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-6">
                    <div className="w-full h-full min-h-[320px] lg:min-h-[460px] border border-[#E2E6EE] overflow-hidden bg-[#0B1C36]">
                      <img
                        src={IMAGE_ASSETS.heroParis}
                        alt="RENTORIA — Appartement haussmannien à Paris"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>

                {/* Full-width Search Bar anchored below Hero split */}
                <div className="mt-12">{renderSearchBar(true)}</div>

                {/* Trust Strip */}
                <div className="mt-8 pt-6 border-t border-[#E2E6EE] grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-600">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-[#9E7B26] shrink-0" />
                    <span>{t.hero.trustVerified}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Globe className="w-4 h-4 text-[#9E7B26] shrink-0" />
                    <span>{t.hero.trustCountries}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Building2 className="w-4 h-4 text-[#9E7B26] shrink-0" />
                    <span>{t.hero.trustCentralized}</span>
                  </div>
                </div>
              </div>
            </section>

            {/* 2. Four Available Countries */}
            <section id="destinations" className="max-w-[1320px] mx-auto px-6 py-20">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 border-b border-[#E2E6EE] pb-5">
                <div>
                  <p className="text-xs font-semibold text-[#9E7B26] uppercase tracking-wider mb-1">
                    4 marchés européens maîtrisés
                  </p>
                  <h2 className="font-editorial text-3xl lg:text-4xl font-semibold text-[#0B1C36]">
                    Pays disponibles & sources autorisées
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    resetFilters();
                    handleNavigate('catalog');
                  }}
                  className="text-xs font-semibold text-[#0B1C36] hover:text-[#9E7B26] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Tout voir dans le catalogue</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {(['FR', 'DE', 'IT', 'ES'] as CountryCode[]).map((code) => {
                  const count = allCatalogProperties.filter((p) => p.country === code).length;
                  const portals = AUTHORIZED_PORTALS_BY_COUNTRY[code]
                    .map((p) => p.portalName)
                    .join(' · ');

                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => {
                        setFilterCountry(code);
                        handleNavigate('catalog');
                      }}
                      className="text-left bg-white border border-[#E2E6EE] hover:border-[#0B1C36] transition-colors flex flex-col cursor-pointer group"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden border-b border-[#E2E6EE] bg-[#F1F3F7]">
                        <img
                          src={COUNTRY_IMAGES[code]}
                          alt={t.countries[code]}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </div>
                      <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                        <div>
                          <div className="flex items-baseline justify-between gap-2">
                            <h3 className="font-editorial text-2xl font-semibold text-[#0B1C36]">
                              {t.countries[code]}
                            </h3>
                            <span className="font-mono text-xs text-[#9E7B26] tabular-nums">
                              {count} biens
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 mt-1">{COUNTRY_CITIES[code]}</p>
                        </div>
                        <p className="text-[11px] text-slate-500 pt-2 border-t border-[#F1F3F7]">
                          Portails : {portals}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 3. Recommended Verified Listings */}
            <section className="max-w-[1320px] mx-auto px-6 pb-20">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 border-b border-[#E2E6EE] pb-5">
                <div>
                  <p className="text-xs font-semibold text-[#9E7B26] uppercase tracking-wider mb-1">
                    Sélection vérifiée RENTORIA
                  </p>
                  <h2 className="font-editorial text-3xl lg:text-4xl font-semibold text-[#0B1C36]">
                    Logements recommandés
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => handleNavigate('catalog')}
                  className="px-5 py-2.5 bg-[#0B1C36] text-white text-xs font-semibold hover:bg-[#13294B] cursor-pointer whitespace-nowrap"
                >
                  {t.hero.ctaCatalog}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {featuredProperties.map((prop) => (
                  <PropertyCard
                    key={prop.id}
                    property={prop}
                    t={t}
                    onSelect={handleSelectProperty}
                    onAdminEdit={isAdmin ? handleAdminEditProperty : undefined}
                  />
                ))}
              </div>
            </section>

            {/* 4. Quick Search Request & Agency Coordinates */}
            <QuickInquirySection
              t={t}
              user={
                user
                  ? { uid: user.uid, email: user.email, displayName: user.displayName }
                  : null
              }
            />
          </div>
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="bg-[#0B1C36] text-white border-t border-[#13294B]">
        <div className="max-w-[1320px] mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-12 gap-8 items-start text-xs">
          <div className="md:col-span-5 space-y-2">
            <p className="font-editorial text-2xl font-semibold tracking-wide text-white">
              RENTORIA
            </p>
            <p className="text-[#CFAF5E]">{t.hero.slogan}</p>
            <p className="text-slate-300 pt-2">{t.footer.hq}</p>
            <p className="font-mono text-slate-300">{t.footer.contact}</p>
          </div>

          <div className="md:col-span-4 space-y-2">
            <p className="font-semibold text-white mb-2">Navigation</p>
            <div className="flex flex-col items-start gap-1.5 text-slate-300">
              <button type="button" onClick={() => handleNavigate('catalog')} className="hover:text-white cursor-pointer">
                {t.nav.catalog}
              </button>
              <button type="button" onClick={() => handleNavigate('client')} className="hover:text-white cursor-pointer">
                {t.nav.clientSpace}
              </button>
              <button type="button" onClick={() => handleNavigate('legal')} className="hover:text-white cursor-pointer">
                {t.nav.legal}
              </button>
              {isAdmin && (
                <button type="button" onClick={() => handleNavigate('admin')} className="hover:text-[#CFAF5E] cursor-pointer">
                  {t.nav.admin}
                </button>
              )}
            </div>
          </div>

          <div className="md:col-span-3 space-y-2">
            <p className="font-semibold text-white mb-2">Langues</p>
            <div className="flex flex-wrap gap-2">
              {(['fr', 'en', 'de', 'it', 'es'] as LanguageCode[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  className={`px-2.5 py-1 border text-xs font-mono cursor-pointer ${
                    lang === code
                      ? 'border-[#CFAF5E] text-[#CFAF5E]'
                      : 'border-white/20 text-slate-300 hover:text-white'
                  }`}
                >
                  {code.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 px-6">
          <div className="max-w-[1320px] mx-auto flex flex-wrap justify-between gap-2 text-[11px] text-slate-400">
            <span>{t.footer.rights}</span>
            <span>Modèle sans détention de fonds · Transactions vérifiées</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <RentoriaApp />
    </ErrorBoundary>
  );
}
