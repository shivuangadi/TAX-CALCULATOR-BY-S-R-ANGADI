import React from 'react';
import { ArrowLeft, CheckCircle2, Clock, FileUp, ShieldCheck } from 'lucide-react';
import { FINANCIAL_YEARS } from '../config/constants';
import { getModuleById } from '../config/modules';
import { useLanguage } from '../context/LanguageContext';
import type { ModuleId } from '../types';
import { ModuleIcon } from '../components/ModuleIcon';

interface ModulePlaceholderPageProps {
  moduleId: ModuleId;
  selectedFyId: string;
  onBackToDashboard: () => void;
}

export const ModulePlaceholderPage: React.FC<ModulePlaceholderPageProps> = ({
  moduleId,
  selectedFyId,
  onBackToDashboard,
}) => {
  const { language, t } = useLanguage();
  const mod = getModuleById(moduleId);
  const fy = FINANCIAL_YEARS.find((f) => f.id === selectedFyId) ?? FINANCIAL_YEARS[0];

  const title = language === 'kn' ? mod.labelKn : mod.labelEn;
  const shortDesc = language === 'kn' ? mod.shortDescKn : mod.shortDescEn;
  const plannedItems = language === 'kn' ? mod.plannedItemsKn : mod.plannedItemsEn;
  const verificationNote =
    language === 'kn' ? mod.verificationNoteKn : mod.verificationNoteEn;

  const isAwaitingPdf = Boolean(mod.awaitingPdfFormat);

  return (
    <div className="max-w-3xl space-y-6">
      <button
        type="button"
        onClick={onBackToDashboard}
        className="inline-flex items-center gap-2 min-h-[40px] text-sm font-medium text-[#0F2942] hover:text-[#C2410C] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{t.placeholder.backToDashboard}</span>
      </button>

      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#0F2942] text-white flex items-center justify-center shrink-0">
            <ModuleIcon moduleId={moduleId} className="w-6 h-6 text-amber-300" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#C2410C]">
              {isAwaitingPdf
                ? t.placeholder.awaitingPdfLabel
                : `${t.placeholder.statusLabel} · ${t.app.scheduledForPhase} ${mod.phase}`}{' '}
              ·{' '}
              <span className="font-mono-tabular">
                FY {fy.financialYear} (AY {fy.assessmentYear})
              </span>
            </p>
            <h2 className="mt-1 text-xl sm:text-2xl font-bold text-slate-900">{title}</h2>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{shortDesc}</p>
          </div>
        </div>

        {/* Status Notice: Special Awaiting PDF Banner for Annual Salary Sheet */}
        <div
          className={`mt-6 rounded-xl border p-4 sm:p-5 flex items-start gap-3 ${
            isAwaitingPdf
              ? 'bg-amber-50/70 border-amber-200'
              : 'bg-slate-50 border-slate-200'
          }`}
        >
          {isAwaitingPdf ? (
            <FileUp className="w-5 h-5 text-[#C2410C] shrink-0 mt-0.5" />
          ) : (
            <Clock className="w-5 h-5 text-[#0F2942] shrink-0 mt-0.5" />
          )}
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              {isAwaitingPdf ? t.placeholder.awaitingPdfHeading : t.placeholder.honestyHeading}
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-slate-700 leading-relaxed">
              {isAwaitingPdf ? t.placeholder.awaitingPdfBody : t.placeholder.honestyBody}
            </p>
          </div>
        </div>

        {/* Confirmed Planned Capabilities List */}
        {plannedItems.length > 0 && (
          <div className="mt-6 pt-6 border-t border-slate-100">
            <h3 className="text-sm font-bold text-slate-900">
              {t.placeholder.plannedCapabilitiesTitle}
            </h3>
            <ul className="mt-3.5 space-y-2.5">
              {plannedItems.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-1" />
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Verification Standard Note */}
        {verificationNote && (
          <div className="mt-6 rounded-xl bg-emerald-50/70 border border-emerald-200 p-4 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-emerald-950">
                {t.placeholder.verificationStandardTitle}
              </p>
              <p className="mt-1 text-xs text-emerald-900 leading-relaxed">
                {verificationNote}
              </p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
