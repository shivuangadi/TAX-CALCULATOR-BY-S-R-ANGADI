import React from 'react';
import { WifiOff } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  const { t } = useLanguage();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-md z-50 flex items-start gap-3 rounded-xl bg-amber-950 text-amber-50 border border-amber-800 px-4 py-3 shadow-lg"
    >
      <WifiOff className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
      <div className="text-xs leading-relaxed">
        <p className="font-semibold">{t.offline.bannerText}</p>
        <p className="text-amber-200 mt-0.5">{t.offline.syncNotice}</p>
      </div>
    </div>
  );
};
