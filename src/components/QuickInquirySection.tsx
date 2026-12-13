import React, { useState } from 'react';
import { CountryCode } from '../types/rentoria';
import { TranslationDictionary } from '../i18n/translations';
import { createSearchInquiry } from '../services/firestoreService';

interface QuickInquirySectionProps {
  t: TranslationDictionary;
  user: { uid: string; email: string | null; displayName: string | null } | null;
}

export const QuickInquirySection: React.FC<QuickInquirySectionProps> = ({ t, user }) => {
  const [fullName, setFullName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState<CountryCode | 'ANY'>('FR');
  const [city, setCity] = useState('');
  const [budgetMax, setBudgetMax] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sentId, setSentId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!fullName.trim() || !email.trim() || notes.trim().length < 5) {
      setError('Veuillez préciser votre nom, e-mail et votre recherche (5 caractères minimum).');
      return;
    }
    setSubmitting(true);
    try {
      const id = await createSearchInquiry({
        clientUid: user?.uid ?? null,
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        country,
        city: city.trim() || undefined,
        budgetMax: budgetMax ? Number(budgetMax) : undefined,
        notes: notes.trim(),
      });
      setSentId(id);
      setNotes('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de l’envoi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="quick-inquiry" className="bg-[#F8F9FB] border-t border-b border-[#E2E6EE] py-20">
      <div className="max-w-[1320px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-5 space-y-5">
          <p className="text-xs font-semibold tracking-wider text-[#9E7B26] uppercase">
            {t.quickInquiry.noAccountNote}
          </p>
          <h2 className="font-editorial text-3xl lg:text-4xl font-semibold text-[#0B1C36]">
            {t.quickInquiry.title}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">{t.quickInquiry.subtitle}</p>

          <div className="pt-6 border-t border-[#E2E6EE] space-y-2 text-sm text-[#0B1C36]">
            <p className="font-semibold">RENTORIA — Siège Social France</p>
            <p className="text-slate-600">42 Avenue Montaigne, 75008 Paris, France</p>
            <p className="font-mono text-xs text-slate-600">
              conciergerie@rentoria-europe.eu · +33 1 86 95 42 10
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#E2E6EE] p-8">
          {sentId ? (
            <div className="space-y-4">
              <h3 className="font-editorial text-2xl font-semibold text-[#0B1C36]">
                {t.quickInquiry.successMessage}
              </h3>
              <p className="font-mono text-xs text-slate-600">Référence : {sentId}</p>
              <button
                type="button"
                onClick={() => setSentId(null)}
                className="px-5 py-2.5 bg-[#0B1C36] text-white text-xs font-semibold cursor-pointer"
              >
                Envoyer une autre demande
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                    className="w-full h-10 px-3 text-sm border border-[#E2E6EE] bg-[#F8F9FB] text-[#0B1C36]"
                  />
                </div>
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
                    className="w-full h-10 px-3 text-sm border border-[#E2E6EE] bg-[#F8F9FB] text-[#0B1C36]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Pays</label>
                  <select
                    value={country}
                    onChange={(e) => setCountry(e.target.value as CountryCode | 'ANY')}
                    className="w-full h-10 px-3 text-sm border border-[#E2E6EE] bg-[#F8F9FB] text-[#0B1C36]"
                  >
                    <option value="FR">{t.countries.FR}</option>
                    <option value="DE">{t.countries.DE}</option>
                    <option value="IT">{t.countries.IT}</option>
                    <option value="ES">{t.countries.ES}</option>
                    <option value="ANY">{t.countries.ANY}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Ville</label>
                  <input
                    type="text"
                    maxLength={80}
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Paris, Munich, Milan..."
                    className="w-full h-10 px-3 text-sm border border-[#E2E6EE] bg-[#F8F9FB] text-[#0B1C36]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {t.quickInquiry.budgetLabel}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={budgetMax}
                    onChange={(e) => setBudgetMax(e.target.value)}
                    placeholder="250"
                    className="w-full h-10 px-3 text-sm border border-[#E2E6EE] bg-[#F8F9FB] text-[#0B1C36] font-mono"
                  />
                </div>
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
                    placeholder="+33 ..."
                    className="w-full h-10 px-3 text-sm border border-[#E2E6EE] bg-[#F8F9FB] text-[#0B1C36]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Critères de recherche
                </label>
                <textarea
                  rows={3}
                  required
                  maxLength={2000}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t.quickInquiry.notesPlaceholder}
                  className="w-full p-3 text-sm border border-[#E2E6EE] bg-[#F8F9FB] text-[#0B1C36]"
                />
              </div>

              {error && <p className="text-xs text-red-700">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 bg-[#0B1C36] hover:bg-[#13294B] text-white text-xs font-semibold tracking-wide transition-colors cursor-pointer"
              >
                {submitting ? '...' : t.quickInquiry.submit}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
