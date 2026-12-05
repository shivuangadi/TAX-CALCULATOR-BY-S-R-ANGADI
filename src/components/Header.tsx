import React from 'react';
import { Bell, LogOut, Menu, User } from 'lucide-react';
import { FINANCIAL_YEARS } from '../config/constants';
import { getModuleById } from '../config/modules';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import type { ModuleId } from '../types';
import { AppLogo } from './AppLogo';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  activeModule: ModuleId;
  selectedFyId: string;
  onChangeFy: (fyId: string) => void;
  notificationCount: number;
  onOpenMobileMenu: () => void;
  onOpenNotifications: () => void;
  onOpenProfile: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeModule,
  selectedFyId,
  onChangeFy,
  notificationCount,
  onOpenMobileMenu,
  onOpenNotifications,
  onOpenProfile,
}) => {
  const { language, t } = useLanguage();
  const isKn = language === 'kn';
  const {
    authMode,
    profile,
    activeKgid,
    savedKgidProfiles,
    syncLanguagePreference,
    signOutUser,
  } = useAuth();

  const currentModule = getModuleById(activeModule);
  const moduleTitle = language === 'kn' ? currentModule.labelKn : currentModule.labelEn;

  const kgidSummary = activeKgid
    ? savedKgidProfiles.find((p) => p.kgidNo === activeKgid)
    : undefined;

  const displayName =
    authMode === 'authenticated' && profile
      ? profile.name
      : authMode === 'kgid' && activeKgid
        ? kgidSummary?.name || `KGID: ${activeKgid}`
        : t.nav.guestUser;

  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <header className="sticky top-0 z-20 h-14 lg:h-16 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-3 no-print">
      {/* Left: Mobile menu button + brand / current module title */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label={t.nav.openMenu}
          className="lg:hidden min-w-[44px] min-h-[44px] -ml-1.5 flex items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100 transition-colors shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="lg:hidden shrink-0">
          <AppLogo size="sm" />
        </div>

        <div className="min-w-0">
          <h1 className="text-sm sm:text-base font-semibold text-slate-900 truncate">
            {moduleTitle}
          </h1>
          <p className="hidden sm:block text-xs text-slate-500 truncate">
            {t.app.title} · {t.app.attribution}
          </p>
        </div>
      </div>

      {/* Right: FY selector (desktop), Language toggle, PWA Install, Notifications, Profile, Logout */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {/* Financial Year Selector (FY 2026-27) */}
        <div className="hidden md:flex items-center">
          <label htmlFor="header-fy-select" className="sr-only">
            {t.app.financialYearLabel}
          </label>
          <select
            id="header-fy-select"
            value={selectedFyId}
            onChange={(e) => onChangeFy(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-800 font-mono-tabular focus:border-[#0F2942] focus:bg-white transition-colors"
          >
            {FINANCIAL_YEARS.map((fy) => (
              <option key={fy.id} value={fy.id}>
                {language === 'kn' ? fy.labelKn : fy.labelEn}
              </option>
            ))}
          </select>
        </div>

        {/* Bilingual Switcher (Segmented Interactive Control) */}
        <div
          className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 border border-slate-200 shrink-0"
          role="group"
          aria-label="Language switcher"
        >
          <button
            type="button"
            onClick={() => void syncLanguagePreference('kn')}
            className={`min-h-[34px] px-2 sm:px-2.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              language === 'kn'
                ? 'bg-[#0F2942] text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            ಕನ್ನಡ
          </button>
          <button
            type="button"
            onClick={() => void syncLanguagePreference('en')}
            className={`min-h-[34px] px-2 sm:px-2.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              language === 'en'
                ? 'bg-[#0F2942] text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            EN
          </button>
        </div>

        {/* In-App PWA Install trigger (compact on desktop when prompt available) */}
        <div className="hidden xl:block">
          <PWAInstallButton variant="compact" />
        </div>

        {/* Notifications trigger */}
        <button
          type="button"
          onClick={onOpenNotifications}
          aria-label={t.nav.notifications}
          className="relative min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100 transition-colors shrink-0"
        >
          <Bell className="w-[18px] h-[18px]" />
          {notificationCount > 0 && (
            <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#C2410C] text-white text-[10px] font-semibold font-mono-tabular flex items-center justify-center">
              {notificationCount > 9 ? '9+' : notificationCount}
            </span>
          )}
        </button>

        {/* User Profile trigger */}
        <button
          type="button"
          onClick={onOpenProfile}
          aria-label={displayName}
          className="min-h-[40px] flex items-center gap-2 rounded-xl pl-1.5 pr-1.5 sm:pr-2.5 py-1 hover:bg-slate-100 transition-colors shrink-0"
        >
          <span className="w-8 h-8 rounded-lg bg-[#0F2942] text-white text-xs font-semibold flex items-center justify-center shrink-0">
            {(authMode === 'authenticated' || authMode === 'kgid') && initials ? (
              initials
            ) : (
              <User className="w-4 h-4" />
            )}
          </span>
          <span className="hidden sm:block text-left max-w-[125px]">
            <span className="block text-xs font-semibold text-slate-900 truncate">
              {displayName}
            </span>
            <span className="block text-[11px] text-slate-500 truncate font-mono-tabular">
              {authMode === 'authenticated'
                ? profile?.role === 'super_admin'
                  ? t.nav.roleSuperAdmin
                  : activeKgid
                    ? `KGID ${activeKgid}`
                    : t.nav.roleEmployee
                : authMode === 'kgid' && activeKgid
                  ? `KGID ${activeKgid}`
                  : t.nav.roleGuest}
            </span>
          </span>
        </button>

        {/* Direct Logout / Switch User Button */}
        <button
          type="button"
          onClick={() => void signOutUser()}
          title={isKn ? 'ಲಾಗ್ ಔಟ್ / ಹೊಸ ಬಳಕೆದಾರರ ಲಾಗಿನ್' : 'Log out / Switch User'}
          aria-label={isKn ? 'ಲಾಗ್ ಔಟ್' : 'Log out'}
          className="min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-xl border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 hover:text-red-900 text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
        >
          <LogOut className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden sm:inline">{isKn ? 'ಲಾಗ್ ಔಟ್' : 'Logout'}</span>
        </button>
      </div>
    </header>
  );
};
