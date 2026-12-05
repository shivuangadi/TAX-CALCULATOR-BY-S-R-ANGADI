import React from 'react';
import { ChevronLeft, ChevronRight, LogOut, X } from 'lucide-react';
import { MODULE_GROUPS, MODULES } from '../config/modules';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import type { ModuleId } from '../types';
import { AppLogo } from './AppLogo';
import { ModuleIcon } from './ModuleIcon';

interface SidebarProps {
  activeModule: ModuleId;
  onSelectModule: (id: ModuleId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeModule,
  onSelectModule,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  const { language, t } = useLanguage();
  const isKn = language === 'kn';
  const { isSuperAdmin, signOutUser } = useAuth();

  const visibleModules = MODULES.filter((m) => !m.adminOnly || isSuperAdmin);

  const handleSelect = (id: ModuleId) => {
    onSelectModule(id);
    onCloseMobile();
  };

  const renderNavGroups = (isCompact: boolean) => (
    <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Main navigation">
      {MODULE_GROUPS.map((group) => {
        const items = visibleModules.filter((m) => m.group === group.id);
        if (items.length === 0) return null;

        return (
          <div key={group.id}>
            {!isCompact && (
              <p className="px-3 mb-1.5 text-[11px] font-semibold tracking-wide text-slate-400">
                {language === 'kn' ? group.labelKn : group.labelEn}
              </p>
            )}
            <ul className="space-y-0.5">
              {items.map((item) => {
                const isActive = activeModule === item.id;
                const label = language === 'kn' ? item.labelKn : item.labelEn;

                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleSelect(item.id)}
                      title={isCompact ? label : undefined}
                      aria-current={isActive ? 'page' : undefined}
                      className={`w-full min-h-[44px] flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors duration-150 ${
                        isCompact ? 'justify-center px-2' : 'justify-between'
                      } ${
                        isActive
                          ? 'bg-white/12 text-white font-semibold'
                          : 'text-slate-300 hover:bg-white/6 hover:text-white font-medium'
                      }`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <ModuleIcon
                          moduleId={item.id}
                          className={`w-[18px] h-[18px] shrink-0 ${
                            isActive ? 'text-[#F59E0B]' : 'text-slate-400'
                          }`}
                        />
                        {!isCompact && <span className="truncate text-left">{label}</span>}
                      </span>
                      {!isCompact && !item.implementedInPhase1 && (
                        <span className="text-[11px] font-mono-tabular text-slate-400 shrink-0">
                          P{item.phase}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 z-30 bg-[#0F2942] text-white border-r border-slate-800/60 transition-[width] duration-200 no-print ${
          collapsed ? 'w-[76px]' : 'w-[272px]'
        }`}
      >
        <div
          className={`h-16 flex items-center border-b border-white/10 shrink-0 ${
            collapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <button
            type="button"
            onClick={() => handleSelect('dashboard')}
            className="flex items-center gap-3 min-w-0 text-left"
          >
            <AppLogo size="sm" />
            {!collapsed && (
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate leading-tight">
                  {t.app.shortTitle}
                </p>
                <p className="text-[11px] text-slate-300 truncate mt-0.5">
                  {t.app.attribution}
                </p>
              </div>
            )}
          </button>

          {!collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={t.nav.collapseSidebar}
              className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white transition-colors shrink-0"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
        </div>

        {collapsed && (
          <div className="flex justify-center py-2 border-b border-white/10">
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={t.nav.expandSidebar}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {renderNavGroups(collapsed)}

        <div className="px-3 py-3 border-t border-white/10 shrink-0 space-y-2.5">
          <button
            type="button"
            onClick={() => void signOutUser()}
            title={isKn ? 'ಲಾಗ್ ಔಟ್ / ಹೊಸ ಬಳಕೆದಾರ' : 'Log Out / Switch User'}
            className={`w-full min-h-[42px] rounded-xl bg-white/10 hover:bg-red-500/25 text-red-200 hover:text-white text-xs font-semibold transition-colors flex items-center gap-2.5 ${
              collapsed ? 'justify-center px-2' : 'px-3'
            }`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && (
              <span className="truncate">
                {isKn ? 'ಲಾಗ್ ಔಟ್ / ಹೊಸ ಬಳಕೆದಾರ' : 'Log Out / Switch User'}
              </span>
            )}
          </button>

          {!collapsed && (
            <div className="px-1 text-[11px] text-slate-400">
              <p className="font-medium text-slate-200 truncate">{t.app.attribution}</p>
              <p className="mt-0.5 truncate">{t.app.region}</p>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Slide-Over Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[296px] max-w-[85vw] h-full bg-[#0F2942] text-white flex flex-col shadow-2xl">
            <div className="h-16 flex items-center justify-between px-4 border-b border-white/10 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <AppLogo size="sm" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white truncate leading-tight">
                    {t.app.shortTitle}
                  </p>
                  <p className="text-[11px] text-slate-300 truncate mt-0.5">
                    {t.app.attribution}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label={t.nav.closeMenu}
                className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-xl text-slate-200 hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {renderNavGroups(false)}

            <div className="px-4 py-3 border-t border-white/10 text-xs text-slate-300 shrink-0 space-y-3">
              <button
                type="button"
                onClick={() => {
                  onCloseMobile();
                  void signOutUser();
                }}
                className="w-full min-h-[44px] px-3 rounded-xl bg-red-500/20 hover:bg-red-500/35 text-red-100 text-xs font-semibold transition-colors flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>{isKn ? 'ಲಾಗ್ ಔಟ್ / ಹೊಸ ಬಳಕೆದಾರ' : 'Log Out / Switch User'}</span>
              </button>
              <div>
                <p className="font-medium text-white">{t.app.title}</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {t.app.attribution} · {t.app.region}
                </p>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
