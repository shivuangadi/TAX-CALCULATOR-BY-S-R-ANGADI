import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CloudUpload,
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  FileText,
  Info,
  Printer,
  Share2,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useTaxWorkspace } from '../context/TaxWorkspaceContext';
import { PrintableTaxStatement } from '../components/PrintableTaxStatement';
import { getVisibleSalaryColumns } from '../utils/salaryColumns';
import {
  downloadIncomeTaxStatementA4Pdf,
  shareIncomeTaxStatementWhatsAppImage,
} from '../utils/pdf/incomeTaxPdfHelper';
import {
  deleteTaxCalculationSummary,
  saveTaxCalculationSummary,
  subscribeUserTaxCalculations,
  type SavedTaxCalculationRecord,
} from '../services/firestoreService';

interface IncomeTaxPageProps {
  onBackToSalarySheet: () => void;
  onOpenForm16?: () => void;
}

function formatInr(val: number): string {
  return `₹${Math.round(val).toLocaleString('en-IN')}`;
}

function parseNumericInput(raw: string): number {
  if (raw.trim() === '') return 0;
  const num = Number(raw);
  return Number.isFinite(num) && num >= 0 ? num : 0;
}

export const IncomeTaxPage: React.FC<IncomeTaxPageProps> = ({
  onBackToSalarySheet,
  onOpenForm16,
}) => {
  const { language } = useLanguage();
  const isKn = language === 'kn';
  const { authMode, firebaseUser } = useAuth();

  const {
    selectedFyId,
    statementHeader,
    updateHeaderField,
    generatorConfig,
    rows,
    salaryTotals,
    faRecoverySummary,
    additionalInputs,
    updateAdditionalInput,
    selectedRegime,
    setSelectedRegime,
    hideZeroColumns,
    setHideZeroColumns,
    taxComparison,
    activeTaxResult,
  } = useTaxWorkspace();

  const statementExportRef = useRef<HTMLDivElement | null>(null);
  const taxPdfPage1Ref = useRef<HTMLDivElement | null>(null);
  const taxPdfPage2Ref = useRef<HTMLDivElement | null>(null);
  const [exportBusy, setExportBusy] = useState<'pdf' | 'whatsapp' | null>(null);
  const [savingCloud, setSavingCloud] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [savedHistory, setSavedHistory] = useState<SavedTaxCalculationRecord[]>([]);

  const { hiddenCount } = getVisibleSalaryColumns(salaryTotals, hideZeroColumns);

  useEffect(() => {
    if (authMode !== 'authenticated' || !firebaseUser?.uid) {
      setSavedHistory([]);
      return;
    }

    const unsub = subscribeUserTaxCalculations(
      firebaseUser.uid,
      (items) => setSavedHistory(items),
      () => setSavedHistory([]),
    );
    return () => unsub();
  }, [authMode, firebaseUser?.uid]);

  const handleSaveToFirestore = async () => {
    if (authMode !== 'authenticated' || !firebaseUser?.uid) return;
    setSavingCloud(true);
    setSaveMessage(null);
    try {
      await saveTaxCalculationSummary(firebaseUser.uid, {
        financialYear: selectedFyId,
        regime: selectedRegime,
        grossIncome: activeTaxResult.grossTotalIncome,
        taxableIncome: activeTaxResult.taxableTotalIncome,
        totalTax: activeTaxResult.taxWithCess,
      });
      setSaveMessage({
        type: 'ok',
        text: isKn
          ? 'ಆದಾಯ ತೆರಿಗೆ ಸಾರಾಂಶವನ್ನು ನಿಮ್ಮ ಖಾಸಗಿ ಖಾತೆಯಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ.'
          : 'Tax calculation summary saved securely to your account.',
      });
    } catch {
      setSaveMessage({
        type: 'err',
        text: isKn
          ? 'ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ನಿಮ್ಮ ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕ ಪರಿಶೀಲಿಸಿ.'
          : 'Could not save calculation. Please check your connection and try again.',
      });
    } finally {
      setSavingCloud(false);
    }
  };

  const handleDeleteSaved = async (calcId: string) => {
    try {
      await deleteTaxCalculationSummary(calcId);
    } catch {
      // Errors are logged via handleFirestoreError
    }
  };

  const handleDownloadPdf = async () => {
    const pages = [taxPdfPage1Ref.current, taxPdfPage2Ref.current].filter(
      (el): el is HTMLDivElement => el !== null,
    );
    if (pages.length === 0) return;
    setExportBusy('pdf');
    setSaveMessage(null);
    try {
      const savedFile = await downloadIncomeTaxStatementA4Pdf(pages, {
        employeeName: statementHeader.name,
        kgidNo: statementHeader.kgidNo,
        financialYear: activeTaxResult.rule.financialYear,
        regime: selectedRegime,
      });
      setSaveMessage({
        type: 'ok',
        text: isKn
          ? `ಆದಾಯ ತೆರಿಗೆ 2-ಪುಟಗಳ A4 PDF (${savedFile}) ಯಶಸ್ವಿಯಾಗಿ ಡೌನ್‌ಲೋಡ್ ಆಗಿದೆ.`
          : `Income Tax Statement 2-Page A4 Portrait PDF (${savedFile}) downloaded successfully.`,
      });
    } catch {
      setSaveMessage({
        type: 'err',
        text: isKn
          ? 'PDF ರಚಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'
          : 'Could not generate A4 PDF. Please try again.',
      });
    } finally {
      setExportBusy(null);
    }
  };

  const handleShareWhatsApp = async () => {
    if (!statementExportRef.current) return;
    setExportBusy('whatsapp');
    setSaveMessage(null);
    try {
      const res = await shareIncomeTaxStatementWhatsAppImage(statementExportRef.current, {
        employeeName: statementHeader.name,
        kgidNo: statementHeader.kgidNo,
        financialYear: activeTaxResult.rule.financialYear,
        regime: selectedRegime,
      });
      setSaveMessage({
        type: 'ok',
        text:
          res.method === 'web_share'
            ? isKn
              ? 'ಆದಾಯ ತೆರಿಗೆ ಸ್ಟೇಟ್‌ಮೆಂಟ್ ಚಿತ್ರ ಹಂಚಿಕೆ ಮೆನು ತೆರೆಯಲಾಗಿದೆ.'
              : 'Share menu opened for Income Tax Statement image.'
            : isKn
              ? `ಆದಾಯ ತೆರಿಗೆ PNG ಚಿತ್ರ (${res.filename}) ಡೌನ್‌ಲೋಡ್ ಆಗಿದೆ — ಈಗ WhatsApp ನಲ್ಲಿ ಸುಲಭವಾಗಿ ಹಂಚಿಕೊಳ್ಳಬಹುದು.`
              : `Income Tax Statement image (${res.filename}) downloaded — ready to share on WhatsApp.`,
      });
    } catch {
      setSaveMessage({
        type: 'err',
        text: isKn
          ? 'WhatsApp ಚಿತ್ರ ರಚಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'
          : 'Could not create WhatsApp image. Please try again.',
      });
    } finally {
      setExportBusy(null);
    }
  };

  const { newRegime, oldRegime, recommendedRegime, savingsAmount } = taxComparison;
  const activeRule = activeTaxResult.rule;

  return (
    <div className="space-y-6">
      {/* All Interactive Controls (Hidden on A4 Print) */}
      <div className="space-y-6 no-print">
        {/* Top Action & Rule Verification Bar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
              <ShieldCheck className="w-4 h-4" />
              <span>
                {isKn
                  ? `ಪರಿಶೀಲಿಸಿದ ಅಧಿಕೃತ ನಿಯಮಗಳು · FY ${activeRule.financialYear} (AY ${activeRule.assessmentYear})`
                  : `Verified Official Tax Rules · FY ${activeRule.financialYear} (AY ${activeRule.assessmentYear})`}
              </span>
            </div>
            <h2 className="mt-1 text-lg sm:text-xl font-bold text-slate-900">
              {isKn
                ? 'ಆದಾಯ ತೆರಿಗೆ ಲೆಕ್ಕಾಚಾರ ಮತ್ತು ಅಧಿಕೃತ ಸ್ಟೇಟ್‌ಮೆಂಟ್'
                : 'Income Tax Computation & Official A4 Statement'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {activeRule.sourceReference} · {isKn ? 'ಪರಿಶೀಲಿಸಿದ ದಿನಾಂಕ:' : 'Verified:'}{' '}
              <span className="font-mono-tabular">{activeRule.verifiedDate}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onBackToSalarySheet}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-50 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{isKn ? 'ವೇತನ ಪಟ್ಟಿ' : 'Salary Sheet'}</span>
            </button>

            {onOpenForm16 && (
              <button
                type="button"
                onClick={onOpenForm16}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-50 transition-colors"
              >
                <FileText className="w-4 h-4 text-[#C2410C]" />
                <span>{isKn ? 'ಫಾರಂ ನಂ. 16' : 'Form No. 16'}</span>
              </button>
            )}

            {authMode === 'authenticated' && (
              <button
                type="button"
                disabled={savingCloud}
                onClick={() => void handleSaveToFirestore()}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#0F2942] text-[#0F2942] bg-white text-xs font-semibold hover:bg-slate-50 disabled:opacity-60 transition-colors"
              >
                <CloudUpload className="w-4 h-4" />
                <span>
                  {savingCloud
                    ? isKn
                      ? 'ಉಳಿಸಲಾಗುತ್ತಿದೆ...'
                      : 'Saving...'
                    : isKn
                      ? 'ಖಾತೆಯಲ್ಲಿ ಉಳಿಸಿ'
                      : 'Save'}
                </span>
              </button>
            )}

            <button
              type="button"
              disabled={exportBusy !== null}
              onClick={() => void handleShareWhatsApp()}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs sm:text-sm font-semibold hover:bg-emerald-700 disabled:opacity-60 transition-colors"
            >
              <Share2 className="w-4 h-4" />
              <span>
                {exportBusy === 'whatsapp'
                  ? isKn
                    ? 'ಚಿತ್ರ...'
                    : 'PNG...'
                  : isKn
                    ? 'WhatsApp ಚಿತ್ರ'
                    : 'WhatsApp Image'}
              </span>
            </button>

            <button
              type="button"
              disabled={exportBusy !== null}
              onClick={() => void handleDownloadPdf()}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F2942] text-white text-xs sm:text-sm font-semibold hover:bg-[#163656] disabled:opacity-60 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>
                {exportBusy === 'pdf'
                  ? isKn
                    ? 'PDF ಸಿದ್ಧವಾಗುತ್ತಿದೆ...'
                    : 'Generating PDF...'
                  : isKn
                    ? 'A4 PDF ಡೌನ್‌ಲೋಡ್'
                    : 'Download A4 PDF'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              aria-label={isKn ? 'ಮುದ್ರಿಸಿ' : 'Print'}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors"
            >
              <Printer className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Save confirmation feedback */}
        {saveMessage && (
          <div
            className={`rounded-xl px-4 py-3 text-xs sm:text-sm font-medium border flex items-center gap-2 ${
              saveMessage.type === 'ok'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{saveMessage.text}</span>
          </div>
        )}

        {/* Notice if Salary Sheet is still 0 */}
        {salaryTotals.grossSalary === 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-xs sm:text-sm text-amber-950">
              <FileSpreadsheet className="w-5 h-5 text-[#C2410C] shrink-0 mt-0.5" />
              <p>
                {isKn
                  ? 'ನಿಮ್ಮ ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿಯಲ್ಲಿ ಇನ್ನೂ ಮೂಲ ವೇತನ ನಮೂದಿಸಲಾಗಿಲ್ಲ (₹0). ನಿಖರ ತೆರಿಗೆ ಲೆಕ್ಕಾಚಾರಕ್ಕಾಗಿ ಮೊದಲು ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿಯನ್ನು ಭರ್ತಿ ಮಾಡಿ.'
                  : 'Your Annual Salary Sheet currently totals ₹0. Fill in your Basic Pay, Increment, DA%, and HRA% in the Annual Salary Sheet to compute exact Income Tax.'}
              </p>
            </div>
            <button
              type="button"
              onClick={onBackToSalarySheet}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#C2410C] text-white text-xs sm:text-sm font-semibold hover:bg-[#9A3412] transition-colors shrink-0"
            >
              {isKn ? 'ವೇತನ ಪಟ್ಟಿ ಭರ್ತಿ ಮಾಡಿ' : 'Fill Annual Salary Sheet'}
            </button>
          </div>
        )}

        {/* Side-by-Side Old vs New Tax Regime Column Comparison Table */}
        <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                {isKn
                  ? 'ಹಳೆಯ ಮತ್ತು ಹೊಸ ಆದಾಯ ತೆರಿಗೆ ಪದ್ಧತಿಗಳ ಪಕ್ಕಪಕ್ಕ ಹೋಲಿಕೆ (Old vs New Regime)'
                  : 'Old vs New Tax Regime — Side-by-Side Computation Comparison'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {isKn
                  ? 'ಪ್ರತಿ ಅಂಶದ ಲೆಕ್ಕಾಚಾರವನ್ನು ಒಂದೇ ಕೋಷ್ಟಕದಲ್ಲಿ ಹೋಲಿಸಿ ಮತ್ತು A4 ಮುದ್ರಣಕ್ಕೆ ಬೇಕಾದ ಪದ್ಧತಿಯನ್ನು ಆಯ್ಕೆ ಮಾಡಿ.'
                  : 'Compare every deduction, taxable income, rebate, cess, and balance payable line-by-line in parallel columns.'}
              </p>
            </div>

            {/* Regime selector for the printable statement below */}
            <div
              className="inline-flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200 self-start lg:self-auto"
              role="group"
              aria-label="Select regime for A4 statement"
            >
              <button
                type="button"
                onClick={() => setSelectedRegime('old')}
                className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  selectedRegime === 'old'
                    ? 'bg-[#0F2942] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {isKn ? 'ಹಳೆಯ ಪದ್ಧತಿ (Old)' : 'Use Old Regime'}
              </button>
              <button
                type="button"
                onClick={() => setSelectedRegime('new')}
                className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  selectedRegime === 'new'
                    ? 'bg-[#0F2942] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {isKn ? 'ಹೊಸ ಪದ್ಧತಿ (New)' : 'Use New Regime'}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-[#0F2942] text-white">
                  <th className="border-b border-slate-700 px-4 py-3 text-left font-semibold">
                    {isKn ? 'ತೆರಿಗೆ ಲೆಕ್ಕಾಚಾರದ ವಿವರಗಳು (Particulars)' : 'Computation Particulars'}
                  </th>
                  <th
                    className={`border-b border-l border-slate-700 px-4 py-3 text-right font-semibold min-w-[140px] ${
                      selectedRegime === 'old' ? 'bg-[#1E4976]' : ''
                    }`}
                  >
                    <div>{isKn ? 'ಹಳೆಯ ತೆರಿಗೆ ಪದ್ಧತಿ' : 'Old Tax Regime'}</div>
                    <div className="text-[11px] font-normal text-slate-300 mt-0.5">
                      {recommendedRegime === 'old' && salaryTotals.grossSalary > 0
                        ? isKn
                          ? 'ಕಡಿಮೆ ತೆರಿಗೆ ಶಿಫಾರಸು'
                          : 'Lower Tax Option'
                        : isKn
                          ? 'ಕಡಿತಗಳ ಸಹಿತ'
                          : 'With 80C / Sec 10 / 24(b)'}
                    </div>
                  </th>
                  <th
                    className={`border-b border-l border-slate-700 px-4 py-3 text-right font-semibold min-w-[140px] ${
                      selectedRegime === 'new' ? 'bg-[#1E4976]' : ''
                    }`}
                  >
                    <div>{isKn ? 'ಹೊಸ ತೆರಿಗೆ ಪದ್ಧತಿ (115BAC)' : 'New Tax Regime (115BAC)'}</div>
                    <div className="text-[11px] font-normal text-amber-300 mt-0.5">
                      {recommendedRegime === 'new' && salaryTotals.grossSalary > 0
                        ? isKn
                          ? 'ಕಡಿಮೆ ತೆರಿಗೆ ಶಿಫಾರಸು'
                          : 'Lower Tax Option'
                        : isKn
                          ? 'ಪೂರ್ವನಿಯೋಜಿತ ಪದ್ಧತಿ'
                          : 'Default Regime'}
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {(
                  [
                    {
                      labelEn: 'Salary as per Form 16 u/s 17(1)',
                      labelKn: 'ಒಟ್ಟು ವಾರ್ಷಿಕ ವೇತನ (Form 16 u/s 17(1))',
                      oldVal: oldRegime.salaryAsPerForm16,
                      newVal: newRegime.salaryAsPerForm16,
                    },
                    {
                      labelEn: 'Income from Pension / Family Pension',
                      labelKn: 'ಪಿಂಚಣಿ ಆದಾಯ (Pension)',
                      oldVal: oldRegime.pensionIncome,
                      newVal: newRegime.pensionIncome,
                    },
                    {
                      labelEn: 'Less: Professional Tax u/s 16(iii) [PT]',
                      labelKn: 'ಕಡಿತ: ವೃತ್ತಿ ತೆರಿಗೆ u/s 16(iii) [PT]',
                      oldVal: oldRegime.ptDeductionApplied,
                      newVal: newRegime.ptDeductionApplied,
                    },
                    {
                      labelEn: 'Less: Exemptions u/s 10 (HRA, PH & Others)',
                      labelKn: 'ಕಡಿತ: ವಿನಾಯಿತಿಗಳು u/s 10 (HRA, PH ಇತರೆ)',
                      oldVal: oldRegime.exemptionsUs10Applied + oldRegime.phExemptionApplied,
                      newVal: newRegime.exemptionsUs10Applied + newRegime.phExemptionApplied,
                    },
                    {
                      labelEn: 'Less: Standard Deduction u/s 16(ia)',
                      labelKn: 'ಕಡಿತ: ಸ್ಟ್ಯಾಂಡರ್ಡ್ ಡಿಡಕ್ಷನ್ u/s 16(ia)',
                      oldVal: oldRegime.standardDeductionApplied,
                      newVal: newRegime.standardDeductionApplied,
                    },
                    {
                      labelEn: "Income Chargeable under the head 'Salaries'",
                      labelKn: 'ವೇತನದಡಿ ತೆರಿಗೆಯೋಗ್ಯ ಆದಾಯ',
                      oldVal: oldRegime.incomeChargeableUnderSalaries,
                      newVal: newRegime.incomeChargeableUnderSalaries,
                      subtle: true,
                    },
                    {
                      labelEn: 'Add: Other Income (House Property / Interest)',
                      labelKn: 'ಸೇರಿಸಿ: ಇತರೆ ಆದಾಯ (House Property / ಬಡ್ಡಿ)',
                      oldVal: oldRegime.otherIncome,
                      newVal: newRegime.otherIncome,
                    },
                    {
                      labelEn: 'Gross Total Income',
                      labelKn: 'ಒಟ್ಟು ಸ್ಥೂಲ ಆದಾಯ (Gross Total Income)',
                      oldVal: oldRegime.grossTotalIncome,
                      newVal: newRegime.grossTotalIncome,
                      bold: true,
                    },
                    {
                      labelEn: 'Less: Home Loan Interest u/s 24(b)',
                      labelKn: 'ಕಡಿತ: ಗೃಹ ಸಾಲದ ಬಡ್ಡಿ u/s 24(b)',
                      oldVal: oldRegime.sec24Applied,
                      newVal: newRegime.sec24Applied,
                    },
                    {
                      labelEn: 'Less: Investments u/s 80C / CCC / CCD (80CCE Cap ₹1,50,000)',
                      labelKn: 'ಕಡಿತ: ಹೂಡಿಕೆಗಳು u/s 80C / 80CCE (ಗರಿಷ್ಠ ₹1,50,000)',
                      oldVal: oldRegime.investments80C.eligible80CCE,
                      newVal: newRegime.investments80C.eligible80CCE,
                    },
                    {
                      labelEn: 'Less: Additional NPS u/s 80CCD(1B), 80G & 80D',
                      labelKn: 'ಕಡಿತ: ಹೆಚ್ಚುವರಿ NPS u/s 80CCD(1B), 80G ಮತ್ತು 80D',
                      oldVal:
                        oldRegime.sec80CCD1BApplied +
                        oldRegime.sec80GApplied +
                        oldRegime.sec80DApplied,
                      newVal:
                        newRegime.sec80CCD1BApplied +
                        newRegime.sec80GApplied +
                        newRegime.sec80DApplied,
                    },
                    {
                      labelEn: 'Taxable Total Income',
                      labelKn: 'ಒಟ್ಟು ತೆರಿಗೆಯೋಗ್ಯ ಆದಾಯ (Taxable Total Income)',
                      oldVal: oldRegime.taxableTotalIncome,
                      newVal: newRegime.taxableTotalIncome,
                      highlight: 'slate',
                    },
                    {
                      labelEn: 'Income Tax on Total Income (Before Rebate)',
                      labelKn: 'ಒಟ್ಟು ಆದಾಯದ ಮೇಲಿನ ತೆರಿಗೆ (ರಿಯಾಯಿತಿ ಮುನ್ನ)',
                      oldVal: oldRegime.taxBeforeRebate,
                      newVal: newRegime.taxBeforeRebate,
                    },
                    {
                      labelEn: 'Less: Rebate u/s 87A (incl. Marginal Relief)',
                      labelKn: 'ಕಡಿತ: ರಿಯಾಯಿತಿ u/s 87A (Marginal Relief ಸಹಿತ)',
                      oldVal: oldRegime.rebate87A,
                      newVal: newRegime.rebate87A,
                    },
                    {
                      labelEn: 'Tax After Rebate',
                      labelKn: 'ರಿಯಾಯಿತಿ ನಂತರದ ತೆರಿಗೆ',
                      oldVal: oldRegime.taxAfterRebate,
                      newVal: newRegime.taxAfterRebate,
                    },
                    {
                      labelEn: 'Add: Health & Education Cess (4%)',
                      labelKn: 'ಸೇರಿಸಿ: ಆರೋಗ್ಯ ಮತ್ತು ಶಿಕ್ಷಣ ಸೆಸ್ (4%)',
                      oldVal: oldRegime.healthAndEducationCess,
                      newVal: newRegime.healthAndEducationCess,
                    },
                    {
                      labelEn: 'Total Tax Payable (with 4% Cess)',
                      labelKn: 'ಒಟ್ಟು ಪಾವತಿಸಬೇಕಾದ ತೆರಿಗೆ (4% ಸೆಸ್ ಸಹಿತ)',
                      oldVal: oldRegime.taxWithCess,
                      newVal: newRegime.taxWithCess,
                      highlight: 'navy',
                    },
                    {
                      labelEn: 'Less: Advance Tax / TDS Paid (IT Column + Extra)',
                      labelKn: 'ಕಡಿತ: ಪಾವತಿಸಿದ ಮುಂಗಡ ತೆರಿಗೆ / TDS (IT)',
                      oldVal: oldRegime.advanceTaxPaid,
                      newVal: newRegime.advanceTaxPaid,
                    },
                    {
                      labelEn: 'Add: Interest u/s 234C',
                      labelKn: 'ಸೇರಿಸಿ: ಬಡ್ಡಿ u/s 234C',
                      oldVal: oldRegime.interestUs234C,
                      newVal: newRegime.interestUs234C,
                    },
                    {
                      labelEn: 'Balance Tax Payable (negative = Refund Due)',
                      labelKn: 'ಅಂತಿಮ ಭರಣ ಮಾಡಬೇಕಾಗುವ ಬಾಕಿ ತೆರಿಗೆ (ಋಣಾತ್ಮಕ = ಮರುಪಾವತಿ)',
                      oldVal: oldRegime.balanceTaxPayable,
                      newVal: newRegime.balanceTaxPayable,
                      highlight: 'amber',
                      allowSigned: true,
                    },
                    {
                      labelEn: 'Estimated Monthly TDS (Total Tax ÷ 12)',
                      labelKn: 'ಅಂದಾಜು ಮಾಸಿಕ TDS (ಒಟ್ಟು ತೆರಿಗೆ ÷ 12)',
                      oldVal: oldRegime.estimatedMonthlyTds,
                      newVal: newRegime.estimatedMonthlyTds,
                      subtle: true,
                    },
                  ] as Array<{
                    labelEn: string;
                    labelKn: string;
                    oldVal: number;
                    newVal: number;
                    bold?: boolean;
                    subtle?: boolean;
                    highlight?: 'slate' | 'navy' | 'amber';
                    allowSigned?: boolean;
                  }>
                ).map((item) => {
                  const rowBg =
                    item.highlight === 'amber'
                      ? 'bg-amber-100/80 font-bold text-slate-950'
                      : item.highlight === 'navy'
                        ? 'bg-slate-900 text-white font-bold'
                        : item.highlight === 'slate'
                          ? 'bg-slate-100 font-bold text-slate-950'
                          : item.subtle
                            ? 'bg-slate-50/70 font-semibold text-slate-900'
                            : item.bold
                              ? 'bg-white font-semibold text-slate-900'
                              : 'bg-white text-slate-700';

                  const formatCell = (val: number) => {
                    if (item.allowSigned && val < 0) {
                      return `-${formatInr(Math.abs(val))}`;
                    }
                    return formatInr(val);
                  };

                  return (
                    <tr key={item.labelEn} className={rowBg}>
                      <td className="px-4 py-2.5">
                        {isKn ? item.labelKn : item.labelEn}
                      </td>
                      <td
                        className={`border-l px-4 py-2.5 text-right font-mono-tabular ${
                          item.highlight === 'navy'
                            ? 'border-slate-700'
                            : 'border-slate-200'
                        } ${
                          selectedRegime === 'old' && !item.highlight
                            ? 'bg-blue-50/30'
                            : ''
                        }`}
                      >
                        {formatCell(item.oldVal)}
                      </td>
                      <td
                        className={`border-l px-4 py-2.5 text-right font-mono-tabular ${
                          item.highlight === 'navy'
                            ? 'border-slate-700'
                            : 'border-slate-200'
                        } ${
                          selectedRegime === 'new' && !item.highlight
                            ? 'bg-blue-50/30'
                            : ''
                        }`}
                      >
                        {formatCell(item.newVal)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Comparison Verdict Footer Strip */}
          {salaryTotals.grossSalary > 0 && (
            <div className="bg-slate-50 border-t border-slate-200 px-4 sm:px-5 py-3 text-xs sm:text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="font-semibold text-slate-900">
                {savingsAmount === 0
                  ? isKn
                    ? 'ಎರಡೂ ಪದ್ಧತಿಗಳಲ್ಲಿ ಒಟ್ಟು ಆದಾಯ ತೆರಿಗೆ ಸಮಾನವಾಗಿದೆ.'
                    : 'Both Old and New Regimes result in the exact same tax liability.'
                  : recommendedRegime === 'new'
                    ? isKn
                      ? `ಹೊಸ ತೆರಿಗೆ ಪದ್ಧತಿಯಲ್ಲಿ ನಿಮಗೆ ${formatInr(savingsAmount)} ತೆರಿಗೆ ಉಳಿತಾಯವಾಗುತ್ತದೆ.`
                      : `New Tax Regime saves you ${formatInr(savingsAmount)} compared to Old Regime.`
                    : isKn
                      ? `ಹಳೆಯ ತೆರಿಗೆ ಪದ್ಧತಿಯಲ್ಲಿ ನಿಮಗೆ ${formatInr(savingsAmount)} ತೆರಿಗೆ ಉಳಿತಾಯವಾಗುತ್ತದೆ.`
                      : `Old Tax Regime saves you ${formatInr(savingsAmount)} compared to New Regime.`}
              </span>
              <span className="text-xs font-semibold text-[#0F2942]">
                {isKn
                  ? `A4 ಸ್ಟೇಟ್‌ಮೆಂಟ್‌ಗೆ ಆಯ್ಕೆಯಾದ ಪದ್ಧತಿ: ${selectedRegime === 'new' ? 'ಹೊಸ ಪದ್ಧತಿ' : 'ಹಳೆಯ ಪದ್ಧತಿ'}`
                  : `Selected for A4 Statement: ${selectedRegime === 'new' ? 'New Regime' : 'Old Regime'}`}
              </span>
            </div>
          )}
        </section>

        {/* Additional Income, Chapter VI-A Deductions & Declaration Inputs */}
        <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-5">
          <div className="pb-3 border-b border-slate-100">
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              {isKn
                ? 'ಹೆಚ್ಚುವರಿ ಆದಾಯ, ಕಡಿತಗಳು (80C / 24(b) / Sec 10) ಮತ್ತು ಘೋಷಣೆ ವಿವರಗಳು'
                : 'Additional Income, Deductions (80C / 24(b) / Sec 10) & Declaration Details'}
            </h3>
            {selectedRegime === 'new' && (
              <p className="mt-1 text-xs text-slate-500 flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-[#C2410C] shrink-0" />
                <span>
                  {isKn
                    ? 'ಗಮನಿಸಿ: ಹೊಸ ತೆರಿಗೆ ಪದ್ಧತಿಯಲ್ಲಿ Sec 10, PT, 24(b), 80C, 80CCD(1B) ಕಡಿತಗಳು ಅನ್ವಯವಾಗುವುದಿಲ್ಲ — ಆದರೆ ಹೋಲಿಕೆಗಾಗಿ ಇಲ್ಲಿ ನಮೂದಿಸಿದ ಮೊತ್ತವನ್ನು ಹಳೆಯ ಪದ್ಧತಿಯಲ್ಲಿ ತಕ್ಷಣ ಲೆಕ್ಕ ಹಾಕಲಾಗುತ್ತದೆ.'
                    : 'Note: Under New Regime, Sec 10, PT, 24(b), 80C & 80CCD(1B) are not deducted — values entered here still compute live for Old Regime comparison.'}
                </span>
              </p>
            )}
          </div>

          {/* Core Additional Income & Tax Adjustments */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {(
              [
                ['pensionIncome', isKn ? 'ಪಿಂಚಣಿ ಆದಾಯ (Pension)' : 'Pension / Family Pension'],
                [
                  'otherIncome',
                  isKn ? 'ಇತರೆ ಆದಾಯ (House Property/Interest)' : 'Other Income (Bank/HP)',
                ],
                [
                  'exemptionsUs10',
                  isKn ? 'ವಿನಾಯಿತಿ u/s 10 (HRA & Others)' : 'Exemptions u/s 10 (HRA/Others)',
                ],
                ['phExemption', isKn ? 'ಅಂಗವಿಕಲರ ಭತ್ಯೆ (PH)' : 'PH Conveyance Exemption'],
                [
                  'sec24HomeLoanInterest',
                  isKn ? 'ಗೃಹ ಸಾಲದ ಬಡ್ಡಿ u/s 24(b) (ಗರಿಷ್ಠ 2L)' : 'Home Loan Interest u/s 24(b)',
                ],
                ['sec80GDonations', isKn ? 'ದೇಣಿಗೆ u/s 80G' : 'Donations u/s 80G'],
                [
                  'sec80CCD1B',
                  isKn ? 'NPS u/s 80CCD(1B) (ಗರಿಷ್ಠ 50k)' : 'NPS u/s 80CCD(1B) (Max 50k)',
                ],
                ['sec80DMedical', isKn ? 'ಆರೋಗ್ಯ ವಿಮೆ u/s 80D' : 'Medical Insurance u/s 80D'],
                [
                  'extraAdvanceTax',
                  isKn ? 'ಹೆಚ್ಚುವರಿ ಮುಂಗಡ ತೆರಿಗೆ (Challan)' : 'Extra Advance / Self-Tax Paid',
                ],
                ['interestUs234C', isKn ? 'ಬಡ್ಡಿ u/s 234C' : 'Interest u/s 234C'],
              ] as Array<[keyof typeof additionalInputs, string]>
            ).map(([field, label]) => (
              <div key={field}>
                <label
                  htmlFor={`tax-${field}`}
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  {label}
                </label>
                <input
                  id={`tax-${field}`}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={additionalInputs[field] || ''}
                  placeholder="0"
                  onChange={(e) =>
                    updateAdditionalInput(field, parseNumericInput(e.target.value))
                  }
                  className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm font-mono-tabular text-slate-900 focus:border-[#0F2942]"
                />
              </div>
            ))}

            <div>
              <label
                htmlFor="decl-date"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                {isKn ? 'ಘೋಷಣೆ ದಿನಾಂಕ (Date)' : 'Declaration Date'}
              </label>
              <input
                id="decl-date"
                type="date"
                value={statementHeader.declarationDate}
                onChange={(e) => updateHeaderField('declarationDate', e.target.value)}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm font-mono-tabular text-slate-900 focus:border-[#0F2942]"
              />
            </div>

            <div>
              <label
                htmlFor="decl-place"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                {isKn ? 'ಸ್ಥಳ (Place)' : 'Declaration Place'}
              </label>
              <input
                id="decl-place"
                type="text"
                value={statementHeader.place}
                onChange={(e) => updateHeaderField('place', e.target.value)}
                placeholder={isKn ? 'ಉದಾ: ಬೆಳಗಾವಿ' : 'e.g., Belagavi'}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm text-slate-900 focus:border-[#0F2942]"
              />
            </div>
          </div>

          {/* Manual 80C Investments (Supplementing Salary Sheet GIS, GPF, NPS, LIC, KGID) */}
          <div className="pt-4 border-t border-slate-100">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
              <p className="text-xs font-semibold text-slate-800">
                {isKn
                  ? 'ಹೆಚ್ಚುವರಿ ಹೂಡಿಕೆಗಳು u/s 80C (GIS, GPF, NPS, LIC, KGID ವೇತನ ಪಟ್ಟಿಯಿಂದ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಸೇರುತ್ತವೆ)'
                  : 'Additional 80C Investments (GIS, GPF, NPS, LIC & KGID are auto-linked from Salary Sheet)'}
              </p>
              <span className="text-xs font-mono-tabular text-slate-600">
                {isKn ? 'ಒಟ್ಟು 80C:' : 'Total 80C:'}{' '}
                <strong>{formatInr(oldRegime.investments80C.grossTotal80C)}</strong> (
                {isKn ? 'ಅರ್ಹ ಮಿತಿ:' : 'Eligible Cap:'}{' '}
                <strong>{formatInr(oldRegime.investments80C.eligible80CCE)}</strong>)
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {(
                [
                  ['nsc', 'NSC'],
                  ['tuitionFee', 'Tuition Fee'],
                  ['otherInsurance', 'Oth Insurance'],
                  ['houseLoanPrincipal', 'House Loan'],
                  ['pli', 'PLI'],
                  ['licByHand', 'LIC By Hand'],
                  ['ppfAndOther', 'PPF & Other'],
                ] as Array<[keyof typeof additionalInputs, string]>
              ).map(([field, label]) => (
                <div key={field}>
                  <label
                    htmlFor={`tax-80c-${field}`}
                    className="block text-[11px] font-medium text-slate-600 mb-1 truncate"
                  >
                    {label}
                  </label>
                  <input
                    id={`tax-80c-${field}`}
                    type="number"
                    inputMode="numeric"
                    min={0}
                    value={additionalInputs[field] || ''}
                    placeholder="0"
                    onChange={(e) =>
                      updateAdditionalInput(field, parseNumericInput(e.target.value))
                    }
                    className="w-full h-10 rounded-lg border border-slate-300 px-2.5 text-sm font-mono-tabular text-slate-900 focus:border-[#0F2942]"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Saved Tax Calculations History (Authenticated Users Only) */}
        {authMode === 'authenticated' && savedHistory.length > 0 && (
          <section className="bg-white border border-slate-200 rounded-2xl p-5">
            <h3 className="text-sm font-bold text-slate-900 mb-3">
              {isKn ? 'ಉಳಿಸಿದ ಆದಾಯ ತೆರಿಗೆ ಸಾರಾಂಶಗಳು (ನಿಮ್ಮ ಖಾಸಗಿ ಖಾತೆ)' : 'Saved Tax Calculation Summaries'}
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 text-left">
                    <th className="py-2 pr-3 font-medium">{isKn ? 'ಆರ್ಥಿಕ ವರ್ಷ' : 'FY'}</th>
                    <th className="py-2 pr-3 font-medium">{isKn ? 'ಪದ್ಧತಿ' : 'Regime'}</th>
                    <th className="py-2 pr-3 font-medium text-right">
                      {isKn ? 'ಒಟ್ಟು ಆದಾಯ' : 'Gross Income'}
                    </th>
                    <th className="py-2 pr-3 font-medium text-right">
                      {isKn ? 'ತೆರಿಗೆಯೋಗ್ಯ ಆದಾಯ' : 'Taxable Income'}
                    </th>
                    <th className="py-2 pr-3 font-medium text-right">
                      {isKn ? 'ಒಟ್ಟು ತೆರಿಗೆ' : 'Total Tax'}
                    </th>
                    <th className="py-2 text-right font-medium">{isKn ? 'ಕ್ರಿಯೆ' : 'Action'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono-tabular">
                  {savedHistory.map((item) => (
                    <tr key={item.id}>
                      <td className="py-2.5 pr-3 font-semibold text-slate-900">
                        {item.financialYear}
                      </td>
                      <td className="py-2.5 pr-3 font-sans uppercase text-slate-700">
                        {item.regime}
                      </td>
                      <td className="py-2.5 pr-3 text-right">{formatInr(item.grossIncome)}</td>
                      <td className="py-2.5 pr-3 text-right">{formatInr(item.taxableIncome)}</td>
                      <td className="py-2.5 pr-3 text-right font-semibold text-[#0F2942]">
                        {formatInr(item.totalTax)}
                      </td>
                      <td className="py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => void handleDeleteSaved(item.id)}
                          aria-label={isKn ? 'ಅಳಿಸಿ' : 'Delete saved calculation'}
                          className="p-1.5 text-slate-400 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Section Heading & Zero-Column Hide Control above Official Statement Preview */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              {isKn
                ? 'ಅಧಿಕೃತ A4 ಆದಾಯ ತೆರಿಗೆ ಸ್ಟೇಟ್‌ಮೆಂಟ್ ಪೂರ್ವವೀಕ್ಷಣೆ'
                : 'Official A4 Income Tax Statement Preview'}
            </h3>
            <p className="text-xs text-slate-500">
              {isKn
                ? 'A4 ಅಳತೆಗೆ ಸರಿಹೊಂದುವಂತೆ 0 ಇರುವ ವೇತನ ಕಾಲಂಗಳನ್ನು ಮರೆಮಾಡಬಹುದು ಮತ್ತು ನೇರವಾಗಿ PDF ಡೌನ್‌ಲೋಡ್ ಅಥವಾ WhatsApp ಚಿತ್ರ ಹಂಚಬಹುದು.'
                : 'Hide all-zero salary columns for a clean A4 fit, then download A4 PDF or share as a WhatsApp image.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setHideZeroColumns((v) => !v)}
            className={`min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors shrink-0 self-start sm:self-auto ${
              hideZeroColumns
                ? 'bg-[#0F2942] text-white border-[#0F2942]'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            {hideZeroColumns ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span>
              {hideZeroColumns
                ? isKn
                  ? `0 ಇರುವ ಕಾಲಂ ಮರೆಮಾಡಲಾಗಿದೆ (${hiddenCount})`
                  : `0-Value Columns Hidden (${hiddenCount})`
                : isKn
                  ? '0 ಇರುವ ಕಾಲಂ ಮರೆಮಾಡಿ'
                  : 'Hide 0-Value Columns'}
            </span>
          </button>
        </div>
      </div>

      {/* Live 2-Page Official A4 Tax Statement Preview & Print Surface */}
      <div ref={statementExportRef} className="max-w-[794px] mx-auto print:max-w-none">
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

      {/* Bottom Next Report Navigation Strip */}
      <div className="no-print bg-[#0F2942] text-white rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-sm font-bold">
            {isKn
              ? 'ಮುಂದಿನ ವರದಿ: ಅಧಿಕೃತ ಫಾರಂ ನಂ. 16 (Part A + Part B)'
              : 'Next Report: Official Form No. 16 (Part A + Part B)'}
          </p>
          <p className="text-xs text-slate-300 mt-1">
            {isKn
              ? 'ನಿಮ್ಮ ಆದಾಯ ತೆರಿಗೆ ಲೆಕ್ಕಾಚಾರದ ವಿವರಗಳು ಫಾರಂ ನಂ. 16 ಗೆ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಲಿಂಕ್ ಆಗಿವೆ.'
              : 'Your salary and income tax computation details are automatically linked to Form No. 16.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onBackToSalarySheet}
            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-white/25 bg-white/10 text-white text-xs sm:text-sm font-semibold hover:bg-white/20 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{isKn ? 'ಹಿಂದಿನ ವರದಿ: ವೇತನ ಪಟ್ಟಿ' : 'Previous: Salary Sheet'}</span>
          </button>
          {onOpenForm16 && (
            <button
              type="button"
              onClick={onOpenForm16}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 text-slate-950 text-sm font-bold hover:bg-amber-400 transition-colors"
            >
              <span>{isKn ? 'ಮುಂದಿನ ವರದಿ: ಫಾರಂ ನಂ. 16' : 'Next Report: Form No. 16'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Off-screen Fixed 794px A4 Portrait Capture Surface (Guarantees exact 1cm L/R margins on desktop & mobile) */}
      <div
        aria-hidden="true"
        className="fixed -left-[10000px] top-0 pointer-events-none no-print"
      >
        <PrintableTaxStatement
          header={statementHeader}
          rows={rows}
          totals={salaryTotals}
          taxResult={activeTaxResult}
          comparison={taxComparison}
          hideZeroColumns={hideZeroColumns}
          faAmountTaken={generatorConfig.faAmountTaken}
          faSummary={faRecoverySummary}
          page1Ref={taxPdfPage1Ref}
          page2Ref={taxPdfPage2Ref}
          pdfCaptureMode
        />
      </div>
    </div>
  );
};
