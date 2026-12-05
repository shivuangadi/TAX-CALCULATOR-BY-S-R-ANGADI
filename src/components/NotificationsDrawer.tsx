import React from 'react';
import { Bell, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { AppNotification } from '../types';

interface NotificationsDrawerProps {
  open: boolean;
  onClose: () => void;
  notifications: AppNotification[];
}

export const NotificationsDrawer: React.FC<NotificationsDrawerProps> = ({
  open,
  onClose,
  notifications,
}) => {
  const { language, t } = useLanguage();

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-md h-full bg-white border-l border-slate-200 flex flex-col shadow-xl">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {t.notificationsDrawer.title}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">{t.notificationsDrawer.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.notificationsDrawer.close}
            className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {notifications.length === 0 ? (
            <div className="py-12 text-center">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-3">
                <Bell className="w-5 h-5" />
              </div>
              <p className="text-sm font-semibold text-slate-900">
                {t.notificationsDrawer.emptyTitle}
              </p>
              <p className="text-xs text-slate-500 mt-1.5 max-w-xs mx-auto leading-relaxed">
                {t.notificationsDrawer.emptyDesc}
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-200">
              {notifications.map((item) => {
                const title = language === 'kn' ? item.titleKn : item.titleEn;
                const message = language === 'kn' ? item.messageKn : item.messageEn;
                const dateStr = item.createdAt?.toDate
                  ? item.createdAt.toDate().toLocaleDateString(language === 'kn' ? 'kn-IN' : 'en-IN')
                  : '';

                return (
                  <li key={item.id} className="py-4 first:pt-0 last:pb-0">
                    <p className="text-sm font-semibold text-slate-900">{title}</p>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{message}</p>
                    {dateStr && (
                      <p className="text-[11px] text-slate-400 font-mono-tabular mt-2">
                        {dateStr}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
