import React, { useRef, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  Calculator,
  CalendarClock,
  Check,
  CheckCircle2,
  CloudUpload,
  CopyCheck,
  Download,
  Eye,
  EyeOff,
  FileText,
  Info,
  Lock,
  Printer,
  RefreshCw,
  RotateCcw,
  Save,
  Share2,
  SlidersHorizontal,
  Unlock,
  UserCheck,
  X,
} from 'lucide-react';
import {
  calculateFaInstallment,
  DA_ANNOUNCEMENT_MONTHS,
  FA_RECOVERY_START_MONTHS,
  FINANCIAL_YEAR_MONTHS,
  getDa1TotalPercent,
  getDa2TotalPercent,
  getDaMonthDisplayLabel,
  getFaMonthDisplayLabel,
  getHraZoneLabel,
  HRA_SLABS,
  lookupSeventhPayIncrement,
  SEVENTH_PAY_GO_REFERENCE,
  SEVENTH_PAY_SLABS,
  SEVENTH_PAY_STAGES,
  type DaAnnouncementMonthKey,
  type DaImplementedMonthKey,
  type FaRecoveryStartMonthKey,
  type SalaryMonthKey,
  type SalaryRow,
} from '../calculations/salaryEngine';
import { getTaxRule } from '../calculations/taxRules';
import { FINANCIAL_YEARS } from '../config/constants';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useTaxWorkspace } from '../context/TaxWorkspaceContext';
import { PrintableSalarySheet } from '../components/PrintableSalarySheet';
import { PrintableTaxStatement } from '../components/PrintableTaxStatement';
import { getVisibleSalaryColumns } from '../utils/salaryColumns';
import {
  downloadAnnualSalarySheetA4Pdf,
  shareAnnualSalarySheetWhatsAppImage,
} from '../utils/pdf/salarySheetPdfHelper';

interface AnnualSalarySheetPageProps {
  onGoToIncomeTax: () => void;
  onOpenForm16?: () => void;
}

const MONTH_LABELS_KN: Record<SalaryMonthKey, string> = {
  Mar: 'ಮಾರ್ಚ್ (Mar)',
  Apr: 'ಏಪ್ರಿಲ್ (Apr)',
  May: 'ಮೇ (May)',
  Jun: 'ಜೂನ್ (Jun)',
  Jul: 'ಜುಲೈ (Jul)',
  Aug: 'ಆಗಸ್ಟ್ (Aug)',
  Sep: 'ಸೆಪ್ಟೆಂಬರ್ (Sep)',
  Oct: 'ಅಕ್ಟೋಬರ್ (Oct)',
  Nov: 'ನವೆಂಬರ್ (Nov)',
  Dec: 'ಡಿಸೆಂಬರ್ (Dec)',
  Jan: 'ಜನವರಿ (Jan)',
  Feb: 'ಫೆಬ್ರವರಿ (Feb)',
};

type EditableRowField = keyof Omit<
  SalaryRow,
  'key' | 'label' | 'isMonthlyRow' | 'grossSalary' | 'totalDed' | 'netPay'
>;

function parseNumericInput(raw: string): number {
  if (raw.trim() === '') return 0;
  const num = Number(raw);
  return Number.isFinite(num) && num >= 0 ? num : 0;
}

function formatInr(val: number): string {
  return `₹${Math.round(val).toLocaleString('en-IN')}`;
}

export const AnnualSalarySheetPage: React.FC<AnnualSalarySheetPageProps> = ({
  onGoToIncomeTax,
  onOpenForm16,
}) => {
  const { language } = useLanguage();
  const isKn = language === 'kn';
  const { isSuperAdmin } = useAuth();

  const {
    selectedFyId,
    statementHeader,
    updateHeaderField,
    generatorConfig,
    updateGeneratorField,
    rows,
    salaryTotals,
    daArrearsPreview,
    elEncashmentPreview,
    faRecoverySummary,
    transferHraSummary,
    globalDaSchedule,
    savingGlobalDa,
    savePermanentDaSchedule,
    savingWorkspace,
    lastSavedAt,
    saveAllEmployeeData,
    autoRecalcFromBasic,
    setAutoRecalcFromBasic,
    hideZeroColumns,
    setHideZeroColumns,
    applyGeneratorToTable,
    updateCell,
    applyFieldToAllMonthlyRows,
    resetTableToZero,
    taxComparison,
    activeTaxResult,
  } = useTaxWorkspace();

  const salaryExportRef = useRef<HTMLDivElement | null>(null);
  const [exportBusy, setExportBusy] = useState<'pdf' | 'whatsapp' | null>(null);
  const [exportMsg, setExportMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [daSaveMsg, setDaSaveMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [allowLocalDaEdit, setAllowLocalDaEdit] = useState(false);
  const [appliedToast, setAppliedToast] = useState(false);
  const [rowFillToast, setRowFillToast] = useState<string | null>(null);
  const [pendingFirstRowEdit, setPendingFirstRowEdit] = useState<{
    field: EditableRowField;
    label: string;
    value: number;
    rowLabel: string;
  } | null>(null);
  const [showAdvancedAllowances, setShowAdvancedAllowances] = useState(true);
  const [showPayMatrixChart, setShowPayMatrixChart] = useState(false);

  const selectedFy = FINANCIAL_YEARS.find((f) => f.id === selectedFyId) ?? FINANCIAL_YEARS[0];
  const fyRule = getTaxRule(selectedFyId, 'new');
  const startYear = fyRule.startYear;
  const endYear = fyRule.endYear;

  const da1TotalPercent = getDa1TotalPercent(generatorConfig);
  const da2TotalPercent = getDa2TotalPercent(generatorConfig);
  const isDaAnnouncementLocked = Boolean(globalDaSchedule && !isSuperAdmin && !allowLocalDaEdit);
  const incrementLookup = lookupSeventhPayIncrement(generatorConfig.startingBasicPay);
  const isManualIncrementOverride =
    incrementLookup !== null &&
    generatorConfig.incrementMonth !== 'none' &&
    generatorConfig.incrementHikeAmount !== incrementLookup.incrementAmount;

  const { visibleIncomeCols, visibleDeductionCols, showFestivalAdvance, hiddenCount } =
    getVisibleSalaryColumns(salaryTotals, hideZeroColumns);
  const faInstallmentPreview = calculateFaInstallment(generatorConfig.faAmountTaken);

  const handleSavePermanentDa = async () => {
    setDaSaveMsg(null);
    try {
      await savePermanentDaSchedule();
      setDaSaveMsg({
        type: 'ok',
        text: isKn
          ? `${selectedFy.financialYear} ನ DA1 & DA2 ಘೋಷಣೆಗಳನ್ನು ಎಲ್ಲಾ ನೌಕರರಿಗೆ ಶಾಶ್ವತವಾಗಿ ಉಳಿಸಲಾಗಿದೆ.`
          : `DA1 & DA2 announcements for FY ${selectedFy.financialYear} saved permanently for all employees.`,
      });
    } catch {
      setDaSaveMsg({
        type: 'err',
        text: isKn
          ? 'ಶಾಶ್ವತ DA ವಿವರ ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಅಡ್ಮಿನ್ ಖಾತೆಯಿಂದ ಸೈನ್ ಇನ್ ಆಗಿ ಪ್ರಯತ್ನಿಸಿ.'
          : 'Could not save permanent DA schedule. Please ensure you are signed in as Super Admin.',
      });
    }
  };

  const handleSaveEmployeeData = async () => {
    setExportMsg(null);
    try {
      const res = await saveAllEmployeeData();
      setExportMsg({
        type: 'ok',
        text: res.savedToCloud
          ? isKn
            ? 'ನೌಕರರ ಎಲ್ಲಾ ಮಾಹಿತಿ (ವೇತನ, ತೆರಿಗೆ, ಫಾರ್ಮ್ 16) ನಿಮ್ಮ ಖಾತೆಯಲ್ಲಿ ಮತ್ತು ಸಾಧನದಲ್ಲಿ ಸುರಕ್ಷಿತವಾಗಿ ಉಳಿಸಲಾಗಿದೆ!'
            : 'All employee data (Particulars, Salary, Tax & Form 16) saved to your cloud account and this device!'
          : isKn
            ? `ನೌಕರರ ಎಲ್ಲಾ ಮಾಹಿತಿ ${statementHeader.kgidNo ? `(KGID: ${statementHeader.kgidNo})` : ''} ಈ ಸಾಧನದಲ್ಲಿ ಶಾಶ್ವತವಾಗಿ ಉಳಿಸಲಾಗಿದೆ — ಮುಂದಿನ ಬಾರಿ ನೇರವಾಗಿ ತೆರೆಯುತ್ತದೆ.`
            : `All employee data ${statementHeader.kgidNo ? `(KGID: ${statementHeader.kgidNo})` : ''} saved permanently on this device — no need to re-enter next time.`,
      });
    } catch {
      setExportMsg({
        type: 'err',
        text: isKn
          ? 'ಮಾಹಿತಿ ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'
          : 'Could not save employee data. Please try again.',
      });
    }
  };

  const handleDownloadSalaryPdf = async () => {
    if (!salaryExportRef.current) return;
    setExportBusy('pdf');
    setExportMsg(null);
    try {
      const savedFile = await downloadAnnualSalarySheetA4Pdf(salaryExportRef.current, {
        employeeName: statementHeader.name,
        kgidNo: statementHeader.kgidNo,
        financialYear: selectedFy.financialYear,
      });
      setExportMsg({
        type: 'ok',
        text: isKn
          ? `ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿ A4 PDF (${savedFile}) ಯಶಸ್ವಿಯಾಗಿ ಡೌನ್‌ಲೋಡ್ ಆಗಿದೆ.`
          : `Annual Salary Sheet A4 PDF (${savedFile}) downloaded successfully.`,
      });
    } catch {
      setExportMsg({
        type: 'err',
        text: isKn
          ? 'ವೇತನ ಪಟ್ಟಿ PDF ರಚಿಸಲು ತೊಂದರೆಯಾಯಿತು. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'
          : 'Could not generate Salary Sheet PDF. Please try again.',
      });
    } finally {
      setExportBusy(null);
    }
  };

  const handleShareSalaryWhatsApp = async () => {
    if (!salaryExportRef.current) return;
    setExportBusy('whatsapp');
    setExportMsg(null);
    try {
      const res = await shareAnnualSalarySheetWhatsAppImage(salaryExportRef.current, {
        employeeName: statementHeader.name,
        kgidNo: statementHeader.kgidNo,
        financialYear: selectedFy.financialYear,
      });
      setExportMsg({
        type: 'ok',
        text:
          res.method === 'web_share'
            ? isKn
              ? 'ವೇತನ ಪಟ್ಟಿ ಚಿತ್ರ ಹಂಚಿಕೆ ಮೆನು ತೆರೆಯಲಾಗಿದೆ.'
              : 'Share menu opened for Annual Salary Sheet image.'
            : isKn
              ? `ವೇತನ ಪಟ್ಟಿ PNG ಚಿತ್ರ (${res.filename}) ಡೌನ್‌ಲೋಡ್ ಆಗಿದೆ — ಈಗ WhatsApp ನಲ್ಲಿ ನೇರವಾಗಿ ಶೇರ್ ಮಾಡಬಹುದು.`
              : `Annual Salary Sheet image (${res.filename}) downloaded — ready to share on WhatsApp.`,
      });
    } catch {
      setExportMsg({
        type: 'err',
        text: isKn
          ? 'WhatsApp ಚಿತ್ರ ರಚಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'
          : 'Could not create WhatsApp image. Please try again.',
      });
    } finally {
      setExportBusy(null);
    }
  };

  const handleApplyGenerator = (e: React.FormEvent) => {
    e.preventDefault();
    applyGeneratorToTable();
    setPendingFirstRowEdit(null);
    setAppliedToast(true);
    window.setTimeout(() => setAppliedToast(false), 2500);
  };

  const handleCellChange = (
    rowIndex: number,
    row: SalaryRow,
    field: EditableRowField,
    ariaLabel: string,
    nextVal: number,
  ) => {
    updateCell(rowIndex, field, nextVal);
    if (rowIndex === 0) {
      setPendingFirstRowEdit({
        field,
        label: ariaLabel,
        value: nextVal,
        rowLabel: row.label,
      });
    }
  };

  const handleConfirmApplyBelow = () => {
    if (!pendingFirstRowEdit) return;
    applyFieldToAllMonthlyRows(pendingFirstRowEdit.field, pendingFirstRowEdit.value);
    const msg = isKn
      ? `"${pendingFirstRowEdit.label}" (${formatInr(pendingFirstRowEdit.value)}) ಅನ್ನು ಎಲ್ಲಾ 12 ತಿಂಗಳ ಸಾಲುಗಳಿಗೆ ಅನ್ವಯಿಸಲಾಗಿದೆ.`
      : `Applied ${pendingFirstRowEdit.label} (${formatInr(pendingFirstRowEdit.value)}) to all 12 monthly rows (Mar–Feb).`;
    setPendingFirstRowEdit(null);
    setRowFillToast(msg);
    window.setTimeout(() => setRowFillToast(null), 3000);
  };

  const handlePrint = () => {
    window.print();
  };

  const renderNumberCell = (
    rowIndex: number,
    row: SalaryRow,
    field: EditableRowField,
    ariaLabel: string,
    extraClass = '',
  ) => {
    const val = row[field];
    return (
      <td className={`border border-slate-200 p-0.5 ${extraClass}`}>
        <input
          type="number"
          inputMode="numeric"
          min={0}
          aria-label={`${row.label} ${ariaLabel}`}
          value={val === 0 ? '' : val}
          placeholder="0"
          onChange={(e) =>
            handleCellChange(rowIndex, row, field, ariaLabel, parseNumericInput(e.target.value))
          }
          className="w-[68px] sm:w-[74px] h-8 px-1.5 text-right text-xs font-mono-tabular text-slate-900 bg-transparent hover:bg-slate-50 focus:bg-white focus:outline-2 focus:outline-[#0F2942] rounded-sm"
        />
      </td>
    );
  };

  return (
    <div className="space-y-6">
      {/* Interactive Workspace (Hidden on A4 Print) */}
      <div className="space-y-6 no-print">
        {/* Top Header & Quick Actions */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#C2410C]">
              {isKn
                ? `ಅಧಿಕೃತ ವೇತನ ಪಟ್ಟಿ ಮಾದರಿ · FY ${selectedFy.financialYear} (AY ${selectedFy.assessmentYear})`
                : `Official Statement Format · FY ${selectedFy.financialYear} (AY ${selectedFy.assessmentYear})`}
            </p>
            <h2 className="mt-1 text-lg sm:text-xl font-bold text-slate-900">
              {isKn
                ? 'ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿ ಮತ್ತು ಡೈನಮಿಕ್ ಲೆಕ್ಕಾಚಾರ (Mar–Feb)'
                : 'Dynamic Annual Salary Sheet (Mar–Feb)'}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-600">
              {isKn
                ? 'ಮೂಲ ವೇತನ, ವೇತನ ಬಡ್ತಿ ತಿಂಗಳು, DA%, HRA% ಮತ್ತು NPS ಆಯ್ಕೆ ಹಾಕಿ — 12 ತಿಂಗಳ ವೇತನ, DA ಬಾಕಿ, EL ಎನ್‌ಕ್ಯಾಶ್‌ಮೆಂಟ್ ಮತ್ತು ಕಡಿತಗಳು ತಕ್ಷಣ ಲೆಕ್ಕವಾಗುತ್ತವೆ.'
                : 'Enter Basic Pay, Increment Month, DA%, HRA%, and NPS status to auto-fill the exact 16-row official salary statement (Mar–Feb + Arrears & Encashment).'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={savingWorkspace}
              onClick={() => void handleSaveEmployeeData()}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-700 text-white text-xs sm:text-sm font-semibold hover:bg-teal-800 disabled:opacity-60 transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>
                {savingWorkspace
                  ? isKn
                    ? 'ಉಳಿಸಲಾಗುತ್ತಿದೆ...'
                    : 'Saving...'
                  : isKn
                    ? 'ಎಲ್ಲಾ ಮಾಹಿತಿ ಉಳಿಸಿ'
                    : 'Save All Data'}
              </span>
            </button>
            <button
              type="button"
              disabled={exportBusy !== null}
              onClick={() => void handleShareSalaryWhatsApp()}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs sm:text-sm font-semibold hover:bg-emerald-700 disabled:opacity-60 transition-colors"
            >
              <Share2 className="w-4 h-4" />
              <span>
                {exportBusy === 'whatsapp'
                  ? isKn
                    ? 'ಚಿತ್ರ ಸಿದ್ಧವಾಗುತ್ತಿದೆ...'
                    : 'Creating PNG...'
                  : isKn
                    ? 'WhatsApp ಚಿತ್ರ'
                    : 'WhatsApp Image'}
              </span>
            </button>
            <button
              type="button"
              disabled={exportBusy !== null}
              onClick={() => void handleDownloadSalaryPdf()}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#C2410C] text-white text-xs sm:text-sm font-semibold hover:bg-[#9A3412] disabled:opacity-60 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>
                {exportBusy === 'pdf'
                  ? isKn
                    ? 'PDF ಸಿದ್ಧವಾಗುತ್ತಿದೆ...'
                    : 'Generating PDF...'
                  : isKn
                    ? 'ವೇತನ ಪಟ್ಟಿ A4 PDF'
                    : 'Download A4 PDF'}
              </span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              aria-label={isKn ? 'ಮುದ್ರಿಸಿ' : 'Print'}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-50 transition-colors"
            >
              <Printer className="w-4 h-4 text-[#0F2942]" />
            </button>
            <button
              type="button"
              onClick={onGoToIncomeTax}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0F2942] text-white text-xs sm:text-sm font-semibold hover:bg-[#163656] transition-colors"
            >
              <Calculator className="w-4 h-4" />
              <span>{isKn ? 'ಆದಾಯ ತೆರಿಗೆ' : 'Income Tax'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {exportMsg && (
          <div
            className={`rounded-xl px-4 py-3 text-xs sm:text-sm font-medium border flex items-center gap-2 ${
              exportMsg.type === 'ok'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{exportMsg.text}</span>
          </div>
        )}

        {/* Employee Particulars for Statement Header */}
        <section className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-[#0F2942]" />
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                {isKn ? 'ನೌಕರರ ವಿವರಗಳು (ಟ್ಯಾಕ್ಸ್ ಸ್ಟೇಟ್‌ಮೆಂಟ್ ಶೀರ್ಷಿಕೆಗೆ)' : 'Employee Particulars (Statement Header)'}
              </h3>
            </div>
            {lastSavedAt && (
              <span className="text-[11px] font-medium text-emerald-700">
                {isKn ? 'ಉಳಿಸಲಾಗಿದೆ:' : 'Saved:'}{' '}
                {new Date(lastSavedAt).toLocaleTimeString('en-IN', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            )}
          </div>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div>
              <label
                htmlFor="stmt-kgid"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                {isKn ? 'KGID ಸಂಖ್ಯೆ' : 'KGID No'}
              </label>
              <input
                id="stmt-kgid"
                type="text"
                value={statementHeader.kgidNo}
                onChange={(e) => updateHeaderField('kgidNo', e.target.value)}
                placeholder={isKn ? 'ಉದಾ: 2285108' : 'e.g., 2285108'}
                className="w-full h-11 rounded-xl border border-slate-300 px-3 text-sm font-mono-tabular text-slate-900 focus:border-[#0F2942]"
              />
            </div>

            <div>
              <label
                htmlFor="stmt-name"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                {isKn ? 'ನೌಕರರ ಹೆಸರು' : 'Employee Name'}
              </label>
              <input
                id="stmt-name"
                type="text"
                value={statementHeader.name}
                onChange={(e) => updateHeaderField('name', e.target.value)}
                placeholder={isKn ? 'ಪೂರ್ಣ ಹೆಸರು' : 'Full Name'}
                className="w-full h-11 rounded-xl border border-slate-300 px-3 text-sm text-slate-900 focus:border-[#0F2942]"
              />
            </div>

            <div>
              <label
                htmlFor="stmt-desig"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                {isKn ? 'ಹುದ್ದೆ (Designation)' : 'Designation'}
              </label>
              <input
                id="stmt-desig"
                type="text"
                value={statementHeader.designation}
                onChange={(e) => updateHeaderField('designation', e.target.value)}
                placeholder={isKn ? 'ಉದಾ: ಸಹ ಶಿಕ್ಷಕರು / AM' : 'e.g., Assistant Teacher / AM'}
                className="w-full h-11 rounded-xl border border-slate-300 px-3 text-sm text-slate-900 focus:border-[#0F2942]"
              />
            </div>

            <div>
              <label
                htmlFor="stmt-mobile"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                {isKn ? 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ' : 'Mobile'}
              </label>
              <input
                id="stmt-mobile"
                type="tel"
                value={statementHeader.mobile}
                onChange={(e) => updateHeaderField('mobile', e.target.value)}
                placeholder="98450XXXXX"
                className="w-full h-11 rounded-xl border border-slate-300 px-3 text-sm font-mono-tabular text-slate-900 focus:border-[#0F2942]"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="stmt-workplace"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                {isKn ? 'ಕೆಲಸದ ಸ್ಥಳ / ಶಾಲೆ (Work Place)' : 'Work Place (School / Office)'}
              </label>
              <input
                id="stmt-workplace"
                type="text"
                value={statementHeader.workPlace}
                onChange={(e) => updateHeaderField('workPlace', e.target.value)}
                placeholder={isKn ? 'ಶಾಲೆ ಅಥವಾ ಕಛೇರಿ ಹೆಸರು' : 'School or Office Name'}
                className="w-full h-11 rounded-xl border border-slate-300 px-3 text-sm text-slate-900 focus:border-[#0F2942]"
              />
            </div>

            <div>
              <label
                htmlFor="stmt-pan"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                {isKn ? 'PAN ಸಂಖ್ಯೆ (ಮುದ್ರಣಕ್ಕೆ ಮಾತ್ರ)' : 'PAN Card (Print only)'}
              </label>
              <input
                id="stmt-pan"
                type="text"
                maxLength={10}
                value={statementHeader.panCard}
                onChange={(e) => updateHeaderField('panCard', e.target.value.toUpperCase())}
                placeholder="ABCDE1234F"
                className="w-full h-11 rounded-xl border border-slate-300 px-3 text-sm font-mono-tabular uppercase text-slate-900 focus:border-[#0F2942]"
              />
            </div>

            <div>
              <label
                htmlFor="stmt-recipient"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                {isKn ? 'Recipient Number (ಐಚ್ಛಿಕ)' : 'Recipient Number (Optional)'}
              </label>
              <input
                id="stmt-recipient"
                type="text"
                value={statementHeader.recipientNumber}
                onChange={(e) => updateHeaderField('recipientNumber', e.target.value)}
                placeholder={isKn ? 'ಉದಾ: K2 ID' : 'e.g., K2 Recipient ID'}
                className="w-full h-11 rounded-xl border border-slate-300 px-3 text-sm font-mono-tabular text-slate-900 focus:border-[#0F2942]"
              />
            </div>
          </div>
        </section>

        {/* Dynamic Auto-Generator Form */}
        <form
          onSubmit={handleApplyGenerator}
          className="bg-white border border-slate-200 rounded-2xl p-5 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3.5 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#0F2942]" />
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                {isKn
                  ? 'ಡೈನಮಿಕ್ ವೇತನ ಲೆಕ್ಕಾಚಾರ ಸೆಟ್ಟಿಂಗ್ಸ್ (Basic, ಬಡ್ತಿ, DA%, HRA%, NPS)'
                  : 'Dynamic Salary Auto-Generator (Basic, Increment, DA%, HRA%, NPS)'}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setShowAdvancedAllowances((v) => !v)}
              className="text-xs font-semibold text-[#0F2942] hover:underline self-start sm:self-auto"
            >
              {showAdvancedAllowances
                ? isKn
                  ? 'ಮಾಸಿಕ ಭತ್ಯೆ/ಕಡಿತಗಳನ್ನು ಮರೆಮಾಡಿ'
                  : 'Hide Monthly Allowances & Deductions'
                : isKn
                  ? 'ಮಾಸಿಕ ಭತ್ಯೆ/ಕಡಿತಗಳನ್ನು ತೋರಿಸಿ'
                  : 'Show Monthly Allowances & Deductions'}
            </button>
          </div>

          {/* Row 1: Basic Pay + Increment Month + Increment Hike Amount */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="gen-basic"
                className="block text-xs font-semibold text-slate-800 mb-1"
              >
                {isKn ? 'ಆರಂಭಿಕ ಮೂಲ ವೇತನ (March Basic Pay ₹)' : 'Starting Basic Pay (March ₹)'}
              </label>
              <input
                id="gen-basic"
                type="number"
                inputMode="numeric"
                list="seventh-pay-stages"
                min={0}
                value={generatorConfig.startingBasicPay || ''}
                placeholder={isKn ? 'ಉದಾ: 54175' : 'e.g., 54175'}
                onChange={(e) =>
                  updateGeneratorField('startingBasicPay', parseNumericInput(e.target.value))
                }
                className="w-full h-11 rounded-xl border border-slate-300 px-3 text-sm font-mono-tabular font-semibold text-slate-900 focus:border-[#0F2942]"
              />
              <datalist id="seventh-pay-stages">
                {SEVENTH_PAY_STAGES.map((stage) => (
                  <option key={stage} value={stage} />
                ))}
              </datalist>
            </div>

            <div>
              <label
                htmlFor="gen-inc-month"
                className="block text-xs font-semibold text-slate-800 mb-1"
              >
                {isKn ? 'ವೇತನ ಬಡ್ತಿ ತಿಂಗಳು (Month of Increment)' : 'Month of Increment'}
              </label>
              <select
                id="gen-inc-month"
                value={generatorConfig.incrementMonth}
                onChange={(e) =>
                  updateGeneratorField(
                    'incrementMonth',
                    e.target.value as SalaryMonthKey | 'none',
                  )
                }
                className="w-full h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#0F2942]"
              >
                <option value="none">
                  {isKn ? 'ಬಡ್ತಿ ಇಲ್ಲ (No Increment)' : 'No Increment'}
                </option>
                {FINANCIAL_YEAR_MONTHS.map((m) => (
                  <option key={m} value={m}>
                    {isKn ? MONTH_LABELS_KN[m] : m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <label
                  htmlFor="gen-inc-hike"
                  className="block text-xs font-semibold text-slate-800"
                >
                  {isKn ? 'ಬಡ್ತಿ ಹೆಚ್ಚಳ ಮೊತ್ತ (Increment Hike ₹)' : 'Increment Hike Amount (₹)'}
                </label>
                {incrementLookup && generatorConfig.incrementMonth !== 'none' && (
                  isManualIncrementOverride ? (
                    <button
                      type="button"
                      onClick={() =>
                        updateGeneratorField('incrementHikeAmount', incrementLookup.incrementAmount)
                      }
                      className="text-[11px] font-semibold text-[#0F2942] hover:underline"
                    >
                      {isKn
                        ? `7ನೇ ವೇತನಕ್ಕೆ ಮರುಹೊಂದಿಸಿ (+₹${incrementLookup.incrementAmount.toLocaleString('en-IN')})`
                        : `Reset to 7th Pay (+₹${incrementLookup.incrementAmount.toLocaleString('en-IN')})`}
                    </button>
                  ) : (
                    <span className="text-[11px] font-semibold text-emerald-700">
                      {isKn ? 'ಸ್ವಯಂಚಾಲಿತ (7ನೇ ವೇತನ)' : 'Auto (7th Pay)'}
                    </span>
                  )
                )}
              </div>
              <input
                id="gen-inc-hike"
                type="number"
                inputMode="numeric"
                min={0}
                disabled={generatorConfig.incrementMonth === 'none'}
                value={generatorConfig.incrementHikeAmount || ''}
                placeholder={
                  incrementLookup
                    ? `${incrementLookup.incrementAmount}`
                    : isKn
                      ? 'ಮೂಲ ವೇತನ ಹಾಕಿ'
                      : 'Enter Basic Pay'
                }
                onChange={(e) =>
                  updateGeneratorField('incrementHikeAmount', parseNumericInput(e.target.value))
                }
                className="w-full h-11 rounded-xl border border-slate-300 px-3 text-sm font-mono-tabular font-semibold text-slate-900 disabled:bg-slate-100 disabled:text-slate-400 focus:border-[#0F2942]"
              />
            </div>
          </div>

          {/* Official Karnataka 7th Pay Commission Auto-Increment Status & Interactive Stage Chart */}
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl px-3.5 py-2.5 space-y-3 text-xs text-slate-900">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  <p className="font-semibold text-emerald-950">
                    {isKn
                      ? `ಕರ್ನಾಟಕ 7ನೇ ವೇತನ ಆಯೋಗದ ಸ್ವಯಂಚಾಲಿತ ಬಡ್ತಿ ಚಾರ್ಟ್ ಸಕ್ರಿಯವಾಗಿದೆ (${SEVENTH_PAY_GO_REFERENCE})`
                      : `Karnataka 7th Pay Commission Auto-Increment Active (${SEVENTH_PAY_GO_REFERENCE})`}
                  </p>
                  {incrementLookup ? (
                    incrementLookup.isMaxStage ? (
                      <p className="text-emerald-900 mt-0.5">
                        {isKn
                          ? `₹${incrementLookup.currentBasic.toLocaleString('en-IN')} ಗರಿಷ್ಠ ವೇತನ ಹಂತವಾಗಿದೆ (Stage ${incrementLookup.stageNumber}/92). ಅಗತ್ಯವಿದ್ದರೆ ಸ್ಥಗಿತ ಬಡ್ತಿಯನ್ನು (Stagnation Increment) ಕೈಯಾರೆ ನಮೂದಿಸಬಹುದು.`
                          : `₹${incrementLookup.currentBasic.toLocaleString('en-IN')} is the top pay stage (Stage ${incrementLookup.stageNumber}/92). You may enter stagnation increment manually if applicable.`}
                      </p>
                    ) : (
                      <p className="text-emerald-900 mt-0.5 font-mono-tabular">
                        {isKn ? 'ಮುಂದಿನ ಹಂತ: ' : 'Next Stage: '}
                        <strong className="text-slate-950">
                          ₹{incrementLookup.currentBasic.toLocaleString('en-IN')}
                        </strong>{' '}
                        +{' '}
                        <strong className="text-emerald-800">
                          ₹{incrementLookup.incrementAmount.toLocaleString('en-IN')}
                        </strong>{' '}
                        →{' '}
                        <strong className="text-[#0F2942]">
                          ₹{incrementLookup.nextBasic.toLocaleString('en-IN')}
                        </strong>
                        {incrementLookup.stageNumber && (
                          <span className="text-slate-600 ml-1.5">
                            ({isKn ? `ಹಂತ ${incrementLookup.stageNumber} → ${incrementLookup.stageNumber + 1}` : `Stage ${incrementLookup.stageNumber} → ${incrementLookup.stageNumber + 1}`})
                          </span>
                        )}
                        {incrementLookup.isSlabJump && (
                          <span className="ml-1.5 font-sans font-semibold text-amber-800">
                            • {isKn ? 'ಹೊಸ ಬಡ್ತಿ ದರಕ್ಕೆ ಬದಲಾವಣೆ!' : 'Increment rate step-up!'}
                          </span>
                        )}
                      </p>
                    )
                  ) : (
                    <p className="text-emerald-900 mt-0.5">
                      {isKn
                        ? '₹27,000 ರಿಂದ ₹2,41,200 ವರೆಗಿನ ಯಾವುದೇ 7ನೇ ವೇತನ ಆಯೋಗದ ಮೂಲ ವೇತನವನ್ನು ನಮೂದಿಸಿದ ತಕ್ಷಣ ನಿಖರ ಇಂಕ್ರಿಮೆಂಟ್ ಮೊತ್ತ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಲೆಕ್ಕವಾಗುತ್ತದೆ.'
                        : 'Enter any 7th Pay Basic Pay from ₹27,000 to ₹2,41,200 and the official increment amount will fill automatically.'}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowPayMatrixChart((v) => !v)}
                className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-emerald-300 bg-white text-emerald-950 font-semibold hover:bg-emerald-100/60 transition-colors self-start sm:self-center"
              >
                <FileText className="w-3.5 h-3.5" />
                {showPayMatrixChart
                  ? isKn
                    ? 'ಚಾರ್ಟ್ ಮರೆಮಾಡಿ'
                    : 'Hide 7th Pay Chart'
                  : isKn
                    ? '7ನೇ ವೇತನ ಬಡ್ತಿ ಚಾರ್ಟ್ ನೋಡಿ (92 ಹಂತಗಳು)'
                    : 'View 7th Pay Chart (92 Stages)'}
              </button>
            </div>

            {showPayMatrixChart && (
              <div className="pt-2.5 border-t border-emerald-200 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-700">
                  <span>
                    {isKn
                      ? 'ಯಾವುದೇ ಮೂಲ ವೇತನದ ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿದರೆ ಅದು ನೇರವಾಗಿ ನಿಮ್ಮ Basic Pay ಮತ್ತು ಸ್ವಯಂಚಾಲಿತ ಇಂಕ್ರಿಮೆಂಟ್ ಆಗಿ ಭರ್ತಿಯಾಗುತ್ತದೆ.'
                      : 'Click any Pay Stage below to auto-fill your Starting Basic Pay and official increment.'}
                  </span>
                  <span className="font-semibold text-amber-900">
                    {isKn
                      ? 'ಹಳದಿ ಬಣ್ಣ: ಹೊಸ ಇಂಕ್ರಿಮೆಂಟ್ ದರದ ಆರಂಭಿಕ ಹಂತ'
                      : 'Yellow rows: First stage of each new increment slab'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 max-h-[380px] overflow-y-auto pr-1">
                  {[
                    SEVENTH_PAY_STAGES.slice(0, 33),
                    SEVENTH_PAY_STAGES.slice(33, 67),
                    SEVENTH_PAY_STAGES.slice(67),
                  ].map((columnStages, colIdx) => (
                    <div
                      key={colIdx}
                      className="bg-white border border-slate-200 rounded-lg overflow-hidden"
                    >
                      <table className="w-full text-[11px] font-mono-tabular border-collapse">
                        <thead>
                          <tr className="bg-[#0F2942] text-white">
                            <th className="py-1.5 px-2 text-center font-semibold border-r border-slate-600">
                              {isKn ? 'ಇಂಕ್ರಿಮೆಂಟ್' : 'Increment'}
                            </th>
                            <th className="py-1.5 px-2 text-right font-semibold">
                              {isKn ? 'ಮೂಲ ವೇತನ ಹಂತ' : 'Pay Stage (₹)'}
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {columnStages.map((stage) => {
                            const slabStart = SEVENTH_PAY_SLABS.find(
                              (s) => s.firstStageAfterJump === stage,
                            );
                            const isCurrent = generatorConfig.startingBasicPay === stage;
                            const isNext =
                              incrementLookup !== null &&
                              !incrementLookup.isMaxStage &&
                              incrementLookup.nextBasic === stage;
                            const stageLookup = lookupSeventhPayIncrement(stage);

                            return (
                              <tr
                                key={stage}
                                onClick={() => {
                                  updateGeneratorField('startingBasicPay', stage);
                                  setShowPayMatrixChart(false);
                                }}
                                title={
                                  stageLookup && !stageLookup.isMaxStage
                                    ? `₹${stage.toLocaleString('en-IN')} + ₹${stageLookup.incrementAmount.toLocaleString('en-IN')} → ₹${stageLookup.nextBasic.toLocaleString('en-IN')}`
                                    : `₹${stage.toLocaleString('en-IN')} (Max Stage)`
                                }
                                className={`cursor-pointer border-b border-slate-100 transition-colors ${
                                  isCurrent
                                    ? 'bg-[#0F2942] text-white font-bold'
                                    : isNext
                                      ? 'bg-emerald-100 text-emerald-950 font-bold'
                                      : slabStart
                                        ? 'bg-amber-100/90 text-slate-950 font-bold hover:bg-amber-200/80'
                                        : 'text-slate-800 hover:bg-slate-100'
                                }`}
                              >
                                <td className="py-1 px-2 text-center border-r border-slate-200/70">
                                  {slabStart ? slabStart.increment.toLocaleString('en-IN') : ''}
                                </td>
                                <td className="py-1 px-2 text-right">
                                  {stage.toLocaleString('en-IN')}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Row 2: HRA SLAB (Category C/B/A) & NPS (Decimal Rounded Up) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7">
              <label htmlFor="gen-hra" className="block text-xs font-semibold text-slate-800 mb-1.5">
                {isKn ? 'HRA SLAB (ಮನೆ ಬಾಡಿಗೆ ಭತ್ಯೆ ವರ್ಗ)' : 'HRA SLAB'}
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {HRA_SLABS.map((slab) => {
                  const isActive = generatorConfig.hraPercent === slab.percent;
                  return (
                    <button
                      key={slab.category}
                      type="button"
                      onClick={() => updateGeneratorField('hraPercent', slab.percent)}
                      className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                        isActive
                          ? 'bg-[#0F2942] text-white border-[#0F2942]'
                          : 'bg-slate-50 text-slate-800 border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {isKn ? slab.labelKn : slab.labelEn}
                    </button>
                  );
                })}
                <div className="flex items-center gap-1.5">
                  <input
                    id="gen-hra"
                    type="number"
                    step="0.1"
                    min={0}
                    max={100}
                    aria-label={isKn ? 'ಕಸ್ಟಮ್ HRA %' : 'Custom HRA %'}
                    value={generatorConfig.hraPercent}
                    onChange={(e) =>
                      updateGeneratorField('hraPercent', parseNumericInput(e.target.value))
                    }
                    className="w-20 h-11 rounded-xl border border-slate-300 px-2.5 text-sm font-mono-tabular text-slate-900 focus:border-[#0F2942]"
                  />
                  <span className="text-xs font-semibold text-slate-500">%</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <span className="block text-xs font-semibold text-slate-800 mb-1.5">
                {isKn
                  ? 'NPS ನೌಕರರೇ? (Basic+DA ಯ 10% · <0.5 ಹಿಂದಿನ / ≥0.5 ಮುಂದಿನ ಸಂಖ್ಯೆ)'
                  : 'NPS Employee? (10% of Basic+DA · <0.5 prev / ≥0.5 next)'}
              </span>
              <div
                className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 border border-slate-200 h-11"
                role="group"
                aria-label="NPS Employee Selection"
              >
                <button
                  type="button"
                  onClick={() => updateGeneratorField('isNpsEmployee', true)}
                  className={`rounded-lg text-xs font-semibold transition-colors ${
                    generatorConfig.isNpsEmployee
                      ? 'bg-[#0F2942] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {isKn ? 'ಹೌದು (Yes · 10%)' : 'Yes (10% Round)'}
                </button>
                <button
                  type="button"
                  onClick={() => updateGeneratorField('isNpsEmployee', false)}
                  className={`rounded-lg text-xs font-semibold transition-colors ${
                    !generatorConfig.isNpsEmployee
                      ? 'bg-[#0F2942] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {isKn ? 'ಇಲ್ಲ (No · ₹0)' : 'No (₹0)'}
                </button>
              </div>
            </div>
          </div>

          {/* Row 2A: Mid-Year Transfer & HRA Zone Change */}
          <div className="rounded-2xl border border-slate-200 bg-sky-50/40 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-[#0F2942] flex items-center gap-2">
                  <ArrowLeftRight className="w-4 h-4 text-sky-700" />
                  <span>
                    {isKn
                      ? 'ಆರ್ಥಿಕ ವರ್ಷದ ಮಧ್ಯೆ ವರ್ಗಾವಣೆ / HRA ವಲಯ ಬದಲಾವಣೆ (Mid-Year Transfer & Zone Change)'
                      : 'Mid-Year Transfer & HRA Zone Change (If Transferred During FY)'}
                  </span>
                </h4>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  {isKn
                    ? 'ನೌಕರರು ಈ ಆರ್ಥಿಕ ವರ್ಷದಲ್ಲಿ ಒಂದು ವಲಯದಿಂದ (ಉದಾ: Zone C 7.5%) ಮತ್ತೊಂದು ವಲಯಕ್ಕೆ (Zone B 15% / Zone A 20%) ವರ್ಗಾವಣೆಯಾಗಿದ್ದರೆ, ವರ್ಗಾವಣೆ ತಿಂಗಳು ಮತ್ತು ಹೊಸ ವಲಯವನ್ನು ಮಾರ್ಕ್ ಮಾಡಿ — ಆ ತಿಂಗಳಿನಿಂದ ಹೊಸ HRA ಸ್ಲ್ಯಾಬ್ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಲೆಕ್ಕವಾಗುತ್ತದೆ.'
                    : 'If transferred from one HRA zone to another during the FY, select the Transfer Effective Month and New Zone — HRA automatically switches from that month onward.'}
                </p>
              </div>
              {transferHraSummary.isTransferred && (
                <span className="text-xs font-bold text-sky-900 bg-sky-100 border border-sky-300 rounded-lg px-3 py-1.5">
                  ⇄ {transferHraSummary.transferMonthLabel}: {transferHraSummary.fromZoneLabel} →{' '}
                  {transferHraSummary.toZoneLabel}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              {/* From Zone (auto-synced with Starting HRA Slab) */}
              <div className="md:col-span-3">
                <span className="block text-xs font-semibold text-slate-700 mb-1">
                  {isKn ? 'ಹಿಂದಿನ ವಲಯ (From Zone)' : 'From Zone (Starting HRA)'}
                </span>
                <div className="h-11 rounded-xl border border-slate-200 bg-slate-100 px-3 flex items-center text-xs sm:text-sm font-semibold text-slate-800">
                  {getHraZoneLabel(generatorConfig.hraPercent)}
                </div>
              </div>

              {/* Transfer Effective Month */}
              <div className="md:col-span-3">
                <label
                  htmlFor="gen-transfer-month"
                  className="block text-xs font-semibold text-slate-800 mb-1"
                >
                  {isKn ? 'ವರ್ಗಾವಣೆ ತಿಂಗಳು (Transfer Month)' : 'Transfer Effective Month'}
                </label>
                <select
                  id="gen-transfer-month"
                  value={generatorConfig.transferMonth ?? 'none'}
                  onChange={(e) =>
                    updateGeneratorField(
                      'transferMonth',
                      e.target.value as SalaryMonthKey | 'none',
                    )
                  }
                  className="w-full h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#0F2942]"
                >
                  <option value="none">
                    {isKn ? 'ವರ್ಗಾವಣೆಯಾಗಿಲ್ಲ (Not Transferred)' : 'Not Transferred (Same Zone)'}
                  </option>
                  {FINANCIAL_YEAR_MONTHS.map((m) => (
                    <option key={m} value={m}>
                      {isKn ? MONTH_LABELS_KN[m] : getDaMonthDisplayLabel(m, startYear, endYear)}
                    </option>
                  ))}
                </select>
              </div>

              {/* To Zone / New HRA Slab */}
              <div className="md:col-span-6">
                <span className="block text-xs font-semibold text-slate-800 mb-1">
                  {isKn ? 'ಹೊಸ ವಲಯ / ಹೊಸ HRA ಸ್ಲ್ಯಾಬ್ (To Zone)' : 'To Zone (New HRA Slab)'}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {HRA_SLABS.map((slab) => {
                    const disabled = !generatorConfig.transferMonth || generatorConfig.transferMonth === 'none';
                    const isActive = !disabled && generatorConfig.transferHraPercent === slab.percent;
                    return (
                      <button
                        key={`to-${slab.category}`}
                        type="button"
                        disabled={disabled}
                        onClick={() => updateGeneratorField('transferHraPercent', slab.percent)}
                        className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold border transition-colors disabled:opacity-45 disabled:cursor-not-allowed ${
                          isActive
                            ? 'bg-sky-800 text-white border-sky-800'
                            : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        {isKn ? `Zone ${slab.category} (${slab.percent}%)` : `Zone ${slab.category} (${slab.percent}%)`}
                      </button>
                    );
                  })}
                  <div className="flex items-center gap-1">
                    <input
                      id="gen-transfer-hra"
                      type="number"
                      step="0.1"
                      min={0}
                      max={100}
                      disabled={!generatorConfig.transferMonth || generatorConfig.transferMonth === 'none'}
                      aria-label={isKn ? 'ಕಸ್ಟಮ್ ಹೊಸ HRA %' : 'Custom New HRA %'}
                      value={generatorConfig.transferHraPercent}
                      onChange={(e) =>
                        updateGeneratorField('transferHraPercent', parseNumericInput(e.target.value))
                      }
                      className="w-20 h-11 rounded-xl border border-slate-300 bg-white px-2.5 text-sm font-mono-tabular text-slate-900 disabled:bg-slate-100 disabled:text-slate-400 focus:border-[#0F2942]"
                    />
                    <span className="text-xs font-semibold text-slate-500">%</span>
                  </div>
                </div>
              </div>
            </div>

            {transferHraSummary.isTransferred && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center pt-1">
                <div className="md:col-span-5">
                  <label
                    htmlFor="gen-transfer-place"
                    className="block text-[11px] font-semibold text-slate-700 mb-1"
                  >
                    {isKn
                      ? 'ಹೊಸ ಶಾಲೆ / ಕಚೇರಿ / ಸ್ಥಳ (ಐಚ್ಛಿಕ)'
                      : 'New School / Office / Place (Optional)'}
                  </label>
                  <input
                    id="gen-transfer-place"
                    type="text"
                    value={generatorConfig.transferNewPlace ?? ''}
                    onChange={(e) => updateGeneratorField('transferNewPlace', e.target.value)}
                    placeholder={
                      isKn ? 'ಉದಾ: ಸರ್ಕಾರಿ ಪ್ರೌಢಶಾಲೆ, ಬೆಳಗಾವಿ' : 'e.g., GHS Belagavi City'
                    }
                    className="w-full h-10 rounded-xl border border-slate-300 bg-white px-3 text-xs sm:text-sm text-slate-900 focus:border-[#0F2942]"
                  />
                </div>
                <div className="md:col-span-7 bg-white border border-sky-200 rounded-xl px-3.5 py-2.5 text-xs text-sky-950">
                  {isKn ? (
                    <span>
                      <strong>ವರ್ಗಾವಣೆ ಲೆಕ್ಕಾಚಾರ ಸಕ್ರಿಯ:</strong>{' '}
                      {transferHraSummary.monthsInFromZone > 0
                        ? `ಮೊದಲ ${transferHraSummary.monthsInFromZone} ತಿಂಗಳು ${transferHraSummary.fromZoneLabel} ದರದಲ್ಲಿ`
                        : ''}
                      {transferHraSummary.monthsInFromZone > 0 ? ' · ' : ''}
                      <strong>{transferHraSummary.transferMonthLabel}</strong> ರಿಂದ{' '}
                      {transferHraSummary.monthsInToZone} ತಿಂಗಳು{' '}
                      <strong>{transferHraSummary.toZoneLabel}</strong> ದರದಲ್ಲಿ HRA ಲೆಕ್ಕವಾಗುತ್ತದೆ.
                    </span>
                  ) : (
                    <span>
                      <strong>Zone Split Active:</strong>{' '}
                      {transferHraSummary.monthsInFromZone > 0
                        ? `${transferHraSummary.monthsInFromZone} mo at ${transferHraSummary.fromZoneLabel} · `
                        : ''}
                      From <strong>{transferHraSummary.transferMonthLabel}</strong>:{' '}
                      {transferHraSummary.monthsInToZone} mo at{' '}
                      <strong>{transferHraSummary.toZoneLabel}</strong>.
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Row 2B: Bi-Annual DA Announcements (Permanent Global) & Taluk-wise Implementation -> Auto DA-Arr-I & DA-Arr-II */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-[#0F2942] flex items-center gap-2">
                  <CalendarClock className="w-4 h-4 text-[#C2410C]" />
                  <span>
                    {isKn
                      ? 'ವಾರ್ಷಿಕ DA1 & DA2 ಘೋಷಣೆ ಮತ್ತು ಸ್ವಯಂಚಾಲಿತ ಅರಿಯರ್ಸ್ ಲೆಕ್ಕಾಚಾರ'
                      : 'Bi-Annual DA1 & DA2 Announcements & Automatic DA Arrears (DA-Arr-I & DA-Arr-II)'}
                  </span>
                </h4>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  {isKn
                    ? 'DA ಘೋಷಣೆ ತಿಂಗಳು ಮತ್ತು ದರ ಎಲ್ಲರಿಗೂ ಒಂದೇ (ಶಾಶ್ವತವಾಗಿ ಉಳಿಯುತ್ತದೆ). ಸಂಬಳದಲ್ಲಿ ಸೇರಿಸಿದ ತಿಂಗಳು ತಾಲೂಕಿನಿಂದ ತಾಲೂಕಿಗೆ ಬದಲಾಗುತ್ತದೆ — ಅದರ ಆಧಾರದ ಮೇಲೆ ಅರಿಯರ್ಸ್ 1 & 2 ತಾನೇ ಲೆಕ್ಕವಾಗುತ್ತದೆ.'
                    : 'DA announcement month & hike % are uniform across Karnataka (saved permanently). Select your taluk’s Implemented Month to auto-calculate DA-Arr-I & DA-Arr-II.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {globalDaSchedule && !isSuperAdmin && (
                  <button
                    type="button"
                    onClick={() => setAllowLocalDaEdit((v) => !v)}
                    className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-100 transition-colors"
                  >
                    {isDaAnnouncementLocked ? (
                      <>
                        <Lock className="w-3.5 h-3.5 text-emerald-700" />
                        <span>{isKn ? 'ಶಾಶ್ವತ DA ಲಾಕ್ ಆಗಿದೆ (ತಿದ್ದುಪಡಿ)' : 'Permanent DA Loaded (Unlock)'}</span>
                      </>
                    ) : (
                      <>
                        <Unlock className="w-3.5 h-3.5 text-[#C2410C]" />
                        <span>{isKn ? 'ಸ್ಥಳೀಯ ತಿದ್ದುಪಡಿ ಸಕ್ರಿಯ' : 'Local Edit Unlocked'}</span>
                      </>
                    )}
                  </button>
                )}

                {isSuperAdmin && (
                  <button
                    type="button"
                    disabled={savingGlobalDa}
                    onClick={handleSavePermanentDa}
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F2942] text-white text-xs font-semibold hover:bg-[#163656] disabled:opacity-60 transition-colors"
                  >
                    <CloudUpload className="w-3.5 h-3.5" />
                    <span>
                      {savingGlobalDa
                        ? isKn
                          ? 'ಉಳಿಸಲಾಗುತ್ತಿದೆ...'
                          : 'Saving...'
                        : isKn
                          ? 'DA ಘೋಷಣೆ ಶಾಶ್ವತವಾಗಿ ಉಳಿಸಿ (ಎಲ್ಲರಿಗೂ)'
                          : 'Save DA Permanently (All Employees)'}
                    </span>
                  </button>
                )}
              </div>
            </div>

            {daSaveMsg && (
              <div
                className={`rounded-xl border px-3 py-2 text-xs font-semibold flex items-center gap-2 ${
                  daSaveMsg.type === 'ok'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-red-50 border-red-200 text-red-900'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{daSaveMsg.text}</span>
              </div>
            )}

            {/* Previous / Starting DA % */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div>
                <label htmlFor="gen-da" className="block text-xs font-semibold text-slate-800 mb-1">
                  {isKn ? 'ಹಿಂದಿನ / ಆರಂಭಿಕ DA % (Previous DA %)' : 'Previous / Starting DA %'}
                </label>
                <input
                  id="gen-da"
                  type="number"
                  step="0.01"
                  min={0}
                  max={300}
                  disabled={isDaAnnouncementLocked}
                  value={generatorConfig.daPercent}
                  onChange={(e) =>
                    updateGeneratorField('daPercent', parseNumericInput(e.target.value))
                  }
                  className="w-full h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm font-mono-tabular font-semibold text-slate-900 disabled:bg-slate-100 disabled:text-slate-600 focus:border-[#0F2942]"
                />
              </div>
              <div className="sm:col-span-2 text-xs text-slate-600 bg-white border border-slate-200 rounded-xl px-3.5 py-2.5">
                {globalDaSchedule ? (
                  <span>
                    {isKn
                      ? `ಅಧಿಕೃತ ಶಾಶ್ವತ DA ವೇಳಾಪಟ್ಟಿ (${selectedFy.financialYear}): ಹಿಂದಿನ DA ${globalDaSchedule.previousDaPercent}% → DA1 ${globalDaSchedule.da1TotalPercent}% → DA2 ${globalDaSchedule.da2TotalPercent}%`
                      : `Permanent Global DA (${selectedFy.financialYear}): Previous ${globalDaSchedule.previousDaPercent}% → DA1 ${globalDaSchedule.da1TotalPercent}% → DA2 ${globalDaSchedule.da2TotalPercent}%`}
                  </span>
                ) : (
                  <span>
                    {isKn
                      ? 'ಕೆಳಗೆ DA1 (ಜನವರಿ) ಮತ್ತು DA2 (ಜೂನ್/ಜುಲೈ) ಘೋಷಣೆ ಹಾಗೂ ನಿಮ್ಮ ತಾಲೂಕಿನಲ್ಲಿ ಸಂಬಳಕ್ಕೆ ಸೇರಿಸಿದ ತಿಂಗಳನ್ನು ಆಯ್ಕೆ ಮಾಡಿ.'
                      : 'Configure DA1 (January) and DA2 (June/July) announcements and pick your taluk’s Implemented Month below.'}
                  </span>
                )}
              </div>
            </div>

            {/* DA 1 Row */}
            <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#0F2942] uppercase tracking-wide">
                  {isKn ? 'DA 1 (ಮೊದಲನೇ ತುಟ್ಟಿ ಭತ್ಯೆ ಘೋಷಣೆ)' : 'DA 1 (1st Half Announcement)'}
                </span>
                {daArrearsPreview.daArr1.monthCount > 0 ? (
                  <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1 font-mono-tabular">
                    DA-Arr-I: {daArrearsPreview.daArr1.monthCount}{' '}
                    {isKn ? 'ತಿಂಗಳು' : 'mo'} ({daArrearsPreview.daArr1.months[0]}–
                    {daArrearsPreview.daArr1.months[daArrearsPreview.daArr1.months.length - 1]}) ={' '}
                    {formatInr(daArrearsPreview.daArr1.totalDaArrear)}
                    {generatorConfig.isNpsEmployee
                      ? ` · NPS ${formatInr(daArrearsPreview.daArr1.npsDeduction)}`
                      : ''}
                  </span>
                ) : (
                  <span className="text-[11px] text-slate-500">
                    {isKn ? 'DA-Arr-I: ₹0' : 'DA-Arr-I: ₹0'}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label
                    htmlFor="gen-da1-ann"
                    className="block text-[11px] font-semibold text-slate-700 mb-1"
                  >
                    {isKn ? 'DA1 ಘೋಷಣೆ ತಿಂಗಳು (Announcement)' : 'DA1 Announcement Month'}
                  </label>
                  <select
                    id="gen-da1-ann"
                    disabled={isDaAnnouncementLocked}
                    value={generatorConfig.da1AnnouncementMonth}
                    onChange={(e) =>
                      updateGeneratorField(
                        'da1AnnouncementMonth',
                        e.target.value as DaAnnouncementMonthKey,
                      )
                    }
                    className="w-full h-11 rounded-xl border border-slate-300 bg-white px-2.5 text-xs sm:text-sm text-slate-900 disabled:bg-slate-100 focus:border-[#0F2942]"
                  >
                    <option value="none">{isKn ? 'ಇಲ್ಲ (None)' : 'None'}</option>
                    {DA_ANNOUNCEMENT_MONTHS.map((m) => (
                      <option key={m} value={m}>
                        {getDaMonthDisplayLabel(m, startYear, endYear)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="gen-da1-hike"
                    className="block text-[11px] font-semibold text-slate-700 mb-1"
                  >
                    {isKn ? 'DA1 ಹೆಚ್ಚಳ % (Hike %)' : 'DA1 Hike %'}
                  </label>
                  <input
                    id="gen-da1-hike"
                    type="number"
                    step="0.01"
                    min={0}
                    max={100}
                    disabled={isDaAnnouncementLocked}
                    value={generatorConfig.da1HikePercent || ''}
                    placeholder="0"
                    onChange={(e) =>
                      updateGeneratorField('da1HikePercent', parseNumericInput(e.target.value))
                    }
                    className="w-full h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm font-mono-tabular text-slate-900 disabled:bg-slate-100 focus:border-[#0F2942]"
                  />
                </div>

                <div>
                  <span className="block text-[11px] font-semibold text-slate-700 mb-1">
                    {isKn ? 'DA1 ಒಟ್ಟು % (Previous + Hike)' : 'DA1 Total % (Prev + Hike)'}
                  </span>
                  <div className="w-full h-11 rounded-xl border border-slate-200 bg-slate-100 px-3 flex items-center justify-between text-sm font-mono-tabular font-bold text-[#0F2942]">
                    <span>{da1TotalPercent}%</span>
                    <span className="text-[10px] font-sans font-normal text-slate-500">
                      ({generatorConfig.daPercent} + {generatorConfig.da1HikePercent})
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="gen-da1-imp"
                    className="block text-[11px] font-semibold text-[#C2410C] mb-1"
                  >
                    {isKn
                      ? 'ಸೇರಿಸಿದ ತಿಂಗಳು (Implemented — ತಾಲೂಕುವಾರು)'
                      : 'DA1 Implemented Month (Taluk-wise)'}
                  </label>
                  <select
                    id="gen-da1-imp"
                    value={generatorConfig.da1ImplementedMonth}
                    onChange={(e) =>
                      updateGeneratorField(
                        'da1ImplementedMonth',
                        e.target.value as DaImplementedMonthKey,
                      )
                    }
                    className="w-full h-11 rounded-xl border border-amber-300 bg-amber-50/40 px-2.5 text-xs sm:text-sm font-medium text-slate-900 focus:border-[#0F2942]"
                  >
                    <option value="none">{isKn ? 'ಸೇರಿಸಿಲ್ಲ (None)' : 'Not Implemented'}</option>
                    {FINANCIAL_YEAR_MONTHS.map((m) => (
                      <option key={m} value={m}>
                        {getDaMonthDisplayLabel(m, startYear, endYear)}
                      </option>
                    ))}
                    <option value="after_fy">
                      {isKn
                        ? `ಫೆಬ್ರವರಿ-${endYear} ನಂತರ (ಅರಿಯರ್ಸ್ ಮಾತ್ರ)`
                        : `After Feb-${endYear} (Arrear Bill Only)`}
                    </option>
                  </select>
                </div>
              </div>
            </div>

            {/* DA 2 Row */}
            <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#0F2942] uppercase tracking-wide">
                  {isKn ? 'DA 2 (ಎರಡನೇ ತುಟ್ಟಿ ಭತ್ಯೆ ಘೋಷಣೆ)' : 'DA 2 (2nd Half Announcement)'}
                </span>
                {daArrearsPreview.daArr2.monthCount > 0 ? (
                  <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1 font-mono-tabular">
                    DA-Arr-II: {daArrearsPreview.daArr2.monthCount}{' '}
                    {isKn ? 'ತಿಂಗಳು' : 'mo'} ({daArrearsPreview.daArr2.months[0]}–
                    {daArrearsPreview.daArr2.months[daArrearsPreview.daArr2.months.length - 1]}) ={' '}
                    {formatInr(daArrearsPreview.daArr2.totalDaArrear)}
                    {generatorConfig.isNpsEmployee
                      ? ` · NPS ${formatInr(daArrearsPreview.daArr2.npsDeduction)}`
                      : ''}
                  </span>
                ) : (
                  <span className="text-[11px] text-slate-500">
                    {isKn ? 'DA-Arr-II: ₹0' : 'DA-Arr-II: ₹0'}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label
                    htmlFor="gen-da2-ann"
                    className="block text-[11px] font-semibold text-slate-700 mb-1"
                  >
                    {isKn ? 'DA2 ಘೋಷಣೆ ತಿಂಗಳು (Announcement)' : 'DA2 Announcement Month'}
                  </label>
                  <select
                    id="gen-da2-ann"
                    disabled={isDaAnnouncementLocked}
                    value={generatorConfig.da2AnnouncementMonth}
                    onChange={(e) =>
                      updateGeneratorField(
                        'da2AnnouncementMonth',
                        e.target.value as DaAnnouncementMonthKey,
                      )
                    }
                    className="w-full h-11 rounded-xl border border-slate-300 bg-white px-2.5 text-xs sm:text-sm text-slate-900 disabled:bg-slate-100 focus:border-[#0F2942]"
                  >
                    <option value="none">{isKn ? 'ಇಲ್ಲ (None)' : 'None'}</option>
                    {DA_ANNOUNCEMENT_MONTHS.map((m) => (
                      <option key={m} value={m}>
                        {getDaMonthDisplayLabel(m, startYear, endYear)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="gen-da2-hike"
                    className="block text-[11px] font-semibold text-slate-700 mb-1"
                  >
                    {isKn ? 'DA2 ಹೆಚ್ಚಳ % (Hike %)' : 'DA2 Hike %'}
                  </label>
                  <input
                    id="gen-da2-hike"
                    type="number"
                    step="0.01"
                    min={0}
                    max={100}
                    disabled={isDaAnnouncementLocked}
                    value={generatorConfig.da2HikePercent || ''}
                    placeholder="0"
                    onChange={(e) =>
                      updateGeneratorField('da2HikePercent', parseNumericInput(e.target.value))
                    }
                    className="w-full h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm font-mono-tabular text-slate-900 disabled:bg-slate-100 focus:border-[#0F2942]"
                  />
                </div>

                <div>
                  <span className="block text-[11px] font-semibold text-slate-700 mb-1">
                    {isKn ? 'DA2 ಒಟ್ಟು % (DA1 Total + Hike)' : 'DA2 Total % (Prev + Hike)'}
                  </span>
                  <div className="w-full h-11 rounded-xl border border-slate-200 bg-slate-100 px-3 flex items-center justify-between text-sm font-mono-tabular font-bold text-[#0F2942]">
                    <span>{da2TotalPercent}%</span>
                    <span className="text-[10px] font-sans font-normal text-slate-500">
                      ({da1TotalPercent} + {generatorConfig.da2HikePercent})
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="gen-da2-imp"
                    className="block text-[11px] font-semibold text-[#C2410C] mb-1"
                  >
                    {isKn
                      ? 'ಸೇರಿಸಿದ ತಿಂಗಳು (Implemented — ತಾಲೂಕುವಾರು)'
                      : 'DA2 Implemented Month (Taluk-wise)'}
                  </label>
                  <select
                    id="gen-da2-imp"
                    value={generatorConfig.da2ImplementedMonth}
                    onChange={(e) =>
                      updateGeneratorField(
                        'da2ImplementedMonth',
                        e.target.value as DaImplementedMonthKey,
                      )
                    }
                    className="w-full h-11 rounded-xl border border-amber-300 bg-amber-50/40 px-2.5 text-xs sm:text-sm font-medium text-slate-900 focus:border-[#0F2942]"
                  >
                    <option value="none">{isKn ? 'ಸೇರಿಸಿಲ್ಲ (None)' : 'Not Implemented'}</option>
                    {FINANCIAL_YEAR_MONTHS.map((m) => (
                      <option key={m} value={m}>
                        {getDaMonthDisplayLabel(m, startYear, endYear)}
                      </option>
                    ))}
                    <option value="after_fy">
                      {isKn
                        ? `ಫೆಬ್ರವರಿ-${endYear} ನಂತರ (ಅರಿಯರ್ಸ್ ಮಾತ್ರ)`
                        : `After Feb-${endYear} (Arrear Bill Only)`}
                    </option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Row 2C: EL Encashment Calculator — Component-wise (Basic/30*elDays, DA/30*elDays, HRA/30*elDays, Zero Deductions) */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-[#0F2942]">
                  {isKn
                    ? 'EL ನಗದೀಕರಣ (Earned Leave Encashment — ಯಾವುದೇ ಕಡಿತ ಇಲ್ಲ)'
                    : 'EL Encashment Calculation (Component-Wise Split · Zero Deductions)'}
                </h4>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  {isKn
                    ? 'ಸೂತ್ರ: ಆಯ್ಕೆ ಮಾಡಿದ ತಿಂಗಳ ಪ್ರತಿ ಕಾಲಂನಲ್ಲಿ ಪ್ರತ್ಯೇಕವಾಗಿ Basic ÷ 30 × 15, DA ÷ 30 × 15, HRA ÷ 30 × 15 (ಎಲ್ಲಾ ಭತ್ಯೆಗಳು ಅರ್ಧ-ಅರ್ಧ) ದಾಖಲಾಗುತ್ತದೆ. EL ನಗದೀಕರಣದಲ್ಲಿ ಯಾವುದೇ ಕಡಿತ ಇರುವುದಿಲ್ಲ.'
                    : 'Formula: Each column splits proportionally — Basic ÷ 30 × EL Days in Basic, DA ÷ 30 × EL Days in DA, HRA ÷ 30 × EL Days in HRA (default 15 days = half in each column). Zero deductions apply.'}
                </p>
              </div>
              {elEncashmentPreview.totalEncashment > 0 && (
                <span className="text-xs font-bold font-mono-tabular text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-1.5">
                  EL Encashment: {formatInr(elEncashmentPreview.totalEncashment)}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div>
                <label
                  htmlFor="gen-el-month"
                  className="block text-xs font-semibold text-slate-800 mb-1"
                >
                  {isKn ? 'EL ಪಡೆದ ತಿಂಗಳು (Month EL Taken)' : 'Month in which EL is Taken'}
                </label>
                <select
                  id="gen-el-month"
                  value={generatorConfig.elEncashmentMonth}
                  onChange={(e) =>
                    updateGeneratorField(
                      'elEncashmentMonth',
                      e.target.value as SalaryMonthKey | 'none',
                    )
                  }
                  className="w-full h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#0F2942]"
                >
                  <option value="none">
                    {isKn ? 'EL ಪಡೆದಿಲ್ಲ (Not Taken)' : 'Not Taken (None)'}
                  </option>
                  {FINANCIAL_YEAR_MONTHS.map((m) => (
                    <option key={m} value={m}>
                      {isKn ? MONTH_LABELS_KN[m] : getDaMonthDisplayLabel(m, startYear, endYear)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="gen-el-days"
                  className="block text-xs font-semibold text-slate-800 mb-1"
                >
                  {isKn ? 'EL ದಿನಗಳ ಸಂಖ್ಯೆ (No. of EL Days)' : 'No. of EL Days (Default 15)'}
                </label>
                <input
                  id="gen-el-days"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={300}
                  disabled={generatorConfig.elEncashmentMonth === 'none'}
                  value={generatorConfig.elEncashmentDays || ''}
                  placeholder="15"
                  onChange={(e) =>
                    updateGeneratorField('elEncashmentDays', parseNumericInput(e.target.value))
                  }
                  className="w-full h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm font-mono-tabular font-semibold text-slate-900 disabled:bg-slate-100 disabled:text-slate-400 focus:border-[#0F2942]"
                />
              </div>

              <div className="bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 min-h-[44px] flex flex-col justify-center">
                {generatorConfig.elEncashmentMonth !== 'none' ? (
                  <p className="text-xs font-mono-tabular text-slate-800">
                    Basic {formatInr(elEncashmentPreview.basicPart)} + DA{' '}
                    {formatInr(elEncashmentPreview.daPart)} + HRA{' '}
                    {formatInr(elEncashmentPreview.hraPart)}
                    {elEncashmentPreview.maPart +
                      elEncashmentPreview.othaPart +
                      elEncashmentPreview.fpaPart +
                      elEncashmentPreview.splPayPart >
                    0
                      ? ` + Other ${formatInr(
                          elEncashmentPreview.maPart +
                            elEncashmentPreview.othaPart +
                            elEncashmentPreview.fpaPart +
                            elEncashmentPreview.splPayPart,
                        )}`
                      : ''}{' '}
                    ={' '}
                    <strong className="text-emerald-800">
                      {formatInr(elEncashmentPreview.totalEncashment)}
                    </strong>
                    <span className="block text-[10px] font-sans text-slate-500 mt-0.5">
                      {isKn
                        ? `${elEncashmentPreview.monthLabel} (÷ 30 × ${elEncashmentPreview.elDays}) ಪ್ರತಿ ಕಾಲಂನಲ್ಲಿ ಪ್ರತ್ಯೇಕ · ಕಡಿತ ₹0`
                        : `${elEncashmentPreview.monthLabel} (÷ 30 × ${elEncashmentPreview.elDays}) split by column · Deductions ₹0`}
                    </span>
                  </p>
                ) : (
                  <p className="text-xs text-slate-500">
                    {isKn
                      ? 'EL ಪಡೆದ ತಿಂಗಳನ್ನು ಆಯ್ಕೆ ಮಾಡಿದಾಗ Basic, DA, HRA ಕಾಲಂಗಳಲ್ಲಿ ಪ್ರತ್ಯೇಕವಾಗಿ ಅರ್ಧ ಮೊತ್ತ ಲೆಕ್ಕವಾಗುತ್ತದೆ.'
                      : 'Select EL month to auto-split Basic, DA, and HRA into their respective columns (÷ 30 × 15).'}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Row 2D: Festival Advance (FA) — Internal Recovery (10 Installments = FA / 10, Supports Previous Year Start Month) */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-[#0F2942]">
                  {isKn
                    ? 'ಹಬ್ಬದ ಮುಂಗಡ — Festival Advance (FA · ಆಂತರಿಕ ವಸೂಲಾತಿ · ಹಿಂದಿನ ವರ್ಷದ ತಿಂಗಳೂ ಲಭ್ಯ)'
                    : 'Festival Advance (FA — Internal Recovery, Supports Previous Year Start Month)'}
                </h4>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  {isKn
                    ? 'FA ಪಡೆದ/ವಸೂಲಾತಿ ಆರಂಭದ ತಿಂಗಳು ಹಿಂದಿನ ವರ್ಷದ್ದೂ ಆಗಿರಬಹುದು (Jun–Feb). ಪಟ್ಟಿಯಲ್ಲಿ ಮಾರ್ಚ್‌ನಿಂದ ಫೆಬ್ರವರಿವರೆಗಿನ ಕಂತುಗಳು ಮಾತ್ರ ತೋರಿಸುತ್ತವೆ ಮತ್ತು ಬಾಕಿ ಕಂತುಗಳ ವಿವರ ತಾನೇ ಲೆಕ್ಕವಾಗುತ್ತದೆ. ಇದು ಒಟ್ಟು ಕಡಿತಗಳಲ್ಲಿ ಸೇರುವುದಿಲ್ಲ.'
                    : 'Recovery can start in the previous year (Jun–Feb) or current FY (Mar–Feb). The table displays only March–February installments and tracks completed & remaining installments automatically. Excluded from Total Deductions.'}
                </p>
              </div>
              {faInstallmentPreview > 0 && (
                <span className="text-xs font-bold font-mono-tabular text-[#0F2942] bg-slate-100 border border-slate-300 rounded-lg px-3 py-1.5">
                  {isKn
                    ? `ಕಂತು: ${formatInr(faInstallmentPreview)} × 10 · ಬಾಕಿ: ${faRecoverySummary.remainingAfterThisFy}`
                    : `Inst: ${formatInr(faInstallmentPreview)} × 10 · Remaining: ${faRecoverySummary.remainingAfterThisFy}`}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div>
                <label
                  htmlFor="gen-fa-amount"
                  className="block text-xs font-semibold text-slate-800 mb-1"
                >
                  {isKn ? 'ಪಡೆದ FA ಮೊತ್ತ (Amount of FA Taken ₹)' : 'Amount of FA Taken (₹)'}
                </label>
                <input
                  id="gen-fa-amount"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={generatorConfig.faAmountTaken || ''}
                  placeholder={isKn ? 'ಉದಾ: 25000' : 'e.g., 25000'}
                  onChange={(e) =>
                    updateGeneratorField('faAmountTaken', parseNumericInput(e.target.value))
                  }
                  className="w-full h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm font-mono-tabular font-semibold text-slate-900 focus:border-[#0F2942]"
                />
              </div>

              <div>
                <label
                  htmlFor="gen-fa-start"
                  className="block text-xs font-semibold text-slate-800 mb-1"
                >
                  {isKn
                    ? 'FA ವಸೂಲಾತಿ ಆರಂಭದ ತಿಂಗಳು (ಹಿಂದಿನ ವರ್ಷ / ಪ್ರಸ್ತುತ ವರ್ಷ)'
                    : 'FA Recovery Start Month (Prev Year / Current FY)'}
                </label>
                <select
                  id="gen-fa-start"
                  disabled={!generatorConfig.faAmountTaken}
                  value={generatorConfig.faRecoveryStartMonth}
                  onChange={(e) =>
                    updateGeneratorField(
                      'faRecoveryStartMonth',
                      e.target.value as FaRecoveryStartMonthKey,
                    )
                  }
                  className="w-full h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 disabled:bg-slate-100 disabled:text-slate-400 focus:border-[#0F2942]"
                >
                  <optgroup
                    label={
                      isKn
                        ? `ಹಿಂದಿನ ವರ್ಷ (${startYear - 1}–${startYear} · ಮಾರ್ಚ್‌ಗಿಂತ ಮುಂಚೆ)`
                        : `Previous Year (${startYear - 1}–${startYear} · Before March)`
                    }
                  >
                    {FA_RECOVERY_START_MONTHS.slice(0, 9).map((m) => (
                      <option key={m} value={m}>
                        {getFaMonthDisplayLabel(m, startYear, endYear)}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup
                    label={
                      isKn
                        ? `ಪ್ರಸ್ತುತ ಆರ್ಥಿಕ ವರ್ಷ (Mar ${startYear} – Feb ${endYear})`
                        : `Current Financial Year (Mar ${startYear} – Feb ${endYear})`
                    }
                  >
                    {FA_RECOVERY_START_MONTHS.slice(9).map((m) => (
                      <option key={m} value={m}>
                        {getFaMonthDisplayLabel(m, startYear, endYear)}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 min-h-[44px] flex flex-col justify-center">
                {generatorConfig.faAmountTaken > 0 ? (
                  <p className="text-xs font-mono-tabular text-slate-800">
                    {formatInr(generatorConfig.faAmountTaken)} ÷ 10 ={' '}
                    <strong className="text-[#0F2942]">
                      {formatInr(faInstallmentPreview)}/{isKn ? 'ತಿಂಗಳು' : 'mo'}
                    </strong>
                    <span className="block text-[10px] font-sans text-slate-600 mt-0.5">
                      {isKn
                        ? `ಮಾರ್ಚ್‌ಗಿಂತ ಮುಂಚೆ: ${faRecoverySummary.recoveredBeforeFy}/10 · ಈ ಪಟ್ಟಿಯಲ್ಲಿ (Mar–Feb): ${faRecoverySummary.recoveredInThisFy} · ಬಾಕಿ ಕಂತುಗಳು: ${faRecoverySummary.remainingAfterThisFy} (${formatInr(faRecoverySummary.remainingAmountAfterFy)})`
                        : `Before Mar: ${faRecoverySummary.recoveredBeforeFy}/10 · In FY (Mar–Feb): ${faRecoverySummary.recoveredInThisFy} · Remaining: ${faRecoverySummary.remainingAfterThisFy} (${formatInr(faRecoverySummary.remainingAmountAfterFy)})`}
                    </span>
                  </p>
                ) : (
                  <p className="text-xs text-slate-500">
                    {isKn
                      ? 'ಹಬ್ಬದ ಮುಂಗಡ ಪಡೆದಿದ್ದರೆ ಮೊತ್ತವನ್ನು ನಮೂದಿಸಿ (10 ಕಂತುಗಳು).'
                      : 'Enter FA amount taken (if any) to auto-compute 10 installments.'}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Row 3: Monthly Default Allowances & Deductions */}
          {showAdvancedAllowances && (
            <div className="pt-3 border-t border-slate-100 space-y-3">
              <p className="text-xs font-semibold text-slate-700">
                {isKn
                  ? 'ನಿಯಮಿತ ಮಾಸಿಕ ಭತ್ಯೆಗಳು ಮತ್ತು ಕಡಿತಗಳು (₹ / ತಿಂಗಳಿಗೆ — ಪ್ರತಿ ತಿಂಗಳ ಕೋಷ್ಟಕದಲ್ಲೂ ನಂತರ ಬದಲಾಯಿಸಬಹುದು)'
                  : 'Regular Monthly Allowances & Deductions (₹ / month — editable per month inside table too)'}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
                {(
                  [
                    ['ma', isKn ? 'MA (ವೈದ್ಯಕೀಯ — ಐಚ್ಛಿಕ)' : 'MA (Optional)'],
                    ['otha', 'OTHA'],
                    ['fpa', 'FPA'],
                    ['splPay', 'SPL PAY'],
                    ['gis', 'EGIS (₹480)'],
                    ['pt', 'PT (ವೃತ್ತಿ ತೆರಿಗೆ)'],
                    ['lic', 'LIC'],
                    ['kgid', 'KGID'],
                    ['gpf', 'GPF'],
                    ['it', 'IT (ಮಾಸಿಕ TDS)'],
                    ['rop', 'KGID LOAN'],
                    ['kass', 'KASS (₹350)'],
                    ['localRecovery', isKn ? 'Local Rec (ಸ್ಥಳೀಯ ವಸೂಲಾತಿ)' : 'Local Recoveries'],
                    ['othersDed', isKn ? 'Others (ಇತರೆ ಕಡಿತ)' : 'Others (Ded)'],
                  ] as Array<[keyof typeof generatorConfig, string]>
                ).map(([key, label]) => (
                  <div key={key}>
                    <label
                      htmlFor={`gen-${key}`}
                      className="block text-[11px] font-medium text-slate-600 mb-1 truncate"
                    >
                      {label}
                    </label>
                    <input
                      id={`gen-${key}`}
                      type="number"
                      inputMode="numeric"
                      min={0}
                      value={(generatorConfig[key] as number) || ''}
                      placeholder="0"
                      onChange={(e) =>
                        updateGeneratorField(
                          key,
                          parseNumericInput(e.target.value) as never,
                        )
                      }
                      className="w-full h-10 rounded-lg border border-slate-300 px-2.5 text-sm font-mono-tabular text-slate-900 focus:border-[#0F2942]"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Apply / Reset Action Row */}
          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="submit"
                className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C2410C] text-white text-sm font-semibold hover:bg-[#9A3412] transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                <span>
                  {isKn
                    ? '12 ತಿಂಗಳ ವೇತನ ಪಟ್ಟಿ ಅನ್ವಯಿಸಿ / ಲೆಕ್ಕಾಚಾರ ಮಾಡಿ'
                    : 'Apply & Calculate 12-Month Sheet'}
                </span>
              </button>

              <button
                type="button"
                onClick={resetTableToZero}
                className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs sm:text-sm font-medium hover:bg-slate-50 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{isKn ? 'ಎಲ್ಲಾ ಶೂನ್ಯಗೊಳಿಸಿ' : 'Reset Sheet'}</span>
              </button>
            </div>

            {appliedToast && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <Check className="w-4 h-4" />
                {isKn
                  ? '12 ತಿಂಗಳ ವೇತನ ಪಟ್ಟಿ ನವೀಕರಿಸಲಾಗಿದೆ!'
                  : '12-month salary particulars updated!'}
              </span>
            )}
          </div>
        </form>

        {/* Live 4-Metric Financial Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="bg-white border border-slate-200 rounded-2xl p-4">
            <p className="text-xs text-slate-500">
              {isKn ? 'ಒಟ್ಟು ವಾರ್ಷಿಕ ಗ್ರಾಸ್ ವೇತನ' : 'Total Gross Salary'}
            </p>
            <p className="mt-1 text-lg sm:text-xl font-bold font-mono-tabular text-slate-900">
              {formatInr(salaryTotals.grossSalary)}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-4">
            <p className="text-xs text-slate-500">
              {isKn ? 'ಒಟ್ಟು NPS ಕಡಿತ (10%)' : 'Total NPS Deduction'}
            </p>
            <p className="mt-1 text-lg sm:text-xl font-bold font-mono-tabular text-[#0F2942]">
              {formatInr(salaryTotals.nps + salaryTotals.npsArr)}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-4">
            <p className="text-xs text-slate-500">
              {isKn ? 'ಒಟ್ಟು ವಾರ್ಷಿಕ ಕಡಿತಗಳು' : 'Total Deductions'}
            </p>
            <p className="mt-1 text-lg sm:text-xl font-bold font-mono-tabular text-slate-900">
              {formatInr(salaryTotals.totalDed)}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-4">
            <p className="text-xs text-slate-500">
              {isKn ? 'ಒಟ್ಟು ನಿವ್ವಳ ವೇತನ (Net Pay)' : 'Total Net Pay'}
            </p>
            <p className="mt-1 text-lg sm:text-xl font-bold font-mono-tabular text-emerald-700">
              {formatInr(salaryTotals.netPay)}
            </p>
          </div>
        </section>

        {/* Interactive Editable 16-Row x 18-Column Salary Particulars Table */}
        <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                {isKn
                  ? 'ವೇತನ ವಿವರಗಳ ಪಟ್ಟಿ (STATEMENT SHOWING SALARY PARTICULARS)'
                  : 'STATEMENT SHOWING SALARY PARTICULARS'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {isKn
                  ? 'ಯಾವುದೇ ತಿಂಗಳು ಅಥವಾ DA-Arr-I, DA-Arr-II, EL Encashment, Other Arr ಸಾಲಿನಲ್ಲಿ ನೇರವಾಗಿ ಅಂಕಿಗಳನ್ನು ತಿದ್ದುಪಡಿ ಮಾಡಬಹುದು.'
                  : 'Edit any cell directly — including DA-Arr-I, DA-Arr-II, EL Encashment, and Other Arrears. Totals update instantaneously.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setHideZeroColumns((v) => !v)}
                className={`min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors ${
                  hideZeroColumns
                    ? 'bg-[#0F2942] text-white border-[#0F2942]'
                    : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                {hideZeroColumns ? (
                  <EyeOff className="w-3.5 h-3.5" />
                ) : (
                  <Eye className="w-3.5 h-3.5" />
                )}
                <span>
                  {hideZeroColumns
                    ? isKn
                      ? `0 ಕಾಲಂ ಮರೆಮಾಡಲಾಗಿದೆ (${hiddenCount})`
                      : `0-Cols Hidden (${hiddenCount})`
                    : isKn
                      ? '0 ಇರುವ ಕಾಲಂ ಮರೆಮಾಡಿ'
                      : 'Hide 0-Value Columns'}
                </span>
              </button>

              <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={autoRecalcFromBasic}
                  onChange={(e) => setAutoRecalcFromBasic(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#0F2942]"
                />
                <span>
                  {isKn
                    ? 'Basic ಬದಲಿಸಿದಾಗ DA/HRA/NPS ತಾನೇ ಲೆಕ್ಕವಾಗಲಿ'
                    : 'Auto-recalc DA, HRA & NPS on Basic edit'}
                </span>
              </label>
            </div>
          </div>

          {/* First-Row Edit -> Apply to All Below Rows Prompt (Non-blocking, Accessible) */}
          {pendingFirstRowEdit && (
            <div
              role="region"
              aria-live="polite"
              className="bg-amber-50 border-b border-amber-200 px-4 sm:px-5 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-2.5 text-xs sm:text-sm text-amber-950">
                <CopyCheck className="w-5 h-5 text-[#C2410C] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">
                    {isKn
                      ? `ಮೊದಲ ಸಾಲಿನಲ್ಲಿ (${pendingFirstRowEdit.rowLabel}) "${pendingFirstRowEdit.label}" = ${formatInr(pendingFirstRowEdit.value)} ಎಂದು ಬದಲಾಯಿಸಿದ್ದೀರಿ.`
                      : `You edited "${pendingFirstRowEdit.label}" in ${pendingFirstRowEdit.rowLabel} to ${formatInr(pendingFirstRowEdit.value)}.`}
                  </p>
                  <p className="text-xs text-amber-900 mt-0.5">
                    {isKn
                      ? 'ಇದೇ ಮೌಲ್ಯವನ್ನು ಕೆಳಗಿನ ಎಲ್ಲಾ ಮಾಸಿಕ ಸಾಲುಗಳಿಗೂ (Apr–Feb) ಒಂದೇ ಕ್ಲಿಕ್‌ನಲ್ಲಿ ಅನ್ವಯಿಸಬೇಕೇ?'
                      : 'Apply this same value to all monthly rows below (Apr–Feb) automatically so you don’t have to type it in every cell?'}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleConfirmApplyBelow}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F2942] text-white text-xs sm:text-sm font-semibold hover:bg-[#163656] transition-colors"
                >
                  <Check className="w-4 h-4" />
                  <span>
                    {isKn ? 'ಹೌದು, ಕೆಳಗಿನ ಎಲ್ಲಾ ತಿಂಗಳುಗಳಿಗೆ ಅನ್ವಯಿಸಿ' : 'Yes, Apply to All Below (Apr–Feb)'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setPendingFirstRowEdit(null)}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-amber-300 bg-white text-amber-950 text-xs sm:text-sm font-medium hover:bg-amber-100/60 transition-colors"
                >
                  <X className="w-4 h-4" />
                  <span>{isKn ? 'ಬೇಡ, ಮೊದಲ ಸಾಲಿಗೆ ಮಾತ್ರ' : 'No, First Row Only'}</span>
                </button>
              </div>
            </div>
          )}

          {rowFillToast && !pendingFirstRowEdit && (
            <div className="bg-emerald-50 border-b border-emerald-200 px-4 sm:px-5 py-2.5 flex items-center gap-2 text-xs font-semibold text-emerald-900">
              <Check className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>{rowFillToast}</span>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="bg-[#0F2942] text-white text-center font-semibold">
                  <th
                    rowSpan={2}
                    className="sticky left-0 z-10 bg-[#0F2942] border border-slate-700 px-3 py-2 text-left whitespace-nowrap min-w-[96px]"
                  >
                    Month
                  </th>
                  <th
                    colSpan={visibleIncomeCols.length + 1}
                    className="border border-slate-700 px-2 py-1.5"
                  >
                    INCOME ({isKn ? 'ಆದಾಯ' : 'Earnings'})
                  </th>
                  <th
                    colSpan={visibleDeductionCols.length + 1}
                    className="border border-slate-700 px-2 py-1.5"
                  >
                    DEDUCTIONS ({isKn ? 'ಕಡಿತಗಳು' : 'Deductions'})
                  </th>
                  {showFestivalAdvance && (
                    <th
                      rowSpan={2}
                      title={
                        isKn
                          ? 'ಹಬ್ಬದ ಮುಂಗಡ ಆಂತರಿಕ ವಸೂಲಾತಿ (Total Ded ನಲ್ಲಿ ಸೇರುವುದಿಲ್ಲ)'
                          : 'Festival Advance Internal Recovery (Excluded from Total Deductions)'
                      }
                      className="border border-slate-700 px-2 py-2 bg-slate-700 text-slate-100 whitespace-nowrap"
                    >
                      FA (Int.)*
                    </th>
                  )}
                  <th
                    rowSpan={2}
                    className="border border-slate-700 px-2.5 py-2 bg-amber-600 text-white font-bold whitespace-nowrap"
                  >
                    NET PAY
                  </th>
                </tr>
                <tr className="bg-slate-100 text-slate-800 text-[11px] font-semibold">
                  {visibleIncomeCols.map((col) => (
                    <th
                      key={col.field}
                      className="border border-slate-300 px-1.5 py-1.5 text-right whitespace-nowrap"
                    >
                      {col.label}
                    </th>
                  ))}
                  <th className="border border-slate-300 px-2 py-1.5 text-right bg-amber-100 text-amber-950 font-bold whitespace-nowrap">
                    Gross Salary
                  </th>
                  {visibleDeductionCols.map((col) => (
                    <th
                      key={col.field}
                      className="border border-slate-300 px-1.5 py-1.5 text-right whitespace-nowrap"
                    >
                      {col.label}
                    </th>
                  ))}
                  <th className="border border-slate-300 px-2 py-1.5 text-right bg-slate-200 whitespace-nowrap">
                    Total Ded
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, idx) => {
                  const isSpecial = !row.isMonthlyRow;
                  const isTransferRow =
                    transferHraSummary.isTransferred &&
                    row.isMonthlyRow &&
                    row.key === transferHraSummary.transferMonthKey;
                  const rowBg = isTransferRow
                    ? 'bg-sky-50/70'
                    : isSpecial
                      ? 'bg-slate-50/80'
                      : 'bg-white';
                  return (
                    <tr key={row.key} className={`${rowBg} hover:bg-blue-50/30`}>
                      <td
                        className={`sticky left-0 z-10 border border-slate-200 px-3 py-1.5 font-semibold whitespace-nowrap ${
                          isTransferRow
                            ? 'bg-sky-100 text-sky-950 border-l-4 border-l-sky-700'
                            : isSpecial
                              ? 'bg-slate-100 text-[#0F2942]'
                              : 'bg-white text-slate-900'
                        }`}
                      >
                        <span>{row.label}</span>
                        {isTransferRow && (
                          <span className="ml-1.5 inline-block text-[10px] font-bold text-sky-900 bg-white/90 border border-sky-300 rounded px-1.5 py-0.5">
                            ⇄ {transferHraSummary.fromZoneCode}→{transferHraSummary.toZoneCode}
                          </span>
                        )}
                      </td>
                      {visibleIncomeCols.map((col) => (
                        <React.Fragment key={col.field}>
                          {renderNumberCell(idx, row, col.field, col.label)}
                        </React.Fragment>
                      ))}
                      <td className="border border-slate-200 px-2 py-1.5 text-right font-mono-tabular font-bold bg-amber-50 text-slate-950 whitespace-nowrap">
                        {row.grossSalary.toLocaleString('en-IN')}
                      </td>
                      {visibleDeductionCols.map((col) => (
                        <React.Fragment key={col.field}>
                          {renderNumberCell(idx, row, col.field, col.label)}
                        </React.Fragment>
                      ))}
                      <td className="border border-slate-200 px-2 py-1.5 text-right font-mono-tabular font-semibold bg-slate-50 text-slate-900 whitespace-nowrap">
                        {row.totalDed.toLocaleString('en-IN')}
                      </td>
                      {showFestivalAdvance &&
                        renderNumberCell(idx, row, 'festivalAdvance', 'FA (Int.)')}
                      <td className="border border-slate-200 px-2 py-1.5 text-right font-mono-tabular font-bold bg-amber-50 text-emerald-900 whitespace-nowrap">
                        {row.netPay.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="bg-amber-100 font-bold text-slate-950 font-mono-tabular">
                  <td className="sticky left-0 z-10 bg-amber-100 border border-slate-300 px-3 py-2 font-sans whitespace-nowrap">
                    Total Rs
                  </td>
                  {visibleIncomeCols.map((col) => (
                    <td key={col.field} className="border border-slate-300 px-2 py-2 text-right">
                      {(salaryTotals[col.field] ?? 0).toLocaleString('en-IN')}
                    </td>
                  ))}
                  <td className="border border-slate-300 px-2 py-2 text-right bg-amber-200">
                    {salaryTotals.grossSalary.toLocaleString('en-IN')}
                  </td>
                  {visibleDeductionCols.map((col) => (
                    <td key={col.field} className="border border-slate-300 px-2 py-2 text-right">
                      {(salaryTotals[col.field] ?? 0).toLocaleString('en-IN')}
                    </td>
                  ))}
                  <td className="border border-slate-300 px-2 py-2 text-right">
                    {salaryTotals.totalDed.toLocaleString('en-IN')}
                  </td>
                  {showFestivalAdvance && (
                    <td className="border border-slate-300 px-2 py-2 text-right bg-slate-100 text-slate-800">
                      {(salaryTotals.festivalAdvance ?? 0).toLocaleString('en-IN')}
                    </td>
                  )}
                  <td className="border border-slate-300 px-2 py-2 text-right bg-amber-200">
                    {salaryTotals.netPay.toLocaleString('en-IN')}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {transferHraSummary.isTransferred && (
            <div className="px-4 sm:px-5 py-2.5 bg-sky-50 border-t border-sky-200 text-xs text-sky-950 flex flex-wrap items-center justify-between gap-2">
              <span>
                <strong className="text-sky-900">
                  ⇄ {isKn ? 'ವರ್ಗಾವಣೆ / HRA ವಲಯ ಬದಲಾವಣೆ:' : 'Transfer / HRA Zone Change:'}
                </strong>{' '}
                {transferHraSummary.transferMonthLabel} · {transferHraSummary.fromZoneLabel} (
                {transferHraSummary.monthsInFromZone} {isKn ? 'ತಿಂಗಳು' : 'mo'}) →{' '}
                {transferHraSummary.toZoneLabel} ({transferHraSummary.monthsInToZone}{' '}
                {isKn ? 'ತಿಂಗಳು' : 'mo'})
                {transferHraSummary.newPlace ? ` · ${transferHraSummary.newPlace}` : ''}
              </span>
            </div>
          )}

          {(showFestivalAdvance || generatorConfig.faAmountTaken > 0) && (
            <div className="px-4 sm:px-5 py-2.5 bg-slate-50 border-t border-slate-200 text-xs text-slate-700 flex flex-wrap items-center justify-between gap-2">
              <span>
                <strong className="text-[#0F2942]">* FA (Int.):</strong>{' '}
                {isKn
                  ? `ಹಬ್ಬದ ಮುಂಗಡ ಆಂತರಿಕ ವಸೂಲಾತಿ${generatorConfig.faAmountTaken > 0 ? ` (ಪಡೆದ FA: ${formatInr(generatorConfig.faAmountTaken)} ÷ 10 = ${formatInr(faInstallmentPreview)}/ತಿಂಗಳು · ಮಾರ್ಚ್‌ಗಿಂತ ಮುಂಚೆ: ${faRecoverySummary.recoveredBeforeFy} · ಈ ಪಟ್ಟಿಯಲ್ಲಿ: ${faRecoverySummary.recoveredInThisFy} · ಬಾಕಿ ಕಂತುಗಳು: ${faRecoverySummary.remainingAfterThisFy})` : ''} — ಒಟ್ಟು ಕಡಿತಗಳಲ್ಲಿ ಸೇರುವುದಿಲ್ಲ.`
                  : `Festival Advance internal recovery${generatorConfig.faAmountTaken > 0 ? ` (FA Taken: ${formatInr(generatorConfig.faAmountTaken)} ÷ 10 = ${formatInr(faInstallmentPreview)}/mo · Before Mar: ${faRecoverySummary.recoveredBeforeFy} · In FY: ${faRecoverySummary.recoveredInThisFy} · Remaining: ${faRecoverySummary.remainingAfterThisFy})` : ''} — NOT included in Total Deductions.`}
              </span>
              <span className="font-mono-tabular font-semibold text-slate-900">
                {isKn ? 'ಪಟ್ಟಿಯಲ್ಲಿ FA:' : 'FA in Sheet:'}{' '}
                {formatInr(salaryTotals.festivalAdvance ?? 0)}
                {faRecoverySummary.remainingAfterThisFy > 0
                  ? ` · ${isKn ? 'ಬಾಕಿ' : 'Bal'}: ${formatInr(faRecoverySummary.remainingAmountAfterFy)} (${faRecoverySummary.remainingAfterThisFy} ${isKn ? 'ಕಂತು' : 'inst'})`
                  : ''}
              </span>
            </div>
          )}
        </section>

        {/* Bottom Next Report Navigation Strip */}
        <div className="bg-[#0F2942] text-white rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold">
              {isKn
                ? 'ಮುಂದಿನ ವರದಿ: ಹಳೆಯ ಮತ್ತು ಹೊಸ ಆದಾಯ ತೆರಿಗೆ ಪದ್ಧತಿ ಹೋಲಿಕೆ'
                : 'Next Report: Income Tax Computation (Old vs New Regime)'}
            </p>
            <p className="text-xs text-slate-300 mt-1">
              {isKn
                ? `ಪ್ರಸ್ತುತ ವಾರ್ಷಿಕ ಗ್ರಾಸ್ ವೇತನ: ${formatInr(salaryTotals.grossSalary)} · ಕಡಿತವಾದ IT: ${formatInr(salaryTotals.it)}`
                : `Current Annual Gross Salary: ${formatInr(salaryTotals.grossSalary)} · Tax Deducted (IT): ${formatInr(salaryTotals.it)}`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {onOpenForm16 && (
              <button
                type="button"
                onClick={onOpenForm16}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-white/25 bg-white/10 text-white text-xs sm:text-sm font-semibold hover:bg-white/20 transition-colors"
              >
                <FileText className="w-4 h-4 text-amber-300" />
                <span>{isKn ? 'ಫಾರಂ ನಂ. 16' : 'Form No. 16'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onGoToIncomeTax}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 text-slate-950 text-sm font-bold hover:bg-amber-400 transition-colors"
            >
              <span>
                {isKn ? 'ಮುಂದಿನ ವರದಿ: ಆದಾಯ ತೆರಿಗೆ ಲೆಕ್ಕಾಚಾರ' : 'Next Report: Income Tax Computation'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Off-screen A4 Salary Sheet Surface for Dedicated PDF & WhatsApp Image Helper */}
      <div
        aria-hidden="true"
        className="fixed -left-[10000px] top-0 pointer-events-none no-print"
      >
        <div ref={salaryExportRef}>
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
      </div>

      {/* Print-Only Official A4 Statement when user clicks Print from Salary Sheet */}
      <div className="hidden print:block">
        <PrintableTaxStatement
          header={statementHeader}
          rows={rows}
          totals={salaryTotals}
          taxResult={activeTaxResult}
          comparison={taxComparison}
          hideZeroColumns={hideZeroColumns}
          faAmountTaken={generatorConfig.faAmountTaken}
          faSummary={faRecoverySummary}
        />
      </div>
    </div>
  );
};
