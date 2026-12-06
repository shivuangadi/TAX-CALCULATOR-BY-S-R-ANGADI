import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  Bell,
  Calculator,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  FileUp,
  Layers,
  PlayCircle,
  Save,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { EMPLOYEE_CATEGORIES, FINANCIAL_YEARS } from '../config/constants';
import { getModuleById, MODULES } from '../config/modules';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useTaxWorkspace } from '../context/TaxWorkspaceContext';
import type { TutorialVideoId } from '../data/tutorialVideos';
import type { AppNotification, ModuleId } from '../types';
import { AppLogo } from '../components/AppLogo';
import { DashboardCharts } from '../components/DashboardCharts';
import { ModuleIcon } from '../components/ModuleIcon';
import { PrintableSalarySheet } from '../components/PrintableSalarySheet';
import { PrintableForm16 } from '../components/PrintableForm16';
import { downloadCombinedEmployeeReportsPdf } from '../utils/pdf/combinedReportPdfHelper';

interface DashboardPageProps {
  selectedFyId: string;
  onChangeFy: (fyId: string) => void;
  recentModules: ModuleId[];
  notifications: AppNotification[];
  onSelectModule: (id: ModuleId) => void;
  onOpenNotifications: () => void;
  onOpenAiHelp?: (tab?: 'chat' | 'videos', videoId?: TutorialVideoId) => void;
}

function formatInr(val: number): string {
  return `₹${Math.round(val).toLocaleString('en-IN')}`;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  selectedFyId,
  onChangeFy,
  recentModules,
  notifications,
  onSelectModule,
  onOpenNotifications,
  onOpenAiHelp,
}) => {
  const { language, t } = useLanguage();
  const isKn = language === 'kn';
  const { authMode, profile, activeKgid, isSuperAdmin, exitGuestMode } = useAuth();
  const {
    statementHeader,
    generatorConfig,
    rows,
    salaryTotals,
    faRecoverySummary,
    transferHraSummary,
    hideZeroColumns,
    form16Details,
    selectedRegime,
    taxComparison,
    activeTaxResult,
    savingWorkspace,
    lastSavedAt,
    saveAllEmployeeData,
  } = useTaxWorkspace();

  const salaryPdfRef = useRef<HTMLDivElement | null>(null);
  const form16Page1PdfRef = useRef<HTMLDivElement | null>(null);
  const form16Page2PdfRef = useRef<HTMLDivElement | null>(null);

  const [bundleBusy, setBundleBusy] = useState(false);
  const [bundleMsg, setBundleMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const quickAccessModules = MODULES.filter((m) => m.quickAccess);
  const selectedFy = FINANCIAL_YEARS.find((f) => f.id === selectedFyId) ?? FINANCIAL_YEARS[0];

  const categoryLabel = profile
    ? (() => {
        const found = EMPLOYEE_CATEGORIES.find((c) => c.value === profile.employeeCategory);
        return found ? (isKn ? found.labelKn : found.labelEn) : '';
      })()
    : '';

  const handleDownloadCombinedPdf = async () => {
    if (
      !salaryPdfRef.current ||
      !form16Page1PdfRef.current ||
      !form16Page2PdfRef.current
    ) {
      return;
    }

    setBundleBusy(true);
    setBundleMsg(null);
    try {
      const savedFile = await downloadCombinedEmployeeReportsPdf(
        {
          salarySheetEl: salaryPdfRef.current,
          form16Page1El: form16Page1PdfRef.current,
          form16Page2El: form16Page2PdfRef.current,
        },
        {
          employeeName: statementHeader.name || profile?.name || '',
          kgidNo: statementHeader.kgidNo || activeKgid || '',
          financialYear: selectedFy.financialYear,
          regime: selectedRegime,
        },
      );
      setBundleMsg({
        type: 'ok',
        text: isKn
          ? `ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿ + ಫಾರಂ ನಂ. 16 (3-ಪುಟಗಳ ಏಕ PDF: ${savedFile}) ಯಶಸ್ವಿಯಾಗಿ ಡೌನ್‌ಲೋಡ್ ಆಗಿದೆ!`
          : `Annual Salary Sheet + Form No. 16 combined into one 3-page A4 PDF (${savedFile}) downloaded successfully!`,
      });
    } catch {
      setBundleMsg({
        type: 'err',
        text: isKn
          ? 'ಸಂಯೋಜಿತ PDF ರಚಿಸಲು ತೊಂದರೆಯಾಯಿತು. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'
          : 'Could not generate combined PDF bundle. Please try again.',
      });
    } finally {
      setBundleBusy(false);
    }
  };

  const handleSaveAllData = async () => {
    setBundleMsg(null);
    try {
      const res = await saveAllEmployeeData();
      setBundleMsg({
        type: 'ok',
        text: res.savedToCloud
          ? isKn
            ? 'ನೌಕರರ ಎಲ್ಲಾ ಮಾಹಿತಿ ನಿಮ್ಮ ಖಾತೆಯಲ್ಲಿ ಮತ್ತು ಈ ಸಾಧನದಲ್ಲಿ ಸುರಕ್ಷಿತವಾಗಿ ಉಳಿಸಲಾಗಿದೆ!'
            : 'All employee particulars, salary sheet, tax & Form 16 data saved to cloud and device!'
          : isKn
            ? `ನೌಕರರ ಎಲ್ಲಾ ಮಾಹಿತಿ ${statementHeader.kgidNo || activeKgid ? `(KGID: ${statementHeader.kgidNo || activeKgid})` : ''} ಈ ಸಾಧನದಲ್ಲಿ ಶಾಶ್ವತವಾಗಿ ಉಳಿಸಲಾಗಿದೆ.`
            : `All employee data ${statementHeader.kgidNo || activeKgid ? `(KGID: ${statementHeader.kgidNo || activeKgid})` : ''} saved permanently on this device.`,
      });
    } catch {
      setBundleMsg({
        type: 'err',
        text: isKn
          ? 'ಮಾಹಿತಿ ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'
          : 'Could not save employee data. Please try again.',
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Guest Sign-In Notice Banner */}
      {authMode === 'guest' && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-amber-950">
              {t.dashboard.guestBannerTitle}
            </h2>
            <p className="text-xs text-amber-900 leading-relaxed max-w-2xl">
              {t.dashboard.guestBannerDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={exitGuestMode}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0F2942] text-white text-xs sm:text-sm font-semibold hover:bg-[#163656] transition-colors whitespace-nowrap shrink-0"
          >
            {t.dashboard.guestBannerCta}
          </button>
        </div>
      )}

      {/* App Header Welcome Banner with Emblem & Direct Navigation Buttons */}
      <section className="bg-gradient-to-br from-[#0F2942] via-[#123354] to-[#0B1E33] text-white rounded-2xl p-5 sm:p-7 border border-slate-800/40 shadow-sm space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4 max-w-2xl">
            <AppLogo size="xl" />
            <div className="space-y-1.5 min-w-0">
              <p className="text-xs font-semibold text-amber-300 tracking-wide">
                Tax Calculator by S R Angadi · {t.app.region}
              </p>
              {authMode === 'authenticated' && profile ? (
                <>
                  <h2 className="text-xl sm:text-2xl font-bold text-white leading-snug">
                    {t.dashboard.greetingRegistered} {profile.name}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {[
                      profile.designation,
                      profile.department,
                      profile.schoolOrOffice,
                      profile.taluk ? `${profile.taluk}, ${profile.district}` : profile.district,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                  {categoryLabel && (
                    <p className="text-xs text-slate-400">
                      {categoryLabel} ·{' '}
                      {profile.role === 'super_admin'
                        ? t.nav.roleSuperAdmin
                        : t.nav.roleEmployee}
                    </p>
                  )}
                </>
              ) : authMode === 'kgid' && activeKgid ? (
                <>
                  <h2 className="text-xl sm:text-2xl font-bold text-white leading-snug">
                    {t.dashboard.greetingRegistered}{' '}
                    {statementHeader.name || `KGID ${activeKgid}`}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {[
                      `KGID: ${activeKgid}`,
                      statementHeader.designation,
                      statementHeader.workPlace,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </>
              ) : (
                <>
                  <h2 className="text-xl sm:text-2xl font-bold text-white leading-snug">
                    {t.dashboard.greetingGuest}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {t.app.audience}
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Financial Year Context Box */}
          <div className="bg-white/10 border border-white/15 rounded-xl px-4 py-3 flex items-center justify-between sm:justify-start gap-4 shrink-0 self-start lg:self-center">
            <div className="flex items-center gap-2.5">
              <Calendar className="w-4 h-4 text-amber-300 shrink-0" />
              <div>
                <p className="text-[11px] text-slate-300">{t.app.financialYearLabel}</p>
                <p className="text-sm font-semibold font-mono-tabular text-white">
                  FY {selectedFy.financialYear} ({t.app.assessmentYearShort}{' '}
                  {selectedFy.assessmentYear})
                </p>
              </div>
            </div>
            <div className="md:hidden">
              <label htmlFor="dash-fy-select" className="sr-only">
                {t.app.financialYearLabel}
              </label>
              <select
                id="dash-fy-select"
                value={selectedFyId}
                onChange={(e) => onChangeFy(e.target.value)}
                className="h-9 rounded-lg bg-[#0B1E33] border border-white/20 px-2 text-xs text-white font-mono-tabular"
              >
                {FINANCIAL_YEARS.map((fy) => (
                  <option key={fy.id} value={fy.id}>
                    FY {fy.financialYear}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Direct Dashboard Navigation Buttons Inside Banner */}
        <div className="pt-4 border-t border-white/15 grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          <button
            type="button"
            onClick={() => onSelectModule('annual_salary')}
            className="min-h-[46px] px-3.5 py-2.5 rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 text-white text-xs sm:text-sm font-semibold flex items-center justify-between gap-2 transition-colors text-left"
          >
            <span className="inline-flex items-center gap-2 min-w-0">
              <FileSpreadsheet className="w-4 h-4 text-amber-300 shrink-0" />
              <span className="truncate">{isKn ? 'ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿ' : 'Annual Salary Sheet'}</span>
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onSelectModule('income_tax')}
            className="min-h-[46px] px-3.5 py-2.5 rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 text-white text-xs sm:text-sm font-semibold flex items-center justify-between gap-2 transition-colors text-left"
          >
            <span className="inline-flex items-center gap-2 min-w-0">
              <Calculator className="w-4 h-4 text-amber-300 shrink-0" />
              <span className="truncate">{isKn ? 'ಆದಾಯ ತೆರಿಗೆ' : 'Income Tax Sheet'}</span>
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onSelectModule('form_16')}
            className="min-h-[46px] px-3.5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0F2942] text-xs sm:text-sm font-bold flex items-center justify-between gap-2 transition-colors text-left shadow-xs"
          >
            <span className="inline-flex items-center gap-2 min-w-0">
              <FileText className="w-4 h-4 shrink-0" />
              <span className="truncate">{isKn ? 'ಫಾರಂ ನಂ. 16' : 'Form No. 16'}</span>
            </span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </button>

          {isSuperAdmin ? (
            <button
              type="button"
              onClick={() => onSelectModule('bulk_tax')}
              className="min-h-[46px] px-3.5 py-2.5 rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 text-white text-xs sm:text-sm font-semibold flex items-center justify-between gap-2 transition-colors text-left"
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <FileUp className="w-4 h-4 text-amber-300 shrink-0" />
                <span className="truncate">{isKn ? 'ಬಲ್ಕ್ Excel ಫಾರಂ' : 'Bulk Excel Forms'}</span>
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOpenAiHelp?.('videos', 'salary_guide')}
              className="min-h-[46px] px-3.5 py-2.5 rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 text-white text-xs sm:text-sm font-semibold flex items-center justify-between gap-2 transition-colors text-left"
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <PlayCircle className="w-4 h-4 text-amber-300 shrink-0" />
                <span className="truncate">{isKn ? 'ವಿಡಿಯೋ & AI ಸಹಾಯ' : 'Video & AI Help'}</span>
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            </button>
          )}
        </div>
      </section>

      {/* One-Click Annual Salary Sheet + Form 16 PDF Bundle & Save Employee Data */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-[#C2410C]">
              <Layers className="w-4 h-4 shrink-0" />
              <span>
                {isKn
                  ? 'ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿ + ಫಾರಂ ನಂ. 16 ಒಂದೇ PDF ನಲ್ಲಿ (3 A4 ಪುಟಗಳು)'
                  : 'Annual Salary Sheet + Form No. 16 in One PDF (3 A4 Pages)'}
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              {isKn
                ? 'ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿ + ಫಾರಂ ನಂ. 16 — ಏಕ PDF ಡೌನ್‌ಲೋಡ್'
                : 'Annual Salary Sheet + Form No. 16 — Combined PDF'}
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
              {isKn
                ? 'ಪುಟ 1: ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿ (A4 ಲ್ಯಾಂಡ್‌ಸ್ಕೇಪ್) · ಪುಟ 2–3: ಫಾರಂ ನಂ. 16 (A4 ಪೋರ್ಟ್ರೇಟ್, ಎಲ್ಲಾ ಬದಿ 1cm ಮಾರ್ಜಿನ್).'
                : 'Page 1: Annual Salary Sheet (A4 Landscape) · Pages 2–3: Form No. 16 (A4 Portrait, 1cm margins all around).'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onSelectModule('annual_salary')}
              className="min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-xs sm:text-sm font-semibold hover:bg-slate-50 transition-colors"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#0F2942]" />
              <span>{isKn ? 'ವೇತನ ಪಟ್ಟಿ' : 'Salary Sheet'}</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectModule('income_tax')}
              className="min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-xs sm:text-sm font-semibold hover:bg-slate-50 transition-colors"
            >
              <Calculator className="w-4 h-4 text-[#0F2942]" />
              <span>{isKn ? 'ಆದಾಯ ತೆರಿಗೆ' : 'Income Tax'}</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectModule('form_16')}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F2942] text-white text-xs sm:text-sm font-bold hover:bg-[#163656] transition-colors"
            >
              <FileText className="w-4 h-4 text-amber-300" />
              <span>{isKn ? 'ಫಾರಂ ನಂ. 16 ತೆರೆಯಿರಿ' : 'Open Form No. 16'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              disabled={savingWorkspace}
              onClick={() => void handleSaveAllData()}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-teal-700 bg-teal-50 text-teal-900 text-xs sm:text-sm font-semibold hover:bg-teal-100 disabled:opacity-60 transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>
                {savingWorkspace
                  ? isKn
                    ? 'ಉಳಿಸಲಾಗುತ್ತಿದೆ...'
                    : 'Saving...'
                  : isKn
                    ? 'ಎಲ್ಲಾ ಮಾಹಿತಿ ಉಳಿಸಿ'
                    : 'Save All Employee Data'}
              </span>
            </button>

            <button
              type="button"
              disabled={bundleBusy}
              onClick={() => void handleDownloadCombinedPdf()}
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C2410C] text-white text-xs sm:text-sm font-bold hover:bg-[#9A3412] disabled:opacity-60 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>
                {bundleBusy
                  ? isKn
                    ? 'PDF ಸಿದ್ಧವಾಗುತ್ತಿದೆ...'
                    : 'Generating 3-Page PDF...'
                  : isKn
                    ? 'ವೇತನ ಪಟ್ಟಿ + ಫಾರಂ 16 — ಒಂದೇ PDF ಡೌನ್‌ಲೋಡ್'
                    : 'Download Salary Sheet + Form 16 (1 PDF)'}
              </span>
            </button>
          </div>
        </div>

        {/* Live Employee Snapshot Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-100">
          <div className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5">
            <p className="text-[11px] text-slate-500">{isKn ? 'ನೌಕರರು / KGID' : 'Employee / KGID'}</p>
            <p className="text-xs sm:text-sm font-bold text-slate-900 truncate mt-0.5">
              {statementHeader.name || (isKn ? 'ನಮೂದಿಸಿಲ್ಲ' : 'Not entered')}
              {statementHeader.kgidNo ? ` (${statementHeader.kgidNo})` : ''}
            </p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5">
            <p className="text-[11px] text-slate-500">
              {isKn ? 'ಒಟ್ಟು ವಾರ್ಷಿಕ ಗ್ರಾಸ್' : 'Annual Gross Salary'}
            </p>
            <p className="text-xs sm:text-sm font-bold font-mono-tabular text-slate-900 mt-0.5">
              {formatInr(salaryTotals.grossSalary)}
            </p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5">
            <p className="text-[11px] text-slate-500">
              {isKn
                ? `ಆಯ್ಕೆಯಾದ ತೆರಿಗೆ (${selectedRegime === 'new' ? 'ಹೊಸ' : 'ಹಳೆಯ'})`
                : `Selected Tax (${selectedRegime === 'new' ? 'New' : 'Old'})`}
            </p>
            <p className="text-xs sm:text-sm font-bold font-mono-tabular text-[#0F2942] mt-0.5">
              {formatInr(activeTaxResult.taxWithCess)}
            </p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5">
            <p className="text-[11px] text-slate-500">
              {isKn ? 'ಉಳಿಸಿದ ಸ್ಥಿತಿ' : 'Saved Status'}
            </p>
            <p className="text-xs sm:text-sm font-semibold text-emerald-700 mt-0.5">
              {lastSavedAt
                ? `${isKn ? 'ಉಳಿಸಲಾಗಿದೆ' : 'Saved'} · ${new Date(lastSavedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`
                : isKn
                  ? 'ಸ್ವಯಂ ಉಳಿತಾಯ ಸಕ್ರಿಯ'
                  : 'Auto-saved on device'}
            </p>
          </div>
        </div>

        {bundleMsg && (
          <div
            className={`rounded-xl px-4 py-3 text-xs sm:text-sm font-medium border flex items-center gap-2 ${
              bundleMsg.type === 'ok'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{bundleMsg.text}</span>
          </div>
        )}
      </section>

      {/* Bar Graphs: 1) Annual/Monthly Salary Details, 2) Tax Details & Old vs New Slab Comparison */}
      <DashboardCharts
        isKn={isKn}
        financialYear={selectedFy.financialYear}
        assessmentYear={selectedFy.assessmentYear}
        rows={rows}
        salaryTotals={salaryTotals}
        taxComparison={taxComparison}
        selectedRegime={selectedRegime}
        onSelectModule={onSelectModule}
      />

      {/* Voice-Guided Animated Video Tutorials & AI Help Launch Strip */}
      {onOpenAiHelp && (
        <section className="bg-gradient-to-r from-slate-900 via-[#0F2942] to-[#163656] text-white rounded-2xl p-4 sm:p-5 border border-slate-800/40 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-300 uppercase tracking-wide">
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {isKn
                    ? 'ಕನ್ನಡ & English ಧ್ವನಿ ಸಹಿತ ಅನಿಮೇಟೆಡ್ ಮಾರ್ಗದರ್ಶಿ'
                    : 'Kannada & English Voice-Guided Animated Tutorials'}
                </span>
              </div>
              <h3 className="text-sm sm:text-base font-bold text-white">
                {isKn
                  ? 'ಆ್ಯಪ್ ಬಳಸುವ ವಿಧಾನ — ಹಂತ-ಹಂತದ ವಿಡಿಯೋಗಳು & AI ಸಹಾಯಕ'
                  : 'How to Use This App — Step-by-Step Animated Videos & AI Assistant'}
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onOpenAiHelp('videos', 'salary_guide')}
                className="min-h-[42px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold transition-colors"
              >
                <PlayCircle className="w-4 h-4 text-amber-300 shrink-0" />
                <span>
                  {isKn ? 'ವಿಡಿಯೋ 1: ವೇತನ ಪಟ್ಟಿ ತುಂಬುವುದು' : 'Video 1: Salary Sheet Guide'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onOpenAiHelp('videos', 'form16_guide')}
                className="min-h-[42px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold transition-colors"
              >
                <PlayCircle className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>
                  {isKn ? 'ವಿಡಿಯೋ 2: ಫಾರಂ 16 + ಏಕ PDF' : 'Video 2: Form 16 + Single PDF'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onOpenAiHelp('chat')}
                className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0F2942] text-xs font-bold transition-colors"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>{isKn ? 'AI ಸಹಾಯ ಕೇಳಿ' : 'Ask AI Help'}</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Active Notifications for Non-Admin Users (Shown ONLY when official circulars/notifications exist) */}
      {!isSuperAdmin && notifications.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col">
          <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#0F2942]" />
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                {t.dashboard.notificationsTitle}
              </h3>
            </div>
            <button
              type="button"
              onClick={onOpenNotifications}
              className="text-xs font-medium text-[#0F2942] hover:underline whitespace-nowrap"
            >
              {t.dashboard.viewAll}
            </button>
          </div>

          <ul className="pt-4 divide-y divide-slate-100">
            {notifications.slice(0, 3).map((item) => (
              <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                <p className="text-sm font-semibold text-slate-900">
                  {isKn ? item.titleKn : item.titleEn}
                </p>
                <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                  {isKn ? item.messageKn : item.messageEn}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Admin-Only Sections: Core Workspace Overview, Recent Tools, Circulars Status, Scope Cards, Build Roadmap */}
      {isSuperAdmin && (
        <>
          {/* Core 4-Step Tax Workspace Grid */}
          <section aria-labelledby="quick-access-heading">
        <div className="flex items-end justify-between gap-4 mb-3.5">
          <div>
            <h3 id="quick-access-heading" className="text-base sm:text-lg font-bold text-slate-900">
              {t.dashboard.quickAccessTitle}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">{t.dashboard.quickAccessSubtitle}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {quickAccessModules.map((mod) => {
            const label = isKn ? mod.labelKn : mod.labelEn;
            const desc = isKn ? mod.shortDescKn : mod.shortDescEn;

            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onSelectModule(mod.id)}
                className="group text-left bg-white border border-slate-200 rounded-2xl p-5 hover:border-[#0F2942]/40 hover:shadow-xs transition-all flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="w-10 h-10 rounded-xl bg-slate-100 text-[#0F2942] group-hover:bg-[#0F2942] group-hover:text-white transition-colors flex items-center justify-center shrink-0">
                      <ModuleIcon moduleId={mod.id} className="w-5 h-5" />
                    </span>
                    <span
                      className={`text-xs font-medium ${
                        mod.implementedInPhase1
                          ? 'text-emerald-700 font-semibold'
                          : mod.awaitingPdfFormat
                            ? 'text-[#C2410C]'
                            : 'font-mono-tabular text-slate-500'
                      }`}
                    >
                      {mod.implementedInPhase1
                        ? isKn
                          ? 'ಸಕ್ರಿಯ'
                          : 'Active'
                        : mod.awaitingPdfFormat
                          ? t.placeholder.awaitingPdfLabel
                          : `${t.app.phaseLabel} ${mod.phase}`}
                    </span>
                  </div>
                  <h4 className="mt-3.5 text-sm sm:text-base font-semibold text-slate-900">
                    {label}
                  </h4>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">{desc}</p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs font-medium text-[#0F2942]">
                  <span>{t.dashboard.openModule}</span>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#C2410C] group-hover:translate-x-0.5 transition-all" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recently Used Tools */}
      <section
        aria-labelledby="recent-tools-heading"
        className="bg-white border border-slate-200 rounded-2xl p-5"
      >
        <div className="flex items-center gap-2 mb-3">
          <Clock className="w-4 h-4 text-[#0F2942]" />
          <h3 id="recent-tools-heading" className="text-sm font-bold text-slate-900">
            {t.dashboard.recentlyUsedTitle}
          </h3>
        </div>

        {recentModules.length === 0 ? (
          <p className="text-xs text-slate-500 leading-relaxed">{t.dashboard.recentlyUsedEmpty}</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {recentModules.map((modId) => {
              const mod = getModuleById(modId);
              return (
                <button
                  key={modId}
                  type="button"
                  onClick={() => onSelectModule(modId)}
                  className="min-h-[48px] flex items-center gap-3 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-slate-100 text-left transition-colors"
                >
                  <ModuleIcon moduleId={modId} className="w-4 h-4 text-[#0F2942] shrink-0" />
                  <span className="text-xs font-medium text-slate-800 truncate">
                    {isKn ? mod.labelKn : mod.labelEn}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Two-Column Status: Awaiting Salary Sheet PDF + Important Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <FileUp className="w-4 h-4 text-[#C2410C]" />
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  {t.dashboard.circularsTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onSelectModule('annual_salary')}
                className="text-xs font-medium text-[#0F2942] hover:underline whitespace-nowrap"
              >
                {t.dashboard.viewAll}
              </button>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-4">
              {t.dashboard.circularsEmpty}
            </p>
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col">
          <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#0F2942]" />
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                {t.dashboard.notificationsTitle}
              </h3>
            </div>
            <button
              type="button"
              onClick={onOpenNotifications}
              className="text-xs font-medium text-[#0F2942] hover:underline whitespace-nowrap"
            >
              {t.dashboard.viewAll}
            </button>
          </div>

          <div className="pt-4 flex-1">
            {notifications.length === 0 ? (
              <p className="text-xs text-slate-500 leading-relaxed py-2">
                {t.dashboard.notificationsEmpty}
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {notifications.slice(0, 4).map((item) => (
                  <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                    <p className="text-sm font-semibold text-slate-900">
                      {isKn ? item.titleKn : item.titleEn}
                    </p>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                      {isKn ? item.messageKn : item.messageEn}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>

      {/* Focused Tax Scope Summary Cards */}
      <section aria-labelledby="useful-info-heading">
        <div className="mb-3.5">
          <h3 id="useful-info-heading" className="text-base sm:text-lg font-bold text-slate-900">
            {t.dashboard.usefulInfoTitle}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">{t.dashboard.usefulInfoSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <Wallet className="w-5 h-5 text-[#0F2942]" />
            <h4 className="mt-3 text-sm font-semibold text-slate-900">
              {t.dashboard.infoCard1Title}
            </h4>
            <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
              {t.dashboard.infoCard1Body}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <FileCheck2 className="w-5 h-5 text-emerald-700" />
            <h4 className="mt-3 text-sm font-semibold text-slate-900">
              {t.dashboard.infoCard2Title}
            </h4>
            <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
              {t.dashboard.infoCard2Body}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <FileSpreadsheet className="w-5 h-5 text-[#C2410C]" />
            <h4 className="mt-3 text-sm font-semibold text-slate-900">
              {t.dashboard.infoCard3Title}
            </h4>
            <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
              {t.dashboard.infoCard3Body}
            </p>
          </div>
        </div>
      </section>

      {/* Transparent Build Roadmap */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
        <div className="pb-4 border-b border-slate-100">
          <h3 className="text-sm sm:text-base font-bold text-slate-900">
            {t.dashboard.roadmapTitle}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">{t.dashboard.roadmapSubtitle}</p>
        </div>

        <div className="mt-4 divide-y divide-slate-100">
          {t.dashboard.roadmapPhases.map((step) => (
            <div
              key={step.phase}
              className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-5"
            >
              <div className="sm:w-28 shrink-0 flex items-center gap-1.5 text-xs font-semibold">
                {step.status === 'completed' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                ) : (
                  <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                )}
                <span
                  className={
                    step.status === 'completed' ? 'text-emerald-800' : 'text-slate-600'
                  }
                >
                  {step.phase}
                </span>
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-slate-900">{step.title}</p>
                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{step.summary}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
        </>
      )}

      {/* Off-screen Fixed-Width A4 Capture Bundle for One-Click 3-Page Combined PDF (Salary Sheet + Form 16) */}
      <div
        aria-hidden="true"
        className="fixed -left-[12000px] top-0 pointer-events-none no-print space-y-6"
      >
        <div ref={salaryPdfRef}>
          <PrintableSalarySheet
            header={statementHeader}
            financialYear={selectedFy.financialYear}
            assessmentYear={selectedFy.assessmentYear}
            rows={rows}
            totals={salaryTotals}
            hideZeroColumns={hideZeroColumns}
            faAmountTaken={generatorConfig.faAmountTaken}
            faSummary={faRecoverySummary}
            transferSummary={transferHraSummary}
          />
        </div>

        <PrintableForm16
          header={statementHeader}
          form16={form16Details}
          rows={rows}
          taxResult={activeTaxResult}
          comparison={taxComparison}
          page1Ref={form16Page1PdfRef}
          page2Ref={form16Page2PdfRef}
          pdfCaptureMode
        />
      </div>
    </div>
  );
};
