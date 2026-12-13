import React, { useEffect, useState } from 'react';
import { Lock, Send, ShieldCheck } from 'lucide-react';
import {
  BookingMessage,
  BookingRequest,
  ClientProfile,
  LanguageCode,
  SearchInquiry,
} from '../types/rentoria';
import { TranslationDictionary } from '../i18n/translations';
import {
  clientDeclareDepositSent,
  fetchClientInquiries,
  fetchClientProfile,
  sendBookingMessage,
  subscribeBookingMessages,
  subscribeClientBookingRequests,
  upsertClientProfile,
} from '../services/firestoreService';
import { formatEuro } from '../utils/calculations';

interface ClientSpaceViewProps {
  t: TranslationDictionary;
  lang: LanguageCode;
  user: { uid: string; email: string | null; displayName: string | null } | null;
  onSignIn: () => void;
}

const WORKFLOW_STEPS = [
  'pending_verification',
  'checking_owner',
  'payment_terms_sent',
  'deposit_sent_by_client',
  'owner_confirmed_receipt',
  'confirmed',
  'balance_settled',
] as const;

export const ClientSpaceView: React.FC<ClientSpaceViewProps> = ({
  t,
  lang,
  user,
  onSignIn,
}) => {
  const [tab, setTab] = useState<'requests' | 'profile' | 'inquiries'>('requests');
  const [requests, setRequests] = useState<BookingRequest[]>([]);
  const [selectedReqId, setSelectedReqId] = useState<string | null>(null);
  const [messages, setMessages] = useState<BookingMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);

  const [inquiries, setInquiries] = useState<SearchInquiry[]>([]);
  const [profile, setProfile] = useState<ClientProfile | null>(null);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('');
  const [prefLang, setPrefLang] = useState<LanguageCode>(lang);
  const [profileSavedMsg, setProfileSavedMsg] = useState('');

  useEffect(() => {
    if (!user) return;
    const unsub = subscribeClientBookingRequests(user.uid, (rows) => {
      setRequests(rows);
      if (rows.length > 0 && !selectedReqId) {
        setSelectedReqId(rows[0].id);
      }
    });
    void fetchClientProfile(user.uid).then((prof) => {
      if (prof) {
        setProfile(prof);
        setFullName(prof.fullName);
        setPhone(prof.phone || '');
        setCountry(prof.country || '');
        setPrefLang(prof.preferredLanguage);
      } else {
        setFullName(user.displayName || '');
      }
    });
    void fetchClientInquiries(user.uid).then(setInquiries);
    return unsub;
  }, [user]);

  useEffect(() => {
    if (!user || !selectedReqId) {
      setMessages([]);
      return;
    }
    const unsub = subscribeBookingMessages(selectedReqId, setMessages);
    return unsub;
  }, [user, selectedReqId]);

  if (!user) {
    return (
      <div className="max-w-[780px] mx-auto px-6 py-20">
        <div className="bg-white border border-[#E2E6EE] p-10 text-center space-y-5">
          <div className="w-12 h-12 mx-auto bg-[#F8F9FB] border border-[#E2E6EE] flex items-center justify-center">
            <Lock className="w-5 h-5 text-[#0B1C36]" />
          </div>
          <h1 className="font-editorial text-3xl font-semibold text-[#0B1C36]">
            {t.clientSpace.title}
          </h1>
          <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
            {t.clientSpace.signInPrompt}
          </p>
          <button
            type="button"
            onClick={onSignIn}
            className="px-6 py-3 bg-[#0B1C36] text-white text-xs font-semibold tracking-wide hover:bg-[#13294B] transition-colors cursor-pointer"
          >
            {t.clientSpace.signInButton}
          </button>
        </div>
      </div>
    );
  }

  const selectedRequest = requests.find((r) => r.id === selectedReqId) || null;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSavedMsg('');
    await upsertClientProfile({
      uid: user.uid,
      fullName: fullName.trim() || user.displayName || 'Client RENTORIA',
      email: user.email || '',
      phone: phone.trim(),
      country: country.trim(),
      preferredLanguage: prefLang,
    });
    setProfileSavedMsg(t.clientSpace.profileSaved);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRequest || !newMessage.trim()) return;
    setSendingMsg(true);
    try {
      await sendBookingMessage({
        requestId: selectedRequest.id,
        senderRole: 'client',
        senderUid: user.uid,
        senderName: profile?.fullName || user.displayName || user.email || 'Client',
        messageType: 'reply',
        body: newMessage.trim(),
      });
      setNewMessage('');
    } finally {
      setSendingMsg(false);
    }
  };

  const handleDeclareDeposit = async () => {
    if (!selectedRequest) return;
    await clientDeclareDepositSent(selectedRequest.id);
    await sendBookingMessage({
      requestId: selectedRequest.id,
      senderRole: 'client',
      senderUid: user.uid,
      senderName: profile?.fullName || user.displayName || 'Client',
      messageType: 'reply',
      body: `Je confirme avoir effectué le virement de l’acompte de ${formatEuro(
        selectedRequest.depositAmount
      )} directement au propriétaire selon les modalités transmises.`,
    });
  };

  const currentStepIdx = selectedRequest
    ? WORKFLOW_STEPS.indexOf(selectedRequest.status as (typeof WORKFLOW_STEPS)[number])
    : -1;

  return (
    <div className="max-w-[1320px] mx-auto px-6 py-10 space-y-8">
      <div className="border-b border-[#E2E6EE] pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#9E7B26] uppercase tracking-wider mb-1">
            {user.email}
          </p>
          <h1 className="font-editorial text-4xl font-semibold text-[#0B1C36]">
            {t.clientSpace.title}
          </h1>
          <p className="text-sm text-slate-600 mt-1">{t.clientSpace.subtitle}</p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#F1F3F7] border border-[#E2E6EE] shrink-0">
          <button
            type="button"
            onClick={() => setTab('requests')}
            className={`px-3.5 py-2 text-xs font-semibold whitespace-nowrap cursor-pointer ${
              tab === 'requests' ? 'bg-white text-[#0B1C36] shadow-xs' : 'text-slate-600'
            }`}
          >
            {t.clientSpace.requestsTab} ({requests.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('inquiries')}
            className={`px-3.5 py-2 text-xs font-semibold whitespace-nowrap cursor-pointer ${
              tab === 'inquiries' ? 'bg-white text-[#0B1C36] shadow-xs' : 'text-slate-600'
            }`}
          >
            {t.clientSpace.inquiriesTab} ({inquiries.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('profile')}
            className={`px-3.5 py-2 text-xs font-semibold whitespace-nowrap cursor-pointer ${
              tab === 'profile' ? 'bg-white text-[#0B1C36] shadow-xs' : 'text-slate-600'
            }`}
          >
            {t.clientSpace.profileTab}
          </button>
        </div>
      </div>

      {tab === 'requests' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Request List */}
          <div className="lg:col-span-4 space-y-3">
            {requests.length === 0 ? (
              <div className="bg-white border border-[#E2E6EE] p-6 text-sm text-slate-600">
                {t.clientSpace.noRequests}
              </div>
            ) : (
              requests.map((req) => (
                <button
                  key={req.id}
                  type="button"
                  onClick={() => setSelectedReqId(req.id)}
                  className={`w-full text-left p-5 border transition-colors cursor-pointer ${
                    selectedReqId === req.id
                      ? 'bg-[#0B1C36] text-white border-[#0B1C36]'
                      : 'bg-white text-[#0B1C36] border-[#E2E6EE] hover:bg-[#F8F9FB]'
                  }`}
                >
                  <div className="flex justify-between items-baseline gap-2 mb-1">
                    <span className="text-xs font-mono opacity-80">
                      {req.checkIn} → {req.checkOut}
                    </span>
                    <span className="font-mono text-sm font-semibold tabular-nums">
                      {formatEuro(req.totalPrice)}
                    </span>
                  </div>
                  <h3 className="font-editorial text-xl font-semibold leading-snug mb-1">
                    {req.propertyTitle}
                  </h3>
                  <p className="text-xs opacity-80">
                    {t.countries[req.propertyCountry]} · {req.propertyCity} · {req.nights}{' '}
                    {t.card.nights}
                  </p>
                  <p
                    className={`text-xs mt-3 font-medium ${
                      selectedReqId === req.id ? 'text-[#CFAF5E]' : 'text-[#9E7B26]'
                    }`}
                  >
                    {t.statusLabels[req.status] || req.status}
                  </p>
                </button>
              ))
            )}
          </div>

          {/* Selected Request Detail + Messaging */}
          <div className="lg:col-span-8">
            {selectedRequest ? (
              <div className="bg-white border border-[#E2E6EE] divide-y divide-[#E2E6EE]">
                {/* Stay Financial Summary */}
                <div className="p-6 space-y-4">
                  <div className="flex flex-wrap justify-between items-start gap-4">
                    <div>
                      <span className="text-xs font-mono text-slate-500">
                        Dossier {selectedRequest.id}
                      </span>
                      <h2 className="font-editorial text-2xl font-semibold text-[#0B1C36]">
                        {selectedRequest.propertyTitle}
                      </h2>
                      <p className="text-xs text-slate-600">
                        {selectedRequest.checkIn} → {selectedRequest.checkOut} ·{' '}
                        {selectedRequest.nights} nuits · {selectedRequest.guests} personnes
                      </p>
                    </div>
                    <div className="text-right font-mono tabular-nums text-xs space-y-1">
                      <div>
                        Total séjour :{' '}
                        <strong className="text-sm text-[#0B1C36]">
                          {formatEuro(selectedRequest.totalPrice)}
                        </strong>
                      </div>
                      <div className="text-[#9E7B26]">
                        Acompte ({selectedRequest.depositPercent}%) :{' '}
                        <strong>{formatEuro(selectedRequest.depositAmount)}</strong>
                      </div>
                      <div className="text-slate-600">
                        Solde restant : <strong>{formatEuro(selectedRequest.remainingBalance)}</strong>
                      </div>
                    </div>
                  </div>

                  {/* 7-step Workflow */}
                  <div className="bg-[#F8F9FB] border border-[#E2E6EE] p-4 space-y-3">
                    <p className="text-xs font-semibold text-[#0B1C36]">
                      {t.clientSpace.workflowTitle}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                      {WORKFLOW_STEPS.map((stepKey, i) => {
                        const completed = currentStepIdx >= i;
                        return (
                          <div
                            key={stepKey}
                            className={`px-2.5 py-1.5 border ${
                              completed
                                ? 'bg-white border-[#B8933A] text-[#0B1C36] font-medium'
                                : 'bg-transparent border-transparent text-slate-400'
                            }`}
                          >
                            {t.statusLabels[stepKey]}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {selectedRequest.paymentInstructions && (
                    <div className="bg-[#F7F2E4] border border-[#CFAF5E] p-4 space-y-3">
                      <p className="text-xs font-semibold text-[#0B1C36]">
                        {t.clientSpace.paymentTermsLabel}
                      </p>
                      <p className="text-xs text-[#0B1C36] whitespace-pre-line leading-relaxed">
                        {selectedRequest.paymentInstructions}
                      </p>
                      {selectedRequest.status === 'payment_terms_sent' && (
                        <button
                          type="button"
                          onClick={handleDeclareDeposit}
                          className="px-4 py-2 bg-[#0B1C36] text-white text-xs font-semibold hover:bg-[#13294B] cursor-pointer"
                        >
                          {t.clientSpace.declareDepositBtn}
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Centralized Messaging Thread */}
                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#0B1C36] flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-[#9E7B26]" />
                      <span>{t.clientSpace.conversationTitle}</span>
                    </h3>
                    <span className="text-[11px] text-slate-500">RENTORIA Admin Desk</span>
                  </div>

                  <div className="space-y-3 max-h-[360px] overflow-y-auto bg-[#F8F9FB] border border-[#E2E6EE] p-4">
                    {messages.length === 0 ? (
                      <p className="text-xs text-slate-500">
                        Votre demande est enregistrée. Un administrateur RENTORIA va vous répondre ici très prochainement.
                      </p>
                    ) : (
                      messages.map((m) => (
                        <div
                          key={m.id}
                          className={`p-3.5 border text-xs leading-relaxed ${
                            m.senderRole === 'admin'
                              ? 'bg-[#0B1C36] text-white border-[#0B1C36] mr-6'
                              : 'bg-white text-[#0B1C36] border-[#E2E6EE] ml-6'
                          }`}
                        >
                          <div className="flex justify-between gap-2 mb-1 opacity-75 text-[11px]">
                            <span className="font-semibold">
                              {m.senderRole === 'admin' ? 'RENTORIA Administration' : m.senderName}
                            </span>
                            <span>{m.messageType}</span>
                          </div>
                          <p className="whitespace-pre-line">{m.body}</p>
                        </div>
                      ))
                    )}
                  </div>

                  <form onSubmit={handleSendMessage} className="flex gap-2">
                    <input
                      type="text"
                      maxLength={2500}
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder={t.clientSpace.sendMessagePlaceholder}
                      className="flex-1 h-10 px-3 text-sm border border-[#E2E6EE] bg-[#F8F9FB] text-[#0B1C36] focus:outline-none focus:border-[#0B1C36]"
                    />
                    <button
                      type="submit"
                      disabled={sendingMsg || !newMessage.trim()}
                      className="px-4 h-10 bg-[#0B1C36] text-white text-xs font-semibold inline-flex items-center gap-2 hover:bg-[#13294B] disabled:opacity-50 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{t.clientSpace.sendMessage}</span>
                    </button>
                  </form>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-[#E2E6EE] p-8 text-sm text-slate-500">
                Sélectionnez une demande à gauche pour consulter son suivi et vos échanges avec RENTORIA.
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'inquiries' && (
        <div className="space-y-4">
          {inquiries.length === 0 ? (
            <div className="bg-white border border-[#E2E6EE] p-6 text-sm text-slate-600">
              Aucune demande de recherche personnalisée enregistrée.
            </div>
          ) : (
            inquiries.map((inq) => (
              <div key={inq.id} className="bg-white border border-[#E2E6EE] p-6 space-y-2">
                <div className="flex justify-between text-xs text-slate-500">
                  <span>
                    {t.countries[inq.country]} {inq.city ? `· ${inq.city}` : ''}
                  </span>
                  <span className="font-mono">{inq.status}</span>
                </div>
                <p className="text-sm text-[#0B1C36]">{inq.notes}</p>
                {inq.adminReply && (
                  <div className="mt-3 p-3 bg-[#F8F9FB] border border-[#E2E6EE] text-xs text-[#0B1C36]">
                    <strong>Réponse RENTORIA : </strong>
                    {inq.adminReply}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="max-w-xl bg-white border border-[#E2E6EE] p-8 space-y-4"
        >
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
              className="w-full h-10 px-3 text-sm border border-[#E2E6EE] bg-[#F8F9FB]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">{t.detail.email}</label>
            <input
              type="email"
              disabled
              value={user.email || ''}
              className="w-full h-10 px-3 text-sm border border-[#E2E6EE] bg-[#F1F3F7] text-slate-500"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {t.detail.phone}
              </label>
              <input
                type="tel"
                maxLength={40}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full h-10 px-3 text-sm border border-[#E2E6EE] bg-[#F8F9FB]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Pays de résidence</label>
              <input
                type="text"
                maxLength={60}
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="France"
                className="w-full h-10 px-3 text-sm border border-[#E2E6EE] bg-[#F8F9FB]"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Langue préférée
            </label>
            <select
              value={prefLang}
              onChange={(e) => setPrefLang(e.target.value as LanguageCode)}
              className="w-full h-10 px-3 text-sm border border-[#E2E6EE] bg-[#F8F9FB]"
            >
              <option value="fr">Français</option>
              <option value="en">English</option>
              <option value="de">Deutsch</option>
              <option value="it">Italiano</option>
              <option value="es">Español</option>
            </select>
          </div>

          {profileSavedMsg && <p className="text-xs text-emerald-700 font-medium">{profileSavedMsg}</p>}

          <button
            type="submit"
            className="px-6 py-2.5 bg-[#0B1C36] text-white text-xs font-semibold hover:bg-[#13294B] cursor-pointer"
          >
            {t.clientSpace.saveProfile}
          </button>
        </form>
      )}
    </div>
  );
};
