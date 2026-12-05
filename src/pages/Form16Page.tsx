import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Download,
  FileText,
  LayoutDashboard,
  MapPin,
  Printer,
  Save,
  Share2,
  SlidersHorizontal,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useTaxWorkspace } from '../context/TaxWorkspaceContext';
import { PrintableForm16 } from '../components/PrintableForm16';
import {
  getTalukDdoDirectory,
  saveCustomTalukDdoOverride,
} from '../config/talukDdoDirectory';
import {
  downloadForm16A4Pdf,
  shareForm16WhatsAppImage,
} from '../utils/pdf/form16PdfHelper';

interface Form16PageProps {
  onBackToSalarySheet: () => void;
  onGoToIncomeTax: () => void;
  onGoToDashboard?: () => void;
}

function parseNum(raw: string): number {
  if (raw.trim() === '') return 0;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : 0;
}

export const Form16Page: React.FC<Form16PageProps> = ({
  onBackToSalarySheet,
  onGoToIncomeTax,
  onGoToDashboard,
}) => {
  const { language } = useLanguage();
  const isKn = language === 'kn';

  const {
    statementHeader,
    form16Details,
    updateForm16Field,
    applyTalukDdoPreset,
    rows,
    selectedRegime,
    setSelectedRegime,
    taxComparison,
    activeTaxResult,
  } = useTaxWorkspace();

  const page1Ref = useRef<HTMLDivElement | null>(null);
  const page2Ref = useRef<HTMLDivElement | null>(null);
  const fullContainerRef = useRef<HTMLDivElement | null>(null);

  const [busyAction, setBusyAction] = useState<'pdf' | 'whatsapp' | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [talukSavedNotice, setTalukSavedNotice] = useState<string | null>(null);
  const [showOtherSections, setShowOtherSections] = useState(false);

  const talukDirectory = useMemo(() => getTalukDdoDirectory(), [talukSavedNotice]);

  const handleSaveTalukPreset = () => {
    const taluk = form16Details.selectedTaluk.trim();
    if (!taluk) return;
    saveCustomTalukDdoOverride(taluk, {
      employerName: form16Details.employerName.trim(),
      employerAddress: form16Details.employerAddress.trim(),
      employerPincode: form16Details.employerPincode.trim(),
      deductorTan: form16Details.deductorTan.trim().toUpperCase(),
      ddoOfficerTitle: form16Details.ddoOfficerTitle.trim() || 'B.E.O',
      ddoFullDesignation:
        form16Details.ddoFullDesignation.trim() || form16Details.employerName.trim(),
      ddoPlace: form16Details.ddoPlace.trim() || taluk,
      ddoOfficerName: form16Details.ddoOfficerName.trim(),
      ddoFatherName: form16Details.ddoFatherName.trim(),
    });
    setTalukSavedNotice(
      isKn
        ? `${taluk} ತಾಲೂಕಿನ DDO ಹೆಸರು, ವಿಳಾಸ, TAN ಮತ್ತು PIN ವಿವರಗಳನ್ನು ಶಾಶ್ವತವಾಗಿ ಉಳಿಸಲಾಗಿದೆ.`
        : `Saved DDO Name, Address, TAN & PIN preset for ${taluk} Taluk — it will auto-fill whenever ${taluk} is selected.`,
    );
    window.setTimeout(() => setTalukSavedNotice(null), 4000);
  };

  const rule = activeTaxResult.rule;

  const handleDownloadPdf = async () => {
    const pages = [page1Ref.current, page2Ref.current].filter(
      (el): el is HTMLDivElement => el !== null,
    );
    if (pages.length === 0) return;

    setBusyAction('pdf');
    setStatusMsg(null);
    try {
      const savedFile = await downloadForm16A4Pdf(pages, {
        employeeName: statementHeader.name,
        kgidNo: statementHeader.kgidNo,
        assessmentYear: rule.assessmentYear,
      });
      setStatusMsg({
        type: 'ok',
        text: isKn
          ? `ಫಾರಂ ನಂ. 16 A4 PDF (${savedFile}) ಯಶಸ್ವಿಯಾಗಿ ಡೌನ್‌ಲೋಡ್ ಆಗಿದೆ.`
          : `Form No. 16 A4 PDF (${savedFile}) downloaded successfully.`,
      });
    } catch {
      setStatusMsg({
        type: 'err',
        text: isKn
          ? 'PDF ಡೌನ್‌ಲೋಡ್ ಮಾಡಲು ತೊಂದರೆಯಾಯಿತು. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'
          : 'Could not generate Form 16 PDF. Please try again.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleShareWhatsApp = async () => {
    if (!fullContainerRef.current) return;
    setBusyAction('whatsapp');
    setStatusMsg(null);
    try {
      const res = await shareForm16WhatsAppImage(fullContainerRef.current, {
        employeeName: statementHeader.name,
        kgidNo: statementHeader.kgidNo,
        assessmentYear: rule.assessmentYear,
      });
      setStatusMsg({
        type: 'ok',
        text:
          res.method === 'web_share'
            ? isKn
              ? 'ಫಾರಂ ನಂ. 16 ಚಿತ್ರ ಹಂಚಿಕೆ ಮೆನು ತೆರೆಯಲಾಗಿದೆ.'
              : 'Share sheet opened for Form No. 16 image.'
            : isKn
              ? `ಫಾರಂ ನಂ. 16 PNG ಚಿತ್ರ (${res.filename}) ಡೌನ್‌ಲೋಡ್ ಆಗಿದೆ — ಈಗ WhatsApp ನಲ್ಲಿ ಸುಲಭವಾಗಿ ಕಳುಹಿಸಬಹುದು.`
              : `Form No. 16 image (${res.filename}) downloaded — you can now share it directly on WhatsApp.`,
      });
    } catch {
      setStatusMsg({
        type: 'err',
        text: isKn
          ? 'WhatsApp ಚಿತ್ರ ತಯಾರಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'
          : 'Could not create WhatsApp image. Please try again.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-5 no-print">
        {/* Top Action Bar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#C2410C] flex items-center gap-1.5">
              <FileText className="w-4 h-4" />
              <span>
                {isKn
                  ? `ಅಧಿಕೃತ ಫಾರಂ ನಂ. 16 [Rule 31(1)(a)] · FY ${rule.financialYear} (AY ${rule.assessmentYear})`
                  : `Official Form No. 16 [Rule 31(1)(a)] · FY ${rule.financialYear} (AY ${rule.assessmentYear})`}
              </span>
            </p>
            <h2 className="mt-1 text-lg sm:text-xl font-bold text-slate-900">
              {isKn
                ? 'ಫಾರಂ ನಂ. 16 (Part A + Part B + ಹಳೆಯ/ಹೊಸ ತೆರಿಗೆ ಸಂಕ್ಷಿಪ್ತ ಹೋಲಿಕೆ)'
                : 'Form No. 16 Generator (Part A, Part B & Short Old/New Comparison)'}
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              {isKn
                ? 'ನಿಮ್ಮ ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿ ಮತ್ತು ಆದಾಯ ತೆರಿಗೆ ಲೆಕ್ಕಾಚಾರದ ವಿವರಗಳು ಫಾರಂ ನಂ. 16 ಗೆ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಸೇರುತ್ತವೆ. DDO / ಕಛೇರಿ ವಿವರ ನಮೂದಿಸಿ A4 PDF ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ.'
                : 'Auto-linked from your Annual Salary Sheet & Income Tax entries. Enter Employer/DDO details below and download a crisp 2-page A4 PDF.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onBackToSalarySheet}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-50"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{isKn ? 'ವೇತನ ಪಟ್ಟಿ' : 'Salary Sheet'}</span>
            </button>
            <button
              type="button"
              onClick={onGoToIncomeTax}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-50"
            >
              <span>{isKn ? 'ಆದಾಯ ತೆರಿಗೆ' : 'Income Tax'}</span>
            </button>
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => void handleShareWhatsApp()}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs sm:text-sm font-semibold hover:bg-emerald-700 disabled:opacity-60"
            >
              <Share2 className="w-4 h-4" />
              <span>
                {busyAction === 'whatsapp'
                  ? isKn
                    ? 'ಚಿತ್ರ ಸಿದ್ಧವಾಗುತ್ತಿದೆ...'
                    : 'Creating PNG...'
                  : isKn
                    ? 'WhatsApp ಚಿತ್ರ ಹಂಚಿ'
                    : 'WhatsApp Image'}
              </span>
            </button>
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => void handleDownloadPdf()}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F2942] text-white text-xs sm:text-sm font-semibold hover:bg-[#163656] disabled:opacity-60"
            >
              <Download className="w-4 h-4" />
              <span>
                {busyAction === 'pdf'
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
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50"
            >
              <Printer className="w-4 h-4" />
            </button>
          </div>
        </div>

        {statusMsg && (
          <div
            className={`rounded-xl px-4 py-3 text-xs sm:text-sm font-medium border flex items-center gap-2 ${
              statusMsg.type === 'ok'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{statusMsg.text}</span>
          </div>
        )}

        {/* Employer / DDO & Part A Form */}
        <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#0F2942]" />
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                {isKn
                  ? 'ಉದ್ಯೋಗದಾತರು / DDO (B.E.O) ಮತ್ತು Part A ವಿವರಗಳು'
                  : 'Employer / DDO & Part A Certificate Details'}
              </h3>
            </div>

            <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200 self-start">
              <button
                type="button"
                onClick={() => setSelectedRegime('old')}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors ${
                  selectedRegime === 'old' ? 'bg-[#0F2942] text-white' : 'text-slate-600'
                }`}
              >
                {isKn ? 'ಹಳೆಯ ಪದ್ಧತಿ (Old)' : 'Old Regime'}
              </button>
              <button
                type="button"
                onClick={() => setSelectedRegime('new')}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors ${
                  selectedRegime === 'new' ? 'bg-[#0F2942] text-white' : 'text-slate-600'
                }`}
              >
                {isKn ? 'ಹೊಸ ಪದ್ಧತಿ (New)' : 'New Regime'}
              </button>
            </div>
          </div>

          {/* Taluk Selector — Auto-fills DDO Name, Address, TAN No & PIN No */}
          <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-3.5 flex flex-col md:flex-row md:items-end justify-between gap-3">
            <div className="flex-1">
              <label
                htmlFor="f16-taluk"
                className="flex items-center gap-1.5 text-xs font-bold text-[#0F2942] mb-1"
              >
                <MapPin className="w-3.5 h-3.5 text-[#C2410C]" />
                <span>
                  {isKn
                    ? 'ತಾಲೂಕು ಆಯ್ಕೆ ಮಾಡಿ (DDO ಹೆಸರು, ವಿಳಾಸ, TAN ಮತ್ತು PIN ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಭರ್ತಿಯಾಗುತ್ತದೆ)'
                    : 'Select Taluk (Auto-fills DDO Name, Address, TAN No. of Deductor & PIN No.)'}
                </span>
              </label>
              <select
                id="f16-taluk"
                value={form16Details.selectedTaluk}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val) {
                    applyTalukDdoPreset(val);
                  } else {
                    updateForm16Field('selectedTaluk', '');
                  }
                }}
                className="w-full h-11 rounded-xl border border-sky-300 bg-white px-3 text-sm font-semibold text-slate-900 focus:border-[#0F2942]"
              >
                <option value="">
                  {isKn
                    ? '-- ಬೆಳಗಾವಿ ಜಿಲ್ಲೆಯ ತಾಲೂಕು ಆಯ್ಕೆ ಮಾಡಿ --'
                    : '-- Select Belagavi District Taluk --'}
                </option>
                {talukDirectory.map((entry) => (
                  <option key={entry.taluk} value={entry.taluk}>
                    {isKn ? entry.labelKn : `${entry.taluk} (PIN: ${entry.employerPincode})`}
                    {entry.deductorTan ? ` · TAN: ${entry.deductorTan}` : ''}
                  </option>
                ))}
              </select>
            </div>

            {form16Details.selectedTaluk && (
              <button
                type="button"
                onClick={handleSaveTalukPreset}
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F2942] text-white text-xs font-semibold hover:bg-[#163656] transition-colors shrink-0"
              >
                <Save className="w-3.5 h-3.5" />
                <span>
                  {isKn
                    ? `${form16Details.selectedTaluk} DDO/TAN ಉಳಿಸಿ`
                    : `Save ${form16Details.selectedTaluk} DDO/TAN Preset`}
                </span>
              </button>
            )}
          </div>

          {talukSavedNotice && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs font-semibold text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{talukSavedNotice}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="sm:col-span-2">
              <label htmlFor="f16-emp" className="block text-xs font-medium text-slate-700 mb-1">
                {isKn ? 'ಉದ್ಯೋಗದಾತರ ಹೆಸರು (Employer / BEO)' : 'Employer Name (e.g., B.E.O Office)'}
              </label>
              <input
                id="f16-emp"
                type="text"
                value={form16Details.employerName}
                onChange={(e) => updateForm16Field('employerName', e.target.value)}
                placeholder="BLOCK EDUCATION OFFICER, BELAGAVI"
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm text-slate-900 focus:border-[#0F2942]"
              />
            </div>

            <div>
              <label htmlFor="f16-tan" className="block text-xs font-medium text-slate-700 mb-1">
                {isKn ? 'TAN ಸಂಖ್ಯೆ (Deductor TAN)' : 'TAN of Deductor'}
              </label>
              <input
                id="f16-tan"
                type="text"
                value={form16Details.deductorTan}
                onChange={(e) => updateForm16Field('deductorTan', e.target.value.toUpperCase())}
                placeholder="BLRB05421D"
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm font-mono-tabular uppercase text-slate-900 focus:border-[#0F2942]"
              />
            </div>

            <div>
              <label htmlFor="f16-dpan" className="block text-xs font-medium text-slate-700 mb-1">
                {isKn ? 'Deductor PAN (ಐಚ್ಛಿಕ)' : 'PAN of Deductor (Optional)'}
              </label>
              <input
                id="f16-dpan"
                type="text"
                value={form16Details.deductorPan}
                onChange={(e) => updateForm16Field('deductorPan', e.target.value.toUpperCase())}
                placeholder="—"
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm font-mono-tabular uppercase text-slate-900 focus:border-[#0F2942]"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="f16-addr" className="block text-xs font-medium text-slate-700 mb-1">
                {isKn ? 'ಕಛೇರಿ ವಿಳಾಸ (Address)' : 'Employer Address'}
              </label>
              <input
                id="f16-addr"
                type="text"
                value={form16Details.employerAddress}
                onChange={(e) => updateForm16Field('employerAddress', e.target.value)}
                placeholder="Belagavi Rural"
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm text-slate-900 focus:border-[#0F2942]"
              />
            </div>

            <div>
              <label htmlFor="f16-pin" className="block text-xs font-medium text-slate-700 mb-1">
                {isKn ? 'ಪಿನ್‌ಕೋಡ್ (Pincode)' : 'Pincode'}
              </label>
              <input
                id="f16-pin"
                type="text"
                value={form16Details.employerPincode}
                onChange={(e) => updateForm16Field('employerPincode', e.target.value)}
                placeholder="591108"
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm font-mono-tabular text-slate-900 focus:border-[#0F2942]"
              />
            </div>

            <div>
              <label htmlFor="f16-cert" className="block text-xs font-medium text-slate-700 mb-1">
                {isKn ? 'ಪ್ರಮಾಣಪತ್ರ ಸಂಖ್ಯೆ (Cert No.)' : 'Certificate No.'}
              </label>
              <input
                id="f16-cert"
                type="text"
                value={form16Details.certificateNo}
                onChange={(e) => updateForm16Field('certificateNo', e.target.value)}
                placeholder="Optional"
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm font-mono-tabular text-slate-900 focus:border-[#0F2942]"
              />
            </div>

            <div>
              <label htmlFor="f16-ddo-name" className="block text-xs font-medium text-slate-700 mb-1">
                {isKn ? 'DDO / ಅಧಿಕಾರಿ ಹೆಸರು' : 'DDO Officer Full Name'}
              </label>
              <input
                id="f16-ddo-name"
                type="text"
                value={form16Details.ddoOfficerName}
                onChange={(e) => updateForm16Field('ddoOfficerName', e.target.value)}
                placeholder="Officer Full Name"
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm text-slate-900 focus:border-[#0F2942]"
              />
            </div>

            <div>
              <label htmlFor="f16-ddo-father" className="block text-xs font-medium text-slate-700 mb-1">
                {isKn ? 'ಅಧಿಕಾರಿ ತಂದೆಯ ಹೆಸರು' : 'DDO Father’s Name'}
              </label>
              <input
                id="f16-ddo-father"
                type="text"
                value={form16Details.ddoFatherName}
                onChange={(e) => updateForm16Field('ddoFatherName', e.target.value)}
                placeholder="Father Name"
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm text-slate-900 focus:border-[#0F2942]"
              />
            </div>

            <div>
              <label htmlFor="f16-ddo-title" className="block text-xs font-medium text-slate-700 mb-1">
                {isKn ? 'ಅಧಿಕಾರಿ ಹುದ್ದೆ (Capacity)' : 'Officer Capacity (e.g., B.E.O)'}
              </label>
              <input
                id="f16-ddo-title"
                type="text"
                value={form16Details.ddoOfficerTitle}
                onChange={(e) => updateForm16Field('ddoOfficerTitle', e.target.value)}
                placeholder="B.E.O"
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm text-slate-900 focus:border-[#0F2942]"
              />
            </div>

            <div>
              <label htmlFor="f16-ddo-place" className="block text-xs font-medium text-slate-700 mb-1">
                {isKn ? 'ಸ್ಥಳ (Verification Place)' : 'Verification Place'}
              </label>
              <input
                id="f16-ddo-place"
                type="text"
                value={form16Details.ddoPlace}
                onChange={(e) => updateForm16Field('ddoPlace', e.target.value)}
                placeholder="Belagavi"
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm text-slate-900 focus:border-[#0F2942]"
              />
            </div>
          </div>

          {/* Collapsible Optional Part B Chapter VI-A Other Sections */}
          <div className="pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setShowOtherSections((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F2942] hover:underline"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>
                {showOtherSections
                  ? isKn
                    ? 'ಹೆಚ್ಚುವರಿ Chapter VI-A (80DD / 80E / 80TTA / 89) ಮರೆಮಾಡಿ'
                    : 'Hide Optional Chapter VI-A (80DD / 80E / 80TTA / Sec 89) & Quarterly Receipts'
                  : isKn
                    ? 'ಹೆಚ್ಚುವರಿ Chapter VI-A (80DD / 80E / 80TTA / 89) ಮತ್ತು Q1–Q4 ರಸೀದಿ ಸಂಖ್ಯೆ ಸೇರಿಸಿ'
                    : 'Show Optional Chapter VI-A (80DD / 80E / 80TTA / Sec 89) & Quarterly Receipts'}
              </span>
            </button>

            {showOtherSections && (
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
                {(
                  [
                    ['q1Receipt', 'Q1 Receipt No.', 'text'],
                    ['q2Receipt', 'Q2 Receipt No.', 'text'],
                    ['q3Receipt', 'Q3 Receipt No.', 'text'],
                    ['q4Receipt', 'Q4 Receipt No.', 'text'],
                    ['sec80DD', 'u/s 80DD', 'number'],
                    ['sec80U', 'u/s 80U', 'number'],
                    ['sec80DDB', 'u/s 80DDB', 'number'],
                    ['sec80E', 'u/s 80E (Edu Loan)', 'number'],
                    ['sec80TTA', 'u/s 80TTA (Bank Int)', 'number'],
                    ['reliefUs89', 'Relief u/s 89', 'number'],
                    ['bankInterest', 'Bank Interest Income', 'number'],
                    ['otherSaving', 'Other Savings', 'number'],
                  ] as const
                ).map(([field, label, inputType]) => (
                  <div key={field}>
                    <label
                      htmlFor={`f16-opt-${field}`}
                      className="block text-[11px] font-medium text-slate-600 mb-1 truncate"
                    >
                      {label}
                    </label>
                    <input
                      id={`f16-opt-${field}`}
                      type={inputType}
                      inputMode={inputType === 'number' ? 'numeric' : undefined}
                      value={
                        inputType === 'number'
                          ? (form16Details[field] as number) || ''
                          : (form16Details[field] as string)
                      }
                      placeholder={inputType === 'number' ? '0' : '—'}
                      onChange={(e) =>
                        updateForm16Field(
                          field,
                          (inputType === 'number' ? parseNum(e.target.value) : e.target.value) as never,
                        )
                      }
                      className="w-full h-9 rounded-lg border border-slate-300 px-2.5 text-xs font-mono-tabular text-slate-900"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Live 2-Page A4 Form 16 Preview (Responsive on screen, exact on Print) */}
      <div ref={fullContainerRef}>
        <PrintableForm16
          header={statementHeader}
          form16={form16Details}
          rows={rows}
          taxResult={activeTaxResult}
          comparison={taxComparison}
        />
      </div>

      {/* Bottom Next Report Navigation Strip */}
      <div className="no-print bg-[#0F2942] text-white rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-sm font-bold">
            {isKn
              ? 'ವರದಿ ನ್ಯಾವಿಗೇಶನ್ — ಫಾರಂ ನಂ. 16 ಸಿದ್ಧವಾಗಿದೆ'
              : 'Report Navigation — Form No. 16 Ready'}
          </p>
          <p className="text-xs text-slate-300 mt-1">
            {isKn
              ? 'ಹಿಂದಿನ ವರದಿಗೆ ಹಿಂತಿರುಗಿ ಅಥವಾ ಮುಂದಿನ ವರದಿಗೆ (ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿ / ಡ್ಯಾಶ್‌ಬೋರ್ಡ್) ತೆರಳಿ.'
              : 'Return to Income Tax Computation or continue to Annual Salary Sheet / Dashboard.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onGoToIncomeTax}
            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-white/25 bg-white/10 text-white text-xs sm:text-sm font-semibold hover:bg-white/20 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{isKn ? 'ಹಿಂದಿನ ವರದಿ: ಆದಾಯ ತೆರಿಗೆ' : 'Previous: Income Tax'}</span>
          </button>
          {onGoToDashboard && (
            <button
              type="button"
              onClick={onGoToDashboard}
              className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-white/25 bg-white/10 text-white text-xs sm:text-sm font-semibold hover:bg-white/20 transition-colors"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>{isKn ? 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್' : 'Dashboard'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onBackToSalarySheet}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 text-slate-950 text-sm font-bold hover:bg-amber-400 transition-colors"
          >
            <span>
              {isKn ? 'ಮುಂದಿನ ವರದಿ: ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿ' : 'Next Report: Annual Salary Sheet'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Off-screen Fixed 794px A4 Portrait Capture Surface for Exact 1cm L/R Full-Width PDF */}
      <div
        aria-hidden="true"
        className="fixed -left-[10000px] top-0 pointer-events-none no-print"
      >
        <PrintableForm16
          header={statementHeader}
          form16={form16Details}
          rows={rows}
          taxResult={activeTaxResult}
          comparison={taxComparison}
          page1Ref={page1Ref}
          page2Ref={page2Ref}
          pdfCaptureMode
        />
      </div>
    </div>
  );
};
