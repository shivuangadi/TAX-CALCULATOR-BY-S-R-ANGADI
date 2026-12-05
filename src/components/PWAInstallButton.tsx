import React, { useState } from 'react';
import { CheckCircle2, Download, Share, Smartphone, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'full';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'compact' }) => {
  const { t } = useLanguage();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    if (variant === 'compact') {
      return null;
    }
    return (
      <div className="flex items-center gap-2 text-sm text-emerald-700 font-medium">
        <CheckCircle2 className="w-4 h-4 shrink-0" />
        <span>{t.settings.pwaInstalledStatus}</span>
      </div>
    );
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={
          variant === 'compact'
            ? 'inline-flex items-center justify-center gap-2 min-h-[40px] px-3 py-1.5 rounded-lg bg-[#0F2942] text-white text-xs font-medium hover:bg-[#163656] transition-colors whitespace-nowrap shrink-0'
            : 'inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0F2942] text-white text-sm font-medium hover:bg-[#163656] transition-colors whitespace-nowrap'
        }
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{t.settings.pwaInstallButton}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={
            variant === 'compact'
              ? 'inline-flex items-center justify-center gap-2 min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-800 text-xs font-medium hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0'
              : 'inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-800 text-sm font-medium hover:bg-slate-50 transition-colors whitespace-nowrap'
          }
        >
          <Smartphone className="w-4 h-4 shrink-0" />
          <span>{t.settings.pwaIosButton}</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="w-full max-w-sm rounded-2xl bg-white border border-slate-200 p-6 shadow-lg">
              <div className="flex items-start justify-between gap-3">
                <h3 id="ios-install-title" className="text-base font-semibold text-slate-900">
                  {t.settings.pwaIosModalTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="min-w-[40px] min-h-[40px] -mt-2 -mr-2 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
                  aria-label={t.settings.close}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="mt-4 space-y-3 text-sm text-slate-700 leading-relaxed">
                <p className="flex items-start gap-2.5">
                  <Share className="w-4 h-4 text-[#0F2942] shrink-0 mt-1" />
                  <span>{t.settings.pwaIosStep1}</span>
                </p>
                <p>{t.settings.pwaIosStep2}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full min-h-[44px] rounded-xl bg-[#0F2942] text-white text-sm font-medium hover:bg-[#163656] transition-colors"
              >
                {t.settings.close}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  if (variant === 'full') {
    return (
      <p className="text-xs text-slate-600 leading-relaxed">{t.settings.pwaManualHint}</p>
    );
  }

  return null;
};
