/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import { DEFAULT_FINANCIAL_YEAR_ID, FINANCIAL_YEARS } from './config/constants';
import { VALID_MODULE_IDS } from './config/modules';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { TaxWorkspaceProvider } from './context/TaxWorkspaceContext';
import { AiAssistantHelp } from './components/AiAssistantHelp';
import { AppLaunchSplash } from './components/AppLaunchSplash';
import { AppLogo } from './components/AppLogo';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { NotificationsDrawer } from './components/NotificationsDrawer';
import { OfflineIndicator } from './components/OfflineIndicator';
import { Sidebar } from './components/Sidebar';
import type { TutorialVideoId } from './data/tutorialVideos';
import { AnnualSalarySheetPage } from './pages/AnnualSalarySheetPage';
import { DashboardPage } from './pages/DashboardPage';
import { Form16Page } from './pages/Form16Page';
import { IncomeTaxPage } from './pages/IncomeTaxPage';
import { ModulePlaceholderPage } from './pages/ModulePlaceholderPage';
import { ProfilePage } from './pages/ProfilePage';
import { RegistrationPage } from './pages/RegistrationPage';
import { SettingsPage } from './pages/SettingsPage';
import { WelcomeAuthPage } from './pages/WelcomeAuthPage';
import { subscribeActiveNotifications } from './services/firestoreService';
import type { AppNotification, ModuleId } from './types';

const RECENT_TOOLS_KEY = 'getc_recent_modules';

function loadRecentModules(): ModuleId[] {
  try {
    const raw = localStorage.getItem(RECENT_TOOLS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed
        .filter((item): item is ModuleId => typeof item === 'string' && VALID_MODULE_IDS.has(item as ModuleId))
        .slice(0, 4);
    }
  } catch {
    // Ignore storage read issues
  }
  return [];
}

const AppShell: React.FC = () => {
  const { authMode } = useAuth();
  const { t } = useLanguage();

  const [activeModule, setActiveModule] = useState<ModuleId>('dashboard');
  const [selectedFyId, setSelectedFyId] = useState<string>(DEFAULT_FINANCIAL_YEAR_ID);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [aiHelpOpen, setAiHelpOpen] = useState(false);
  const [aiHelpTab, setAiHelpTab] = useState<'chat' | 'videos'>('chat');
  const [aiHelpVideoId, setAiHelpVideoId] = useState<TutorialVideoId>('salary_guide');
  const [recentModules, setRecentModules] = useState<ModuleId[]>(loadRecentModules);

  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const selectedFy =
    FINANCIAL_YEARS.find((fy) => fy.id === selectedFyId) ?? FINANCIAL_YEARS[0];

  const handleOpenAiHelp = useCallback(
    (tab: 'chat' | 'videos' = 'chat', videoId: TutorialVideoId = 'salary_guide') => {
      setAiHelpTab(tab);
      setAiHelpVideoId(videoId);
      setAiHelpOpen(true);
    },
    [],
  );

  // Subscribe to active official notifications only when inside workspace
  useEffect(() => {
    if (authMode !== 'authenticated' && authMode !== 'kgid' && authMode !== 'guest') {
      return;
    }

    const unsubNotifs = subscribeActiveNotifications(
      (items) => setNotifications(items),
      () => setNotifications([]),
    );

    return () => {
      unsubNotifs();
    };
  }, [authMode]);

  const handleSelectModule = useCallback((id: ModuleId) => {
    setActiveModule(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (id !== 'dashboard' && id !== 'my_profile' && id !== 'settings') {
      setRecentModules((prev) => {
        const next = [id, ...prev.filter((item) => item !== id)].slice(0, 4);
        try {
          localStorage.setItem(RECENT_TOOLS_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage write issues
        }
        return next;
      });
    }
  }, []);

  if (authMode === 'loading') {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-6">
        <AppLogo size="lg" />
        <p className="mt-4 text-sm font-semibold text-[#0F2942]">{t.app.title}</p>
        <p className="mt-1 text-xs text-slate-500">{t.app.loading}</p>
      </div>
    );
  }

  if (authMode === 'unauthenticated') {
    return <WelcomeAuthPage />;
  }

  if (authMode === 'needs_registration') {
    return <RegistrationPage />;
  }

  const renderActiveContent = () => {
    switch (activeModule) {
      case 'dashboard':
        return (
          <DashboardPage
            selectedFyId={selectedFyId}
            onChangeFy={setSelectedFyId}
            recentModules={recentModules}
            notifications={notifications}
            onSelectModule={handleSelectModule}
            onOpenNotifications={() => setNotificationsOpen(true)}
            onOpenAiHelp={handleOpenAiHelp}
          />
        );
      case 'annual_salary':
        return (
          <AnnualSalarySheetPage
            onGoToIncomeTax={() => handleSelectModule('income_tax')}
            onOpenForm16={() => handleSelectModule('form_16')}
          />
        );
      case 'income_tax':
        return (
          <IncomeTaxPage
            onBackToSalarySheet={() => handleSelectModule('annual_salary')}
            onOpenForm16={() => handleSelectModule('form_16')}
          />
        );
      case 'form_16':
        return (
          <Form16Page
            onBackToSalarySheet={() => handleSelectModule('annual_salary')}
            onGoToIncomeTax={() => handleSelectModule('income_tax')}
            onGoToDashboard={() => handleSelectModule('dashboard')}
          />
        );
      case 'my_profile':
        return <ProfilePage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return (
          <ModulePlaceholderPage
            moduleId={activeModule}
            selectedFyId={selectedFyId}
            onBackToDashboard={() => handleSelectModule('dashboard')}
          />
        );
    }
  };

  return (
    <TaxWorkspaceProvider selectedFyId={selectedFyId}>
      <div className="min-h-screen bg-[#F8FAFC] print:bg-white text-[#0F172A]">
        <Sidebar
          activeModule={activeModule}
          onSelectModule={handleSelectModule}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <div
          className={`min-h-screen flex flex-col transition-[padding] duration-200 print:pl-0 ${
            sidebarCollapsed ? 'lg:pl-[76px]' : 'lg:pl-[272px]'
          }`}
        >
          <Header
            activeModule={activeModule}
            selectedFyId={selectedFyId}
            onChangeFy={setSelectedFyId}
            notificationCount={notifications.length}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onOpenNotifications={() => setNotificationsOpen(true)}
            onOpenProfile={() => handleSelectModule('my_profile')}
          />

          <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 print:max-w-none print:p-0">
            {renderActiveContent()}
          </main>

          <footer className="border-t border-slate-200 bg-white px-4 sm:px-8 py-4 text-xs text-slate-500 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 no-print">
            <span>
              {t.app.title} · {t.app.attribution}
            </span>
            <span>{t.app.region}</span>
          </footer>
        </div>

        <NotificationsDrawer
          open={notificationsOpen}
          onClose={() => setNotificationsOpen(false)}
          notifications={notifications}
        />

        <AiAssistantHelp
          open={aiHelpOpen}
          initialTab={aiHelpTab}
          initialVideoId={aiHelpVideoId}
          activeModule={activeModule}
          financialYear={selectedFy.financialYear}
          onOpen={handleOpenAiHelp}
          onClose={() => setAiHelpOpen(false)}
          onNavigateModule={handleSelectModule}
        />
      </div>
    </TaxWorkspaceProvider>
  );
};

export default function App() {
  const [splashDone, setSplashDone] = useState(false);

  return (
    <ErrorBoundary>
      <LanguageProvider>
        {!splashDone && <AppLaunchSplash onDone={() => setSplashDone(true)} />}
        <AuthProvider>
          <AppShell />
          <OfflineIndicator />
        </AuthProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}
