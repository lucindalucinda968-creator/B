import React, { useMemo, useState } from 'react';
import { CheckSquare, FileUp, Globe, RefreshCw, RotateCcw, ShieldCheck, Sparkles, Square } from 'lucide-react';
import {
  AvailabilityStatus,
  CountryCode,
  ImportPartnerFeed,
  IntegrationMode,
  ParsedImportCandidate,
  RightsMode,
} from '../types/rentoria';
import { TranslationDictionary } from '../i18n/translations';
import { INTEGRATION_MODE_LABELS, PORTAL_CONNECTORS } from '../data/portalConnectors';
import { publishImportedBatchAdmin, saveImportFeedAdmin } from '../services/firestoreService';
import { formatEuro } from '../utils/calculations';

interface AdminImportsWorkspaceProps {
  t: TranslationDictionary;
  feeds: ImportPartnerFeed[];
  onRefreshData: () => Promise<void>;
  onCatalogMutated: () => void;
  onStatusBanner: (msg: string) => void;
}

export const AdminImportsWorkspace: React.FC<AdminImportsWorkspaceProps> = ({
  t,
  feeds,
  onRefreshData,
  onCatalogMutated,
  onStatusBanner,
}) => {
  const [selectedConnectorId, setSelectedConnectorId] = useState<string>(PORTAL_CONNECTORS[0].id);
  const selectedSpec = useMemo(
    () => PORTAL_CONNECTORS.find((c) => c.id === selectedConnectorId) || PORTAL_CONNECTORS[0],
    [selectedConnectorId]
  );

  const existingFeed = useMemo(
    () => feeds.find((f) => f.id === selectedSpec.id),
    [feeds, selectedSpec.id]
  );

  const [mode, setMode] = useState<IntegrationMode>(
    existingFeed?.integrationMode || selectedSpec.defaultMode
  );
  const [agreementRef, setAgreementRef] = useState(
    existingFeed?.agreementRef || selectedSpec.defaultAgreementRef
  );
  const [writtenAuthRef, setWrittenAuthRef] = useState(
    existingFeed?.writtenAuthorizationRef || `AUTH-ECRITE-${selectedSpec.defaultAgreementRef}`
  );
  const [feedEndpoint, setFeedEndpoint] = useState(existingFeed?.feedEndpoint || '');
  const [autoSyncEnabled, setAutoSyncEnabled] = useState(Boolean(existingFeed?.autoSyncEnabled));
  const [syncIntervalHours, setSyncIntervalHours] = useState(
    existingFeed?.syncIntervalHours || 24
  );
  const [diffusionAuthorized, setDiffusionAuthorized] = useState(
    existingFeed?.diffusionAuthorized ?? true
  );

  const [ingestMethod, setIngestMethod] = useState<'payload' | 'remote_url'>('payload');
  const [rightsMode, setRightsMode] = useState<RightsMode>('reproduce_original');
  const [rawContent, setRawContent] = useState('');
  const [remoteUrl, setRemoteUrl] = useState('');
  const [apiBearerToken, setApiBearerToken] = useState('');

  const [parsing, setParsing] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [synthesizingId, setSynthesizingId] = useState<string | null>(null);
  const [candidates, setCandidates] = useState<ParsedImportCandidate[]>([]);
  const [selectedRefs, setSelectedRefs] = useState<Record<string, boolean>>({});
  const [rightsAttested, setRightsAttested] = useState(false);
  const [localError, setLocalError] = useState('');

  const selectPortal = (connectorId: string) => {
    setSelectedConnectorId(connectorId);
    const spec = PORTAL_CONNECTORS.find((c) => c.id === connectorId) || PORTAL_CONNECTORS[0];
    const saved = feeds.find((f) => f.id === spec.id);
    setMode(saved?.integrationMode || spec.defaultMode);
    setAgreementRef(saved?.agreementRef || spec.defaultAgreementRef);
    setWrittenAuthRef(
      saved?.writtenAuthorizationRef || `AUTH-ECRITE-${spec.defaultAgreementRef}`
    );
    setFeedEndpoint(saved?.feedEndpoint || '');
    setRemoteUrl(saved?.feedEndpoint || '');
    setAutoSyncEnabled(Boolean(saved?.autoSyncEnabled));
    setSyncIntervalHours(saved?.syncIntervalHours || 24);
    setDiffusionAuthorized(saved?.diffusionAuthorized ?? true);
    setCandidates([]);
    setSelectedRefs({});
    setRightsAttested(false);
    setLocalError('');
  };

  const handleSaveConnectorConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    await saveImportFeedAdmin({
      id: selectedSpec.id,
      portalName: selectedSpec.portalName,
      country: selectedSpec.country,
      integrationMode: mode,
      agreementRef: agreementRef.trim() || selectedSpec.defaultAgreementRef,
      writtenAuthorizationRef: writtenAuthRef.trim(),
      feedEndpoint: feedEndpoint.trim(),
      autoSyncEnabled,
      syncIntervalHours,
      diffusionAuthorized,
      importedCount: existingFeed?.importedCount || 0,
    });
    await onRefreshData();
    onStatusBanner(
      `Configuration de syndication enregistrée pour ${selectedSpec.portalName} (${t.countries[selectedSpec.country]}).`
    );
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setRawContent(text);
  };

  const handleParseContent = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    setParsing(true);
    try {
      const res = await fetch('/api/imports/parse-feed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawContent,
          format: 'auto',
          portalName: selectedSpec.portalName,
          country: selectedSpec.country,
          rightsMode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Échec de l’analyse du flux.');
      }
      const parsedList = (data.candidates || []) as ParsedImportCandidate[];
      setCandidates(parsedList);
      const nextSel: Record<string, boolean> = {};
      parsedList.forEach((c) => {
        nextSel[c.property.id] = true;
      });
      setSelectedRefs(nextSel);
      setRightsAttested(false);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Erreur lors de l’analyse.');
    } finally {
      setParsing(false);
    }
  };

  const handleFetchRemoteUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    if (!diffusionAuthorized) {
      setLocalError(
        'Activez d’abord l’autorisation de diffusion écrite pour ce portail avant de synchroniser.'
      );
      return;
    }
    setParsing(true);
    try {
      const res = await fetch('/api/imports/fetch-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          feedUrl: remoteUrl.trim(),
          portalName: selectedSpec.portalName,
          country: selectedSpec.country,
          apiBearerToken: apiBearerToken.trim() || undefined,
          rightsMode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Impossible de récupérer ce flux distant.');
      }
      const parsedList = (data.candidates || []) as ParsedImportCandidate[];
      setCandidates(parsedList);
      const nextSel: Record<string, boolean> = {};
      parsedList.forEach((c) => {
        nextSel[c.property.id] = true;
      });
      setSelectedRefs(nextSel);
      setRightsAttested(false);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Erreur lors de la récupération.');
    } finally {
      setParsing(false);
    }
  };

  const handleSynthesizeDescription = async (cand: ParsedImportCandidate) => {
    setSynthesizingId(cand.property.id);
    setLocalError('');
    try {
      const res = await fetch('/api/imports/synthesize-description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ property: cand.property }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Impossible de rédiger une description originale.');
      }
      handleUpdateCandidateField(cand.property.id, {
        description: String(data.description || cand.property.description),
        rightsMode: 'synthesize_from_authorized',
      });
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Erreur lors de la synthèse.');
    } finally {
      setSynthesizingId(null);
    }
  };

  const handleUpdateCandidateField = (
    propId: string,
    patch: Partial<ParsedImportCandidate['property']>
  ) => {
    setCandidates((prev) =>
      prev.map((c) =>
        c.property.id === propId ? { ...c, property: { ...c.property, ...patch } } : c
      )
    );
  };

  const handlePublishSelected = async () => {
    setLocalError('');
    if (!diffusionAuthorized) {
      setLocalError('La diffusion de ce portail n’est pas marquée comme autorisée.');
      return;
    }
    if (!rightsAttested) {
      setLocalError(
        'Veuillez cocher la certification des droits de diffusion et d’utilisation des photos.'
      );
      return;
    }
    const chosen = candidates.filter((c) => selectedRefs[c.property.id]);
    if (chosen.length === 0) {
      setLocalError('Sélectionnez au moins une annonce à publier.');
      return;
    }

    setPublishing(true);
    try {
      const publishedCount = await publishImportedBatchAdmin(chosen, {
        id: selectedSpec.id,
        portalName: selectedSpec.portalName,
        country: selectedSpec.country,
        integrationMode: mode,
        agreementRef: agreementRef.trim() || selectedSpec.defaultAgreementRef,
        writtenAuthorizationRef: writtenAuthRef.trim(),
        feedEndpoint: feedEndpoint.trim(),
        autoSyncEnabled,
        syncIntervalHours,
        diffusionAuthorized: true,
        importedCount: existingFeed?.importedCount || 0,
      });
      setCandidates([]);
      setSelectedRefs({});
      setRawContent('');
      setRightsAttested(false);
      await onRefreshData();
      onCatalogMutated();
      onStatusBanner(
        `${publishedCount} annonce(s) normalisée(s) depuis ${selectedSpec.portalName} publiée(s) dans le catalogue RENTORIA.`
      );
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Erreur lors de la publication.');
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left: 11 Official Portal Connectors */}
      <div className="lg:col-span-4 bg-white border border-[#E2E6EE] p-6 space-y-5">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-[#0B1C36]">
            Connecteurs Portails Européens
          </h2>
          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
            11 portails officiels répartis sur les 4 pays. Sélectionnez un partenaire pour configurer son accord de syndication ou importer son flux XML/JSON.
          </p>
        </div>

        <div className="space-y-5">
          {(['FR', 'DE', 'IT', 'ES'] as CountryCode[]).map((c) => {
            const countryConnectors = PORTAL_CONNECTORS.filter((p) => p.country === c);
            return (
              <div key={c} className="border-t border-[#E2E6EE] pt-3 space-y-2">
                <p className="text-xs font-semibold text-[#0B1C36] uppercase tracking-wider">
                  {t.countries[c]}
                </p>
                {countryConnectors.map((spec) => {
                  const saved = feeds.find((f) => f.id === spec.id);
                  const active = selectedSpec.id === spec.id;
                  const authorized = saved?.diffusionAuthorized ?? true;

                  return (
                    <button
                      key={spec.id}
                      type="button"
                      onClick={() => selectPortal(spec.id)}
                      className={`w-full text-left p-3 border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0B1C36] text-white border-[#0B1C36]'
                          : 'bg-[#F8F9FB] text-[#0B1C36] border-[#E2E6EE] hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-xs">{spec.portalName}</span>
                        <span
                          className={`text-[11px] font-mono ${
                            active ? 'text-[#CFAF5E]' : authorized ? 'text-[#9E7B26]' : 'text-red-700'
                          }`}
                        >
                          {authorized ? 'Autorisé' : 'Suspendu'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] opacity-80 mt-1">
                        <span>
                          {INTEGRATION_MODE_LABELS[saved?.integrationMode || spec.defaultMode]}
                        </span>
                        <span className="font-mono tabular-nums">
                          {saved?.importedCount ?? 0} import(s)
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* Right: Selected Connector Config + Ingestion Pipeline + Staging Preview */}
      <div className="lg:col-span-8 space-y-6">
        {/* 1. Agreement & Technical Connector Spec */}
        <form
          onSubmit={handleSaveConnectorConfig}
          className="bg-white border border-[#E2E6EE] p-6 space-y-4"
        >
          <div className="flex flex-wrap justify-between items-start gap-3 border-b border-[#E2E6EE] pb-4">
            <div>
              <p className="text-xs font-semibold text-[#9E7B26] uppercase tracking-wider">
                {t.countries[selectedSpec.country]} · {selectedSpec.standardSchema}
              </p>
              <h3 className="font-editorial text-2xl font-semibold text-[#0B1C36]">
                {selectedSpec.portalName} — Accord & Connecteur
              </h3>
              <p className="text-xs text-slate-600 mt-1">{selectedSpec.documentationNote}</p>
            </div>
            <div className="text-right text-[11px] text-slate-500">
              {selectedSpec.supportedProtocols.join(' · ')}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Mode d’intégration
              </label>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value as IntegrationMode)}
                className="w-full h-10 px-3 text-xs border border-[#E2E6EE] bg-[#F8F9FB]"
              >
                <option value="official_api">API Officielle</option>
                <option value="xml_feed">Flux XML (OpenImmo / Poliris)</option>
                <option value="json_feed">Flux JSON Partenaire</option>
                <option value="syndication_agreement">Accord de syndication écrit</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Référence contrat / syndication
              </label>
              <input
                type="text"
                required
                maxLength={100}
                value={agreementRef}
                onChange={(e) => setAgreementRef(e.target.value)}
                className="w-full h-10 px-3 text-xs font-mono border border-[#E2E6EE] bg-[#F8F9FB]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Autorisation écrite portail / annonceur
              </label>
              <input
                type="text"
                maxLength={160}
                value={writtenAuthRef}
                onChange={(e) => setWrittenAuthRef(e.target.value)}
                placeholder="Réf. mandat / autorisation écrite"
                className="w-full h-10 px-3 text-xs font-mono border border-[#E2E6EE] bg-[#F8F9FB]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-8">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                URL du flux HTTPS autorisé (facultatif)
              </label>
              <input
                type="url"
                maxLength={400}
                value={feedEndpoint}
                onChange={(e) => {
                  setFeedEndpoint(e.target.value);
                  setRemoteUrl(e.target.value);
                }}
                placeholder="https://partner-feed.exemple.eu/rentoria.xml"
                className="w-full h-10 px-3 text-xs font-mono border border-[#E2E6EE] bg-[#F8F9FB]"
              />
            </div>
            <div className="sm:col-span-4">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Fréquence sync (heures)
              </label>
              <input
                type="number"
                min={1}
                max={168}
                value={syncIntervalHours}
                onChange={(e) => setSyncIntervalHours(Number(e.target.value) || 24)}
                className="w-full h-10 px-3 text-xs font-mono border border-[#E2E6EE] bg-[#F8F9FB]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="flex flex-wrap gap-5 text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={diffusionAuthorized}
                  onChange={(e) => setDiffusionAuthorized(e.target.checked)}
                />
                <span>Autorisation écrite & droits de diffusion valides</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoSyncEnabled}
                  onChange={(e) => setAutoSyncEnabled(e.target.checked)}
                />
                <span>Synchronisation périodique activée</span>
              </label>
            </div>

            <button
              type="submit"
              className="px-4 py-2 bg-[#0B1C36] text-white text-xs font-semibold hover:bg-[#13294B] cursor-pointer"
            >
              Enregistrer la configuration
            </button>
          </div>
        </form>

        {/* 2. Automated Ingestion Pipeline (XML/JSON File, Paste, or HTTPS API) */}
        <div className="bg-white border border-[#E2E6EE] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E6EE] pb-4">
            <h3 className="font-editorial text-2xl font-semibold text-[#0B1C36]">
              Ingestion & Normalisation Automatique
            </h3>

            <div className="flex items-center gap-1 p-1 bg-[#F1F3F7] border border-[#E2E6EE]">
              <button
                type="button"
                onClick={() => setIngestMethod('payload')}
                className={`px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  ingestMethod === 'payload' ? 'bg-white text-[#0B1C36]' : 'text-slate-600'
                }`}
              >
                Flux XML / JSON ou Fichier
              </button>
              <button
                type="button"
                onClick={() => setIngestMethod('remote_url')}
                className={`px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  ingestMethod === 'remote_url' ? 'bg-white text-[#0B1C36]' : 'text-slate-600'
                }`}
              >
                API / URL HTTPS distante
              </button>
            </div>
          </div>

          {/* Reproduction rights policy */}
          <div className="bg-[#F8F9FB] border border-[#E2E6EE] p-4 space-y-2">
            <label className="block text-xs font-semibold text-[#0B1C36]">
              Politique de reproduction des textes et descriptions
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <button
                type="button"
                onClick={() => setRightsMode('reproduce_original')}
                className={`p-3 border text-left cursor-pointer ${
                  rightsMode === 'reproduce_original'
                    ? 'bg-white border-[#0B1C36] text-[#0B1C36]'
                    : 'bg-transparent border-[#E2E6EE] text-slate-600'
                }`}
              >
                <span className="font-semibold block">
                  Droits de reproduction accordés
                </span>
                <span className="text-[11px] opacity-85">
                  Conserver intégralement les titres, descriptions et photographies d’origine autorisées.
                </span>
              </button>
              <button
                type="button"
                onClick={() => setRightsMode('synthesize_from_authorized')}
                className={`p-3 border text-left cursor-pointer ${
                  rightsMode === 'synthesize_from_authorized'
                    ? 'bg-white border-[#0B1C36] text-[#0B1C36]'
                    : 'bg-transparent border-[#E2E6EE] text-slate-600'
                }`}
              >
                <span className="font-semibold block">
                  Droits limités aux faits autorisés
                </span>
                <span className="text-[11px] opacity-85">
                  Créer une description originale RENTORIA à partir des données factuelles réutilisables.
                </span>
              </button>
            </div>
          </div>

          {ingestMethod === 'payload' ? (
            <form onSubmit={handleParseContent} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setRawContent(selectedSpec.samplePayload)}
                    className="px-3 py-1.5 border border-[#E2E6EE] bg-[#F8F9FB] text-xs font-medium text-[#0B1C36] hover:bg-[#F1F3F7] cursor-pointer"
                  >
                    Charger flux {selectedSpec.sampleFeedFormat.toUpperCase()} {selectedSpec.portalName}
                  </button>

                  <label className="px-3 py-1.5 border border-[#E2E6EE] bg-[#F8F9FB] text-xs font-medium text-[#0B1C36] hover:bg-[#F1F3F7] inline-flex items-center gap-1.5 cursor-pointer">
                    <FileUp className="w-3.5 h-3.5" />
                    <span>Importer fichier .xml / .json</span>
                    <input
                      type="file"
                      accept=".xml,.json,.txt"
                      onChange={handleFileUpload}
                      className="sr-only"
                    />
                  </label>
                </div>

                <span className="text-[11px] text-slate-500">
                  Détection auto OpenImmo · Poliris · XML · JSON
                </span>
              </div>

              <textarea
                rows={9}
                required
                value={rawContent}
                onChange={(e) => setRawContent(e.target.value)}
                placeholder={`Collez un flux ${selectedSpec.standardSchema} ou chargez l'exemple ci-dessus...`}
                className="w-full p-3 text-xs font-mono border border-[#E2E6EE] bg-[#F8F9FB] text-[#0B1C36]"
              />

              <button
                type="submit"
                disabled={parsing || !rawContent.trim()}
                className="px-5 py-2.5 bg-[#0B1C36] text-white text-xs font-semibold inline-flex items-center gap-2 hover:bg-[#13294B] disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${parsing ? 'animate-spin' : ''}`} />
                <span>{parsing ? 'Analyse en cours...' : 'Analyser & normaliser le flux'}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleFetchRemoteUrl} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Point de terminaison HTTPS autorisé ({selectedSpec.portalName})
                </label>
                <input
                  type="url"
                  required
                  value={remoteUrl}
                  onChange={(e) => setRemoteUrl(e.target.value)}
                  placeholder="https://api.partenaire-immobilier.eu/v1/export.xml"
                  className="w-full h-10 px-3 text-xs font-mono border border-[#E2E6EE] bg-[#F8F9FB]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Jeton API Bearer partenaire (optionnel, utilisé uniquement pour cet appel serveur)
                </label>
                <input
                  type="password"
                  value={apiBearerToken}
                  onChange={(e) => setApiBearerToken(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full h-10 px-3 text-xs font-mono border border-[#E2E6EE] bg-[#F8F9FB]"
                />
              </div>
              <button
                type="submit"
                disabled={parsing || !remoteUrl.trim()}
                className="px-5 py-2.5 bg-[#0B1C36] text-white text-xs font-semibold inline-flex items-center gap-2 hover:bg-[#13294B] disabled:opacity-50 cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>{parsing ? 'Synchronisation...' : 'Synchroniser depuis l’URL autorisée'}</span>
              </button>
            </form>
          )}

          {localError && (
            <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-700">
              {localError}
            </div>
          )}
        </div>

        {/* 3. Staging & Compliance Verification Before Publication */}
        {candidates.length > 0 && (
          <div className="bg-white border border-[#0B1C36] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E6EE] pb-3">
              <div>
                <h3 className="font-editorial text-2xl font-semibold text-[#0B1C36]">
                  Contrôle avant publication ({candidates.length} annonce(s) normalisée(s))
                </h3>
                <p className="text-xs text-slate-600">
                  Vérifiez les tarifs, l’acompte, l’autorisation d’adresse et les droits de diffusion avant mise en ligne.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {candidates.map((cand) => {
                const checked = Boolean(selectedRefs[cand.property.id]);
                const isSynthesizing = synthesizingId === cand.property.id;
                return (
                  <div
                    key={cand.property.id}
                    className={`p-5 border space-y-4 ${
                      checked ? 'border-[#B8933A] bg-[#F8F9FB]' : 'border-[#E2E6EE] bg-white opacity-60'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedRefs((prev) => ({
                            ...prev,
                            [cand.property.id]: !checked,
                          }))
                        }
                        className="flex items-start gap-2.5 text-left cursor-pointer flex-1 min-w-[240px]"
                      >
                        {checked ? (
                          <CheckSquare className="w-4 h-4 text-[#0B1C36] mt-0.5 shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                        )}
                        <div>
                          <span className="font-mono text-[11px] text-[#9E7B26] block">
                            Source : {cand.property.sourcePortal} · Réf. {cand.externalRef} · Format{' '}
                            {cand.detectedFormat}
                          </span>
                          <span className="font-semibold text-sm text-[#0B1C36]">
                            {cand.property.title}
                          </span>
                          <span className="block text-xs text-slate-600">
                            {t.countries[cand.property.country]} · {cand.property.city} ·{' '}
                            {cand.property.neighborhood} · {t.propertyTypes[cand.property.propertyType]}
                            {cand.property.surfaceArea ? ` · ${cand.property.surfaceArea} m²` : ''}
                            {' · '}
                            {cand.property.bedrooms} ch.
                          </span>
                        </div>
                      </button>

                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <div>
                          <label className="block text-[11px] text-slate-500">Nuitée (€)</label>
                          <input
                            type="number"
                            min={10}
                            value={cand.property.pricePerNight}
                            onChange={(e) =>
                              handleUpdateCandidateField(cand.property.id, {
                                pricePerNight: Number(e.target.value) || 100,
                              })
                            }
                            className="w-24 h-8 px-2 font-mono border border-[#E2E6EE] bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-500">Surface (m²)</label>
                          <input
                            type="number"
                            min={1}
                            max={10000}
                            value={cand.property.surfaceArea || ''}
                            placeholder="m²"
                            onChange={(e) =>
                              handleUpdateCandidateField(cand.property.id, {
                                surfaceArea: Number(e.target.value) || undefined,
                              })
                            }
                            className="w-20 h-8 px-2 font-mono border border-[#E2E6EE] bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-500">Chambres</label>
                          <input
                            type="number"
                            min={0}
                            max={30}
                            value={cand.property.bedrooms}
                            onChange={(e) =>
                              handleUpdateCandidateField(cand.property.id, {
                                bedrooms: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                            className="w-16 h-8 px-2 font-mono border border-[#E2E6EE] bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-500">Acompte (%)</label>
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={cand.property.depositPercent}
                            onChange={(e) =>
                              handleUpdateCandidateField(cand.property.id, {
                                depositPercent: Number(e.target.value) || 40,
                              })
                            }
                            className="w-20 h-8 px-2 font-mono border border-[#E2E6EE] bg-white"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Photos preview strip */}
                    {cand.property.photos.length > 0 && (
                      <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                        {cand.property.photos.slice(0, 6).map((url, idx) => (
                          <div
                            key={`${url}-${idx}`}
                            className="aspect-[4/3] bg-white border border-[#E2E6EE] overflow-hidden"
                          >
                            <img
                              src={url}
                              alt={`${cand.property.title} ${idx + 1}`}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Title & Full Description with Rights Controls */}
                    <div className="space-y-2 pt-2 border-t border-[#E2E6EE]">
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">
                          Titre retenu pour RENTORIA
                        </label>
                        <input
                          type="text"
                          value={cand.property.title}
                          onChange={(e) =>
                            handleUpdateCandidateField(cand.property.id, { title: e.target.value })
                          }
                          className="w-full h-9 px-3 text-xs border border-[#E2E6EE] bg-white text-[#0B1C36]"
                        />
                      </div>

                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                          <label className="text-[11px] text-slate-500">
                            Description ({cand.property.rightsMode === 'synthesize_from_authorized'
                              ? 'Rédaction originale RENTORIA'
                              : 'Texte d’origine autorisé'})
                          </label>
                          <div className="flex flex-wrap items-center gap-2">
                            {cand.originalDescription && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateCandidateField(cand.property.id, {
                                    description: cand.originalDescription!,
                                    rightsMode: 'reproduce_original',
                                  })
                                }
                                className="px-2.5 py-1 text-[11px] border border-[#E2E6EE] bg-white text-[#0B1C36] inline-flex items-center gap-1 hover:bg-[#F1F3F7] cursor-pointer"
                              >
                                <RotateCcw className="w-3 h-3" />
                                <span>Texte d’origine</span>
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={isSynthesizing}
                              onClick={() => void handleSynthesizeDescription(cand)}
                              className="px-2.5 py-1 text-[11px] border border-[#0B1C36] bg-[#0B1C36] text-white inline-flex items-center gap-1 hover:bg-[#13294B] disabled:opacity-50 cursor-pointer"
                            >
                              <Sparkles className="w-3 h-3" />
                              <span>
                                {isSynthesizing
                                  ? 'Rédaction...'
                                  : 'Rédiger description originale'}
                              </span>
                            </button>
                          </div>
                        </div>
                        <textarea
                          rows={3}
                          value={cand.property.description}
                          onChange={(e) =>
                            handleUpdateCandidateField(cand.property.id, {
                              description: e.target.value,
                            })
                          }
                          className="w-full p-2.5 text-xs border border-[#E2E6EE] bg-white text-[#0B1C36]"
                        />
                      </div>
                    </div>

                    {/* Availability, Amenities & Conditions summary */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-2 border-t border-[#E2E6EE]">
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">
                          Disponibilité
                        </label>
                        <select
                          value={cand.property.availabilityStatus}
                          onChange={(e) =>
                            handleUpdateCandidateField(cand.property.id, {
                              availabilityStatus: e.target.value as AvailabilityStatus,
                            })
                          }
                          className="w-full h-8 px-2 text-xs border border-[#E2E6EE] bg-white"
                        >
                          <option value="available">Disponible</option>
                          <option value="limited">Disponibilité limitée</option>
                          <option value="unavailable">Indisponible</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">
                          Disponible du
                        </label>
                        <input
                          type="date"
                          value={cand.property.availableFrom || ''}
                          onChange={(e) =>
                            handleUpdateCandidateField(cand.property.id, {
                              availableFrom: e.target.value || undefined,
                            })
                          }
                          className="w-full h-8 px-2 text-xs font-mono border border-[#E2E6EE] bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">
                          Jusqu’au
                        </label>
                        <input
                          type="date"
                          value={cand.property.availableTo || ''}
                          onChange={(e) =>
                            handleUpdateCandidateField(cand.property.id, {
                              availableTo: e.target.value || undefined,
                            })
                          }
                          className="w-full h-8 px-2 text-xs font-mono border border-[#E2E6EE] bg-white"
                        />
                      </div>
                    </div>

                    <div className="text-[11px] text-slate-600 space-y-1">
                      <p>
                        <strong>Équipements :</strong> {cand.property.amenities.join(' · ')}
                      </p>
                      <p>
                        <strong>Conditions :</strong> {cand.property.rentalConditions}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 pt-2 border-t border-[#E2E6EE]">
                      <span className="font-mono tabular-nums">
                        {formatEuro(cand.property.pricePerNight)} / nuit · Durée libre dès 1 nuit · Max{' '}
                        {cand.property.maxGuests} pers.
                      </span>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={cand.property.addressAuthorized}
                          onChange={(e) =>
                            handleUpdateCandidateField(cand.property.id, {
                              addressAuthorized: e.target.checked,
                            })
                          }
                        />
                        <span>Adresse exacte autorisée</span>
                      </label>
                    </div>

                    {cand.warnings.length > 0 && (
                      <div className="text-[11px] text-[#9E7B26] space-y-0.5">
                        {cand.warnings.map((w, i) => (
                          <p key={i}>• {w}</p>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <label className="flex items-start gap-2.5 text-xs text-[#0B1C36] bg-[#F7F2E4] border border-[#CFAF5E] p-3.5 cursor-pointer">
              <input
                type="checkbox"
                checked={rightsAttested}
                onChange={(e) => setRightsAttested(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                Je certifie que l’accord de syndication ({agreementRef}), l’autorisation écrite ({writtenAuthRef || 'archivée'}) et les droits sur les photographies et descriptions sont dûment validés pour publication sur RENTORIA.
              </span>
            </label>

            <button
              type="button"
              disabled={publishing}
              onClick={handlePublishSelected}
              className="px-6 py-3 bg-[#B8933A] hover:bg-[#9E7B26] text-white text-xs font-bold tracking-wide inline-flex items-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>
                {publishing
                  ? 'Publication en cours...'
                  : 'Publier les annonces vérifiées dans RENTORIA'}
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
