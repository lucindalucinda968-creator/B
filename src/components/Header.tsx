import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { LanguageCode } from '../types/rentoria';
import { LANGUAGE_NAMES, TranslationDictionary } from '../i18n/translations';

export type AppRoute = 'home' | 'catalog' | 'detail' | 'client' | 'admin' | 'legal';

interface HeaderProps {
  route: AppRoute;
  onNavigate: (route: AppRoute, sectionId?: string) => void;
  lang: LanguageCode;
  onChangeLang: (lang: LanguageCode) => void;
  t: TranslationDictionary;
  userEmail: string | null;
  isAdmin: boolean;
  onAuthAction: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  route,
  onNavigate,
  lang,
  onChangeLang,
  t,
  userEmail,
  isAdmin,
  onAuthAction,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (target: AppRoute, sectionId?: string) => {
    setMobileOpen(false);
    onNavigate(target, sectionId);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E2E6EE]">
      <div className="max-w-[1320px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single clean wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-editorial text-2xl font-semibold tracking-wide text-[#0B1C36] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#B8933A] cursor-pointer"
        >
          RENTORIA
        </button>

        {/* Zone 2: 4–5 concise single-line text nav links */}
        <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600">
          <button
            type="button"
            onClick={() => handleNav('catalog')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              route === 'catalog' || route === 'detail'
                ? 'border-[#B8933A] text-[#0B1C36]'
                : 'border-transparent hover:text-[#0B1C36]'
            }`}
          >
            {t.nav.catalog}
          </button>
          <button
            type="button"
            onClick={() => handleNav('home', 'destinations')}
            className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-[#0B1C36] transition-colors cursor-pointer"
          >
            {t.nav.destinations}
          </button>
          <button
            type="button"
            onClick={() => handleNav('home', 'quick-inquiry')}
            className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-[#0B1C36] transition-colors cursor-pointer"
          >
            {t.nav.quickSearch}
          </button>
          <button
            type="button"
            onClick={() => handleNav('client')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              route === 'client'
                ? 'border-[#B8933A] text-[#0B1C36]'
                : 'border-transparent hover:text-[#0B1C36]'
            }`}
          >
            {t.nav.clientSpace}
          </button>
          {isAdmin ? (
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                route === 'admin'
                  ? 'border-[#B8933A] text-[#0B1C36]'
                  : 'border-transparent hover:text-[#0B1C36]'
              }`}
            >
              {t.nav.admin}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleNav('legal')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                route === 'legal'
                  ? 'border-[#B8933A] text-[#0B1C36]'
                  : 'border-transparent hover:text-[#0B1C36]'
              }`}
            >
              {t.nav.legal}
            </button>
          )}
        </nav>

        {/* Zone 3: Language selector + Primary Action */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <label htmlFor="rentoria-lang-select" className="sr-only">
            Langue
          </label>
          <select
            id="rentoria-lang-select"
            value={lang}
            onChange={(e) => onChangeLang(e.target.value as LanguageCode)}
            className="h-9 px-2.5 text-xs font-medium text-[#0B1C36] bg-[#F8F9FB] border border-[#E2E6EE] focus:outline-none focus:border-[#0B1C36] cursor-pointer"
          >
            {(Object.keys(LANGUAGE_NAMES) as LanguageCode[]).map((code) => (
              <option key={code} value={code}>
                {code.toUpperCase()}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onAuthAction}
            className="h-9 px-4 bg-[#0B1C36] text-white text-xs font-semibold tracking-wide hover:bg-[#13294B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {userEmail ? t.nav.signOut : t.nav.signIn}
          </button>
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Menu"
          className="lg:hidden p-2 text-[#0B1C36] border border-[#E2E6EE]"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-b border-[#E2E6EE] px-6 py-4 space-y-3">
          <div className="flex flex-col gap-2 text-sm font-medium text-[#0B1C36]">
            <button type="button" onClick={() => handleNav('catalog')} className="text-left py-2 border-b border-[#F1F3F7]">
              {t.nav.catalog}
            </button>
            <button type="button" onClick={() => handleNav('home', 'destinations')} className="text-left py-2 border-b border-[#F1F3F7]">
              {t.nav.destinations}
            </button>
            <button type="button" onClick={() => handleNav('home', 'quick-inquiry')} className="text-left py-2 border-b border-[#F1F3F7]">
              {t.nav.quickSearch}
            </button>
            <button type="button" onClick={() => handleNav('client')} className="text-left py-2 border-b border-[#F1F3F7]">
              {t.nav.clientSpace}
            </button>
            {isAdmin && (
              <button type="button" onClick={() => handleNav('admin')} className="text-left py-2 border-b border-[#F1F3F7]">
                {t.nav.admin}
              </button>
            )}
            <button type="button" onClick={() => handleNav('legal')} className="text-left py-2 border-b border-[#F1F3F7]">
              {t.nav.legal}
            </button>
          </div>
          <div className="pt-2 flex items-center justify-between gap-3">
            <select
              value={lang}
              onChange={(e) => onChangeLang(e.target.value as LanguageCode)}
              className="h-10 px-3 text-xs font-medium text-[#0B1C36] bg-[#F8F9FB] border border-[#E2E6EE]"
            >
              {(Object.keys(LANGUAGE_NAMES) as LanguageCode[]).map((code) => (
                <option key={code} value={code}>
                  {LANGUAGE_NAMES[code]}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onAuthAction();
              }}
              className="h-10 px-4 bg-[#0B1C36] text-white text-xs font-semibold whitespace-nowrap"
            >
              {userEmail ? t.nav.signOut : t.nav.signIn}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
