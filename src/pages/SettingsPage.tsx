import React from 'react';
import { Globe, LogIn, LogOut, ShieldCheck, Smartphone, Wifi, WifiOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { PWAInstallButton } from '../components/PWAInstallButton';

export const SettingsPage: React.FC = () => {
  const { language, t } = useLanguage();
  const isKn = language === 'kn';
  const {
    authMode,
    profile,
    activeKgid,
    savedKgidProfiles,
    syncLanguagePreference,
    signOutUser,
    exitGuestMode,
  } = useAuth();
  const isOnline = useOnlineStatus();
  const { isInstalled } = usePWAInstall();
  const kgidInfo = activeKgid
    ? savedKgidProfiles.find((item) => item.kgidNo === activeKgid)
    : undefined;

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">{t.settings.title}</h2>
        <p className="text-xs sm:text-sm text-slate-600 mt-1">{t.settings.subtitle}</p>
      </div>

      {/* Language Preference */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <Globe className="w-5 h-5 text-[#0F2942] shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              {t.settings.languageSectionTitle}
            </h3>
            <p className="text-xs text-slate-600 mt-1">{t.settings.languageSectionDesc}</p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => void syncLanguagePreference('kn')}
                className={`min-h-[44px] px-4 rounded-xl border text-sm font-medium transition-colors ${
                  language === 'kn'
                    ? 'border-[#0F2942] bg-[#0F2942] text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {t.settings.kannadaOption}
              </button>
              <button
                type="button"
                onClick={() => void syncLanguagePreference('en')}
                className={`min-h-[44px] px-4 rounded-xl border text-sm font-medium transition-colors ${
                  language === 'en'
                    ? 'border-[#0F2942] bg-[#0F2942] text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {t.settings.englishOption}
              </button>
            </div>

            <p className="mt-3 text-xs text-slate-500">{t.settings.languageSyncedNote}</p>
          </div>
        </div>
      </section>

      {/* PWA Installation */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <Smartphone className="w-5 h-5 text-[#C2410C] shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              {t.settings.pwaSectionTitle}
            </h3>
            <p className="text-xs text-slate-600 mt-1">{t.settings.pwaSectionDesc}</p>
            <p className="mt-3 text-xs font-medium text-slate-700">
              {isInstalled ? t.settings.pwaInstalledStatus : t.settings.pwaBrowserStatus}
            </p>
            <div className="mt-4">
              <PWAInstallButton variant="full" />
            </div>
          </div>
        </div>
      </section>

      {/* Connectivity & Cache Privacy */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
        <div className="flex items-start gap-3">
          {isOnline ? (
            <Wifi className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
          ) : (
            <WifiOff className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          )}
          <div className="flex-1">
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              {t.settings.connectivityTitle}
            </h3>
            <p
              className={`mt-1.5 text-sm font-semibold ${
                isOnline ? 'text-emerald-800' : 'text-amber-800'
              }`}
            >
              {isOnline ? t.settings.onlineStatus : t.settings.offlineStatus}
            </p>
            <div className="mt-3 flex items-start gap-2 text-xs text-slate-600 leading-relaxed">
              <ShieldCheck className="w-4 h-4 text-[#0F2942] shrink-0 mt-0.5" />
              <span>{t.settings.offlineCachePrivacyNote}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Account Session Controls */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
        <h3 className="text-sm sm:text-base font-bold text-slate-900">
          {t.settings.accountSectionTitle}
        </h3>
        <p className="text-xs text-slate-600 mt-1">{t.settings.accountSectionDesc}</p>

        <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {authMode === 'authenticated' && profile ? (
            <div>
              <p className="text-xs text-slate-500">{t.settings.signedInAs}</p>
              <p className="text-sm font-semibold text-slate-900 mt-0.5">
                {profile.name}
                {profile.kgidNo ? ` · KGID ${profile.kgidNo}` : ` · ${profile.email}`}
              </p>
            </div>
          ) : authMode === 'kgid' && activeKgid ? (
            <div>
              <p className="text-xs text-slate-500">
                {isKn ? 'KGID ಖಾತೆಯ ಮೂಲಕ ಲಾಗಿನ್ ಆಗಿದ್ದೀರಿ' : 'Signed in via KGID Number'}
              </p>
              <p className="text-sm font-semibold text-slate-900 mt-0.5 font-mono-tabular">
                KGID: {activeKgid}
                {kgidInfo?.name ? ` · ${kgidInfo.name}` : ''}
              </p>
            </div>
          ) : (
            <p className="text-sm font-medium text-slate-700">{t.settings.guestSessionActive}</p>
          )}

          {authMode === 'authenticated' || authMode === 'kgid' ? (
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="min-h-[44px] px-5 py-2.5 rounded-xl border border-red-200 bg-red-50 text-red-800 text-sm font-semibold hover:bg-red-100 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
            >
              <LogOut className="w-4 h-4" />
              <span>{isKn ? 'ಲಾಗ್ ಔಟ್ / ಹೊಸ ಬಳಕೆದಾರ' : 'Log Out / Switch User'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={exitGuestMode}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0F2942] text-white text-sm font-semibold hover:bg-[#163656] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
            >
              <LogIn className="w-4 h-4" />
              <span>{isKn ? 'KGID / ಅಡ್ಮಿನ್ ಲಾಗಿನ್' : 'KGID / Admin Login'}</span>
            </button>
          )}
        </div>
      </section>
    </div>
  );
};
