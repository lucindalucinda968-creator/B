import React from 'react';
import { TranslationDictionary } from '../i18n/translations';

interface LegalComplianceViewProps {
  t: TranslationDictionary;
}

export const LegalComplianceView: React.FC<LegalComplianceViewProps> = ({ t }) => {
  return (
    <div className="max-w-[960px] mx-auto px-6 py-12 space-y-10">
      <div className="border-b border-[#E2E6EE] pb-6">
        <p className="text-xs font-semibold text-[#9E7B26] uppercase tracking-wider mb-2">
          RENTORIA SAS · Siège Social France
        </p>
        <h1 className="font-editorial text-4xl font-semibold text-[#0B1C36]">{t.legal.title}</h1>
      </div>

      <section className="space-y-3 border-b border-[#E2E6EE] pb-8">
        <h2 className="font-editorial text-2xl font-semibold text-[#0B1C36]">
          {t.legal.cguTitle}
        </h2>
        <p className="text-sm text-slate-700 leading-relaxed">
          RENTORIA est une agence immobilière internationale 100 % en ligne dont le siège social est situé au 42 Avenue Montaigne, 75008 Paris, France. La plateforme assure la recherche, la présentation d’annonces vérifiées et la coordination administrative de séjours en France, Allemagne, Italie et Espagne. Toute simulation tarifaire effectuée sur le site est fournie à titre indicatif et ne constitue ni un blocage automatique du bien ni une confirmation ferme de réservation.
        </p>
      </section>

      <section className="space-y-3 border-b border-[#E2E6EE] pb-8">
        <h2 className="font-editorial text-2xl font-semibold text-[#0B1C36]">
          {t.legal.privacyTitle}
        </h2>
        <p className="text-sm text-slate-700 leading-relaxed">
          Conformément au Règlement Général sur la Protection des Données (RGPD — UE 2016/679), les données personnelles collectées (nom, prénom, e-mail, téléphone, préférences de séjour) sont strictement limitées au traitement des demandes de réservation et à la messagerie centralisée avec les administrateurs RENTORIA. Aucune donnée personnelle n’est cédée à des tiers non autorisés. Vous disposez d’un droit d’accès, de rectification et d’effacement via votre Espace Client ou à l’adresse{' '}
          <span className="font-mono">conciergerie@rentoria-europe.eu</span>.
        </p>
      </section>

      <section className="space-y-3 border-b border-[#E2E6EE] pb-8">
        <h2 className="font-editorial text-2xl font-semibold text-[#0B1C36]">
          {t.legal.bookingTermsTitle}
        </h2>
        <p className="text-sm text-slate-700 leading-relaxed">
          Dans le modèle initial RENTORIA, notre agence agit sans détention de fonds : après envoi de la demande par le client, nos administrateurs vérifient la disponibilité auprès du propriétaire, puis transmettent au client les modalités de paiement direct de l’acompte convenu. Une fois la réception de l’acompte confirmée par le propriétaire à RENTORIA, la réservation est officiellement confirmée au client. Le solde restant est réglé selon les conditions contractuelles propres à chaque logement, affichées en permanence sous chaque photographie de la galerie.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-editorial text-2xl font-semibold text-[#0B1C36]">
          {t.legal.regulatoryTitle}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-700 leading-relaxed">
          <div className="p-4 bg-[#F8F9FB] border border-[#E2E6EE]">
            <strong className="text-[#0B1C36] block mb-1">France · Loi Hoguet & Loi ALUR</strong>
            Vérification des mandats de diffusion, transparence des honoraires et respect des plafonds municipaux de location meublée touristique (numéro d’enregistrement le cas échéant).
          </div>
          <div className="p-4 bg-[#F8F9FB] border border-[#E2E6EE]">
            <strong className="text-[#0B1C36] block mb-1">Allemagne · BGB & Zweckentfremdungsverbot</strong>
            Conformité aux réglementations communales de Berlin et Munich, délivrance de la Wohnungsgeberbestätigung pour séjours de moyenne/longue durée.
          </div>
          <div className="p-4 bg-[#F8F9FB] border border-[#E2E6EE]">
            <strong className="text-[#0B1C36] block mb-1">Italie · Codice Civile & CIN</strong>
            Respect des contrats transitoires (L. 431/98) et affichage des obligations d’enregistrement régional et de taxe de séjour.
          </div>
          <div className="p-4 bg-[#F8F9FB] border border-[#E2E6EE]">
            <strong className="text-[#0B1C36] block mb-1">Espagne · LAU & Licences autonomes</strong>
            Contrats conformes à la Ley de Arrendamientos Urbanos (LAU) pour locations saisonnières ou de résidence temporaire, et contrôle anti-fraude systématique.
          </div>
        </div>
      </section>
    </div>
  );
};
