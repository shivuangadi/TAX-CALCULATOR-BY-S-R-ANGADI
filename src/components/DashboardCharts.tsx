import React, { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Scale,
  TrendingUp,
} from 'lucide-react';
import type { SalaryRow, SalaryTotals } from '../calculations/salaryEngine';
import type { TaxRegimeComparison } from '../calculations/taxEngine';
import type { ModuleId } from '../types';

interface DashboardChartsProps {
  isKn: boolean;
  financialYear: string;
  assessmentYear: string;
  rows: SalaryRow[];
  salaryTotals: SalaryTotals;
  taxComparison: TaxRegimeComparison;
  selectedRegime: 'old' | 'new';
  onSelectModule: (id: ModuleId) => void;
}

function fmtInr(val: number): string {
  return `₹${Math.round(val).toLocaleString('en-IN')}`;
}

function fmtCompactInr(val: number): string {
  const n = Math.round(val);
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)}Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(2)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}k`;
  return `₹${n}`;
}

function fmtAxisTick(val: number): string {
  const n = Math.round(val);
  if (n === 0) return '₹0';
  if (n >= 100000) {
    const l = n / 100000;
    return `₹${Number.isInteger(l) ? l : l.toFixed(1)}L`;
  }
  if (n >= 1000) {
    const k = n / 1000;
    return `₹${Number.isInteger(k) ? k : k.toFixed(1)}k`;
  }
  return `₹${n}`;
}

/**
 * Computes a clean, rounded Y-axis ceiling strictly driven by the user's real data
 * so every vertical bar height corresponds accurately to the plotted scale.
 */
function getNiceAxisMax(rawMax: number): number {
  if (rawMax <= 0) return 10000;
  const padded = rawMax * 1.12;
  const magnitude = Math.pow(10, Math.floor(Math.log10(padded)));
  const normalized = padded / magnitude;
  let step = 10;
  if (normalized <= 1.2) step = 1.2;
  else if (normalized <= 1.5) step = 1.5;
  else if (normalized <= 2) step = 2;
  else if (normalized <= 2.5) step = 2.5;
  else if (normalized <= 3) step = 3;
  else if (normalized <= 4) step = 4;
  else if (normalized <= 5) step = 5;
  else if (normalized <= 6) step = 6;
  else if (normalized <= 8) step = 8;
  return Math.ceil(step * magnitude);
}

interface VerticalBarDatum {
  key: string;
  shortLabelKn: string;
  shortLabelEn: string;
  fullLabelKn: string;
  fullLabelEn: string;
  value: number;
  barClass: string;
  textClass: string;
}

export const DashboardCharts: React.FC<DashboardChartsProps> = ({
  isKn,
  financialYear,
  assessmentYear,
  rows,
  salaryTotals,
  taxComparison,
  selectedRegime,
  onSelectModule,
}) => {
  const [salaryChartMode, setSalaryChartMode] = useState<'annual' | 'monthly' | 'hike'>('annual');
  const [taxChartMode, setTaxChartMode] = useState<'tax' | 'income'>('tax');

  const hasSalaryData = salaryTotals.grossSalary > 0;
  const oldReg = taxComparison.oldRegime;
  const newReg = taxComparison.newRegime;

  // ==================== CHART 1 DATA: SALARY DETAILS & YEARLY HIKE (VERTICAL) ====================
  const monthlyRows = rows.filter((r) => r.isMonthlyRow);
  const marRow = monthlyRows[0];
  const febRow = monthlyRows[monthlyRows.length - 1];

  const startMonthlyGross = marRow?.grossSalary ?? 0;
  const endMonthlyGross = febRow?.grossSalary ?? 0;
  const monthlyHikeAmount = Math.max(0, endMonthlyGross - startMonthlyGross);

  const daArr1Gross = rows.find((r) => r.key === 'DA-Arr-I')?.grossSalary ?? 0;
  const daArr2Gross = rows.find((r) => r.key === 'DA-Arr-II')?.grossSalary ?? 0;

  const annualWithoutHike = startMonthlyGross * 12;
  const annualWithHikes =
    monthlyRows.reduce((sum, r) => sum + r.grossSalary, 0) + daArr1Gross + daArr2Gross;
  const overallYearlyHike = Math.max(0, annualWithHikes - annualWithoutHike);
  const overallHikePct =
    annualWithoutHike > 0 ? (overallYearlyHike / annualWithoutHike) * 100 : 0;

  const incAndHraGain = monthlyRows.reduce(
    (sum, r) =>
      sum +
      Math.max(0, r.basicPay - (marRow?.basicPay ?? 0)) +
      Math.max(0, r.hra - (marRow?.hra ?? 0)),
    0,
  );
  const daAndArrearsGain =
    monthlyRows.reduce((sum, r) => sum + Math.max(0, r.da - (marRow?.da ?? 0)), 0) +
    daArr1Gross +
    daArr2Gross;

  const otherEarnings =
    salaryTotals.otha + salaryTotals.ma + salaryTotals.fpa + salaryTotals.splPay;

  const annualBars: VerticalBarDatum[] = [
    {
      key: 'gross',
      shortLabelKn: 'ಗ್ರಾಸ್',
      shortLabelEn: 'Gross',
      fullLabelKn: 'ಒಟ್ಟು ಗ್ರಾಸ್ ವೇತನ',
      fullLabelEn: 'Annual Gross Salary',
      value: salaryTotals.grossSalary,
      barClass: 'bg-[#0F2942]',
      textClass: 'text-[#0F2942]',
    },
    {
      key: 'basic',
      shortLabelKn: 'ಮೂಲ',
      shortLabelEn: 'Basic',
      fullLabelKn: 'ಮೂಲ ವೇತನ (Basic)',
      fullLabelEn: 'Basic Pay',
      value: salaryTotals.basicPay,
      barClass: 'bg-sky-600',
      textClass: 'text-sky-900',
    },
    {
      key: 'da',
      shortLabelKn: 'DA',
      shortLabelEn: 'DA',
      fullLabelKn: 'ತುಟ್ಟಿಭತ್ಯೆ (DA + Arrears)',
      fullLabelEn: 'DA (+ Arrears)',
      value: salaryTotals.da,
      barClass: 'bg-indigo-600',
      textClass: 'text-indigo-900',
    },
    {
      key: 'hra',
      shortLabelKn: 'HRA',
      shortLabelEn: 'HRA',
      fullLabelKn: 'ಮನೆ ಬಾಡಿಗೆ ಭತ್ಯೆ (HRA)',
      fullLabelEn: 'HRA',
      value: salaryTotals.hra,
      barClass: 'bg-teal-600',
      textClass: 'text-teal-900',
    },
    ...(otherEarnings > 0
      ? [
          {
            key: 'other',
            shortLabelKn: 'ಇತರೆ',
            shortLabelEn: 'Other',
            fullLabelKn: 'ಇತರೆ ಭತ್ಯೆಗಳು (OthA/MA)',
            fullLabelEn: 'Other Allowances',
            value: otherEarnings,
            barClass: 'bg-cyan-600',
            textClass: 'text-cyan-900',
          },
        ]
      : []),
    ...(overallYearlyHike > 0
      ? [
          {
            key: 'hike',
            shortLabelKn: 'ಒಟ್ಟು ಏರಿಕೆ',
            shortLabelEn: 'Yr Hike',
            fullLabelKn: 'DA ಏರಿಕೆ + ಇಂಕ್ರಿಮೆಂಟ್ ನಂತರದ ಒಟ್ಟು ವಾರ್ಷಿಕ ಏರಿಕೆ',
            fullLabelEn: 'Overall Yearly Hike (After DA Hike & Increment)',
            value: overallYearlyHike,
            barClass: 'bg-amber-500',
            textClass: 'text-amber-800',
          },
        ]
      : []),
    {
      key: 'ded',
      shortLabelKn: 'ಕಡಿತ',
      shortLabelEn: 'Ded.',
      fullLabelKn: 'ಒಟ್ಟು ಕಡಿತಗಳು (Deductions)',
      fullLabelEn: 'Total Deductions',
      value: salaryTotals.totalDed,
      barClass: 'bg-rose-600',
      textClass: 'text-rose-800',
    },
    {
      key: 'net',
      shortLabelKn: 'ನಿವ್ವಳ',
      shortLabelEn: 'Net Pay',
      fullLabelKn: 'ನಿವ್ವಳ ವೇತನ (Net Pay)',
      fullLabelEn: 'Annual Net Pay',
      value: salaryTotals.netPay,
      barClass: 'bg-emerald-600',
      textClass: 'text-emerald-900',
    },
  ];

  const annualAxisMax = getNiceAxisMax(Math.max(0, ...annualBars.map((b) => b.value)));

  // Monthly (Mar–Feb) Vertical Bars
  const monthlyAxisMax = getNiceAxisMax(
    Math.max(0, ...monthlyRows.map((r) => Math.max(r.grossSalary, r.netPay))),
  );

  // Dedicated Yearly Hike Comparison & Breakdown Vertical Bars
  const yearlyHikeBars: VerticalBarDatum[] = [
    {
      key: 'base_annual',
      shortLabelKn: 'ಏರಿಕೆ ಮುನ್ನ',
      shortLabelEn: 'Before Hike',
      fullLabelKn: 'DA ಏರಿಕೆ & ಇಂಕ್ರಿಮೆಂಟ್ ಇಲ್ಲದ ವಾರ್ಷಿಕ ವೇತನ (12 × ಮಾರ್ಚ್)',
      fullLabelEn: 'Annual Salary Without Hikes (12 × Mar)',
      value: annualWithoutHike,
      barClass: 'bg-slate-500',
      textClass: 'text-slate-700',
    },
    {
      key: 'after_annual',
      shortLabelKn: 'ಏರಿಕೆ ನಂತರ',
      shortLabelEn: 'After Hike',
      fullLabelKn: 'DA ಏರಿಕೆ + ಇಂಕ್ರಿಮೆಂಟ್ ನಂತರದ ಈ ವರ್ಷದ ವೇತನ',
      fullLabelEn: 'This Year Salary After DA Hikes & Increment',
      value: annualWithHikes,
      barClass: 'bg-[#0F2942]',
      textClass: 'text-[#0F2942]',
    },
    {
      key: 'inc_gain',
      shortLabelKn: 'ಇಂಕ್ರಿಮೆಂಟ್',
      shortLabelEn: 'Inc + HRA',
      fullLabelKn: 'ವಾರ್ಷಿಕ ಇಂಕ್ರಿಮೆಂಟ್ (+ HRA) ನಿಂದಾದ ಏರಿಕೆ',
      fullLabelEn: 'Gain from Annual Increment (+ HRA)',
      value: incAndHraGain,
      barClass: 'bg-sky-600',
      textClass: 'text-sky-900',
    },
    {
      key: 'da_gain',
      shortLabelKn: 'DA ಏರಿಕೆ',
      shortLabelEn: 'DA + Arr',
      fullLabelKn: 'DA ಏರಿಕೆ ಮತ್ತು DA Arrears ನಿಂದಾದ ಒಟ್ಟು ಲಾಭ',
      fullLabelEn: 'Gain from DA Hikes & DA Arrears',
      value: daAndArrearsGain,
      barClass: 'bg-indigo-600',
      textClass: 'text-indigo-900',
    },
    {
      key: 'total_hike',
      shortLabelKn: 'ಒಟ್ಟು ಏರಿಕೆ',
      shortLabelEn: 'Total Hike',
      fullLabelKn: 'ಈ ವರ್ಷದ ಒಟ್ಟು ವೇತನ ಏರಿಕೆ (DA + ಇಂಕ್ರಿಮೆಂಟ್)',
      fullLabelEn: 'Overall Salary Hike This Year (DA + Increment)',
      value: overallYearlyHike,
      barClass: 'bg-emerald-600',
      textClass: 'text-emerald-800',
    },
  ];
  const hikeAxisMax = getNiceAxisMax(Math.max(0, ...yearlyHikeBars.map((b) => b.value)));

  // ==================== CHART 2 DATA: TAX DETAILS & OLD vs NEW SLAB (VERTICAL) ====================
  const taxVerticalBars: VerticalBarDatum[] = [
    {
      key: 'old_tax',
      shortLabelKn: 'ಹಳೆಯ ತೆರಿಗೆ',
      shortLabelEn: 'Old Tax',
      fullLabelKn: 'ಹಳೆಯ ಪದ್ಧತಿ ಒಟ್ಟು ತೆರಿಗೆ (+4% ಸೆಸ್)',
      fullLabelEn: 'Old Regime Total Tax (+4% Cess)',
      value: oldReg.taxWithCess,
      barClass: 'bg-[#C2410C]',
      textClass: 'text-[#C2410C]',
    },
    {
      key: 'new_tax',
      shortLabelKn: 'ಹೊಸ ತೆರಿಗೆ',
      shortLabelEn: 'New Tax',
      fullLabelKn: 'ಹೊಸ ಪದ್ಧತಿ ಒಟ್ಟು ತೆರಿಗೆ (+4% ಸೆಸ್)',
      fullLabelEn: 'New Regime Total Tax (+4% Cess)',
      value: newReg.taxWithCess,
      barClass: 'bg-emerald-600',
      textClass: 'text-emerald-800',
    },
    {
      key: 'tds',
      shortLabelKn: 'ಪಾವತಿ TDS',
      shortLabelEn: 'TDS Paid',
      fullLabelKn: 'ಕಡಿತವಾದ ಆದಾಯ ತೆರಿಗೆ (TDS / IT)',
      fullLabelEn: 'Income Tax Already Deducted (TDS)',
      value: oldReg.advanceTaxPaid,
      barClass: 'bg-[#0F2942]',
      textClass: 'text-[#0F2942]',
    },
    {
      key: 'old_bal',
      shortLabelKn: 'ಹಳೆಯ ಬಾಕಿ',
      shortLabelEn: 'Old Bal.',
      fullLabelKn: 'ಹಳೆಯ ಪದ್ಧತಿ ಬಾಕಿ ತೆರಿಗೆ',
      fullLabelEn: 'Old Regime Balance Payable',
      value: Math.max(0, oldReg.balanceTaxPayable),
      barClass: 'bg-amber-600',
      textClass: 'text-amber-800',
    },
    {
      key: 'new_bal',
      shortLabelKn: 'ಹೊಸ ಬಾಕಿ',
      shortLabelEn: 'New Bal.',
      fullLabelKn: 'ಹೊಸ ಪದ್ಧತಿ ಬಾಕಿ ತೆರಿಗೆ',
      fullLabelEn: 'New Regime Balance Payable',
      value: Math.max(0, newReg.balanceTaxPayable),
      barClass: 'bg-teal-600',
      textClass: 'text-teal-800',
    },
  ];
  const taxAxisMax = getNiceAxisMax(Math.max(0, ...taxVerticalBars.map((b) => b.value)));

  const oldExemptions = Math.max(0, oldReg.salaryAsPerForm16 - oldReg.taxableTotalIncome);
  const newExemptions = Math.max(0, newReg.salaryAsPerForm16 - newReg.taxableTotalIncome);
  const incomeComparisonGroups = [
    {
      key: 'gross_income',
      labelKn: 'ಒಟ್ಟು ವೇತನ',
      labelEn: 'Gross Salary',
      oldVal: oldReg.salaryAsPerForm16,
      newVal: newReg.salaryAsPerForm16,
    },
    {
      key: 'exemptions',
      labelKn: 'ಒಟ್ಟು ವಿನಾಯಿತಿ',
      labelEn: 'Exemptions',
      oldVal: oldExemptions,
      newVal: newExemptions,
    },
    {
      key: 'taxable',
      labelKn: 'ತೆರಿಗೆ ಆದಾಯ',
      labelEn: 'Taxable Inc.',
      oldVal: oldReg.taxableTotalIncome,
      newVal: newReg.taxableTotalIncome,
    },
  ];
  const incomeAxisMax = getNiceAxisMax(
    Math.max(0, ...incomeComparisonGroups.flatMap((g) => [g.oldVal, g.newVal])),
  );

  const recommendedIsNew = taxComparison.recommendedRegime === 'new';
  const savingsAmount = Math.abs(oldReg.taxWithCess - newReg.taxWithCess);

  const renderGridAndYAxis = (axisMax: number) => {
    const ticks = [1, 0.75, 0.5, 0.25, 0];
    return (
      <>
        {/* Y-Axis Scale Column */}
        <div className="w-12 sm:w-14 pr-2 flex flex-col justify-between text-right text-[10px] font-mono-tabular text-slate-500 select-none shrink-0 pb-6">
          {ticks.map((t) => (
            <span key={t} className="leading-none">
              {fmtAxisTick(axisMax * t)}
            </span>
          ))}
        </div>
      </>
    );
  };

  return (
    <section
      aria-label={isKn ? 'ವೇತನ ಮತ್ತು ಆದಾಯ ತೆರಿಗೆ ಗ್ರಾಫ್‌ಗಳು' : 'Salary and Income Tax Graphs'}
      className="grid grid-cols-1 xl:grid-cols-2 gap-5"
    >
      {/* ==================== RECTANGULAR BOX 1: SALARY DETAILS VERTICAL BAR GRAPH ==================== */}
      <div className="bg-white border border-slate-300 rounded-md p-4 sm:p-5 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded bg-slate-100 border border-slate-200 text-[#0F2942] flex items-center justify-center shrink-0">
                <BarChart3 className="w-4 h-4" />
              </span>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  {isKn ? '1. ವೇತನ ವಿವರಗಳ ಲಂಬ ಬಾರ್ ಗ್ರಾಫ್' : '1. Salary Details Vertical Bar Graph'}
                </h3>
                <p className="text-xs text-slate-500">
                  FY {financialYear} ·{' '}
                  {isKn ? 'ಗ್ರಾಸ್, ಮೂಲ, DA, HRA, ಕಡಿತ & ನೆಟ್ ಪೇ' : 'Gross, Basic, DA, HRA, Deductions & Net Pay'}
                </p>
              </div>
            </div>

            <div className="inline-flex p-0.5 rounded bg-slate-100 border border-slate-200 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setSalaryChartMode('annual')}
                className={`px-2.5 py-1 rounded-xs transition-colors whitespace-nowrap ${
                  salaryChartMode === 'annual'
                    ? 'bg-[#0F2942] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {isKn ? 'ವಾರ್ಷಿಕ' : 'Annual'}
              </button>
              <button
                type="button"
                onClick={() => setSalaryChartMode('monthly')}
                className={`px-2.5 py-1 rounded-xs transition-colors whitespace-nowrap ${
                  salaryChartMode === 'monthly'
                    ? 'bg-[#0F2942] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {isKn ? 'ತಿಂಗಳುವಾರು' : 'Monthly'}
              </button>
              <button
                type="button"
                onClick={() => setSalaryChartMode('hike')}
                className={`px-2.5 py-1 rounded-xs transition-colors whitespace-nowrap ${
                  salaryChartMode === 'hike'
                    ? 'bg-emerald-700 text-white'
                    : 'text-emerald-800 hover:text-emerald-950'
                }`}
              >
                {isKn ? 'ವಾರ್ಷಿಕ ಏರಿಕೆ' : 'Yearly Hike'}
              </button>
            </div>
          </div>

          {/* Always-Visible Overall Yearly Hike Banner (After DA Hike & Increment) */}
          {hasSalaryData && (
            <div className="border border-emerald-200 bg-emerald-50/70 px-3 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="space-y-0.5">
                <p className="font-bold text-emerald-950">
                  {isKn
                    ? 'DA ಏರಿಕೆ + ಇಂಕ್ರಿಮೆಂಟ್ ನಂತರ ಈ ವರ್ಷದ ಒಟ್ಟು ವೇತನ ಏರಿಕೆ:'
                    : 'Overall Yearly Salary Hike (After DA Hike & Increment):'}
                </p>
                <p className="text-[11px] text-slate-700 font-mono-tabular">
                  {isKn ? 'ಇಂಕ್ರಿಮೆಂಟ್ (+HRA):' : 'Inc (+HRA):'}{' '}
                  <strong className="text-sky-900">+{fmtInr(incAndHraGain)}</strong>
                  <span className="mx-1.5 text-slate-400">·</span>
                  {isKn ? 'DA ಏರಿಕೆ (+Arr):' : 'DA (+Arr):'}{' '}
                  <strong className="text-indigo-900">+{fmtInr(daAndArrearsGain)}</strong>
                  <span className="mx-1.5 text-slate-400">·</span>
                  {isKn ? 'ಮಾರ್ಚ್ → ಫೆಬ್ರ:' : 'Mar → Feb:'}{' '}
                  <strong className="text-slate-900">
                    {fmtCompactInr(startMonthlyGross)} → {fmtCompactInr(endMonthlyGross)}
                  </strong>{' '}
                  <span className="text-emerald-800 font-semibold">
                    (+{fmtInr(monthlyHikeAmount)}/{isKn ? 'ತಿಂ' : 'mo'})
                  </span>
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-base sm:text-lg font-bold font-mono-tabular text-emerald-800 leading-tight">
                  +{fmtInr(overallYearlyHike)}
                </p>
                <p className="text-[11px] font-mono-tabular font-semibold text-emerald-700">
                  +{overallHikePct.toFixed(1)}% {isKn ? 'ಈ ವರ್ಷ' : 'this year'}
                </p>
              </div>
            </div>
          )}

          {!hasSalaryData ? (
            <div className="border border-slate-300 bg-slate-50 p-6 text-center space-y-3">
              <TrendingUp className="w-7 h-7 text-slate-400 mx-auto" />
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {isKn
                  ? 'ನಿಮ್ಮ ವೇತನದ ಬಾರ್ ಗ್ರಾಫ್ ನೋಡಲು "ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿ"ಯಲ್ಲಿ ಮೂಲ ವೇತನ ನಮೂದಿಸಿ Apply ಒತ್ತಿ.'
                  : 'Enter your Basic Pay and click Apply in Annual Salary Sheet to see your live vertical Salary Bar Graph.'}
              </p>
              <button
                type="button"
                onClick={() => onSelectModule('annual_salary')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#0F2942] text-white text-xs font-bold hover:bg-[#163656]"
              >
                <span>{isKn ? 'ವೇತನ ಪಟ್ಟಿ ತೆರೆಯಿರಿ' : 'Open Salary Sheet'}</span>
                <ArrowRight className="w-3.5 h-3.5 text-amber-300" />
              </button>
            </div>
          ) : salaryChartMode === 'annual' ? (
            <div className="space-y-3">
              {/* Crisp Rectangular Plot Frame */}
              <div className="border border-slate-300 bg-slate-50/40 p-3 sm:p-4">
                <div className="flex items-stretch h-60 sm:h-64">
                  {renderGridAndYAxis(annualAxisMax)}

                  {/* Plot Area with Dashed Gridlines + Vertical Rectangular Bars */}
                  <div className="relative flex-1 flex flex-col">
                    <div className="relative flex-1 border-l border-b border-slate-400 bg-white px-1.5 sm:px-3 pt-2">
                      {/* Horizontal Reference Gridlines (100%, 75%, 50%, 25%) */}
                      {[0, 25, 50, 75].map((topPct) => (
                        <div
                          key={topPct}
                          aria-hidden="true"
                          className="absolute inset-x-0 border-t border-dashed border-slate-200 pointer-events-none"
                          style={{ top: `${topPct}%` }}
                        />
                      ))}

                      {/* Vertical Bars Strictly Scaled to Data */}
                      <div className="relative z-10 h-full flex items-end justify-around gap-1.5 sm:gap-2">
                        {annualBars.map((bar) => {
                          const heightPct =
                            bar.value <= 0
                              ? 0
                              : Math.min(100, Math.max(3, (bar.value / annualAxisMax) * 100));
                          return (
                            <div
                              key={bar.key}
                              title={`${isKn ? bar.fullLabelKn : bar.fullLabelEn}: ${fmtInr(bar.value)}`}
                              className="flex-1 h-full flex flex-col items-center justify-end group"
                            >
                              <span
                                className={`text-[9px] sm:text-[10px] font-mono-tabular font-bold mb-1 whitespace-nowrap ${bar.textClass}`}
                              >
                                {fmtCompactInr(bar.value)}
                              </span>
                              <div
                                className={`w-full max-w-[38px] ${bar.barClass} transition-all duration-500 group-hover:opacity-85`}
                                style={{ height: `${heightPct}%` }}
                              />
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* X-Axis Labels */}
                    <div className="h-6 pt-1.5 px-1.5 sm:px-3 flex items-start justify-around gap-1.5 sm:gap-2">
                      {annualBars.map((bar) => (
                        <span
                          key={bar.key}
                          className="flex-1 text-center text-[10px] font-semibold text-slate-700 truncate"
                        >
                          {isKn ? bar.shortLabelKn : bar.shortLabelEn}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Clean Unboxed Tabular Summary Strip */}
              <div className="grid grid-cols-3 divide-x divide-slate-200 border border-slate-200 bg-slate-50/70 text-[11px]">
                <div className="px-2.5 py-2">
                  <p className="text-slate-500">NPS (10%)</p>
                  <p className="font-mono-tabular font-bold text-slate-900">
                    {fmtInr(salaryTotals.nps + salaryTotals.npsArr)}
                  </p>
                </div>
                <div className="px-2.5 py-2">
                  <p className="text-slate-500">LIC + KGID + GPF</p>
                  <p className="font-mono-tabular font-bold text-slate-900">
                    {fmtInr(salaryTotals.lic + salaryTotals.kgid + salaryTotals.gpf)}
                  </p>
                </div>
                <div className="px-2.5 py-2">
                  <p className="text-slate-500">{isKn ? 'ಕಡಿತವಾದ IT' : 'TDS Paid (IT)'}</p>
                  <p className="font-mono-tabular font-bold text-rose-700">
                    {fmtInr(salaryTotals.it)}
                  </p>
                </div>
              </div>
            </div>
          ) : salaryChartMode === 'monthly' ? (
            <div className="space-y-3">
              {/* Legend */}
              <div className="flex items-center gap-4 text-xs font-semibold text-slate-700">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 bg-[#0F2942] inline-block" />
                  {isKn ? 'ಗ್ರಾಸ್ ವೇತನ (Gross)' : 'Gross Salary'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 bg-emerald-600 inline-block" />
                  {isKn ? 'ನಿವ್ವಳ ವೇತನ (Net)' : 'Net Pay'}
                </span>
              </div>

              {/* Crisp Rectangular Plot Frame for Mar–Feb Monthly Vertical Columns */}
              <div className="border border-slate-300 bg-slate-50/40 p-3 sm:p-4 overflow-x-auto">
                <div className="flex items-stretch h-56 sm:h-60 min-w-[380px]">
                  {renderGridAndYAxis(monthlyAxisMax)}

                  <div className="relative flex-1 flex flex-col">
                    <div className="relative flex-1 border-l border-b border-slate-400 bg-white px-1.5 pt-2">
                      {[0, 25, 50, 75].map((topPct) => (
                        <div
                          key={topPct}
                          aria-hidden="true"
                          className="absolute inset-x-0 border-t border-dashed border-slate-200 pointer-events-none"
                          style={{ top: `${topPct}%` }}
                        />
                      ))}

                      <div className="relative z-10 h-full flex items-end justify-between gap-1">
                        {monthlyRows.map((row) => {
                          const grossH =
                            row.grossSalary <= 0
                              ? 0
                              : Math.min(100, Math.max(3, (row.grossSalary / monthlyAxisMax) * 100));
                          const netH =
                            row.netPay <= 0
                              ? 0
                              : Math.min(100, Math.max(3, (row.netPay / monthlyAxisMax) * 100));
                          return (
                            <div
                              key={row.key}
                              title={`${row.label}: Gross ${fmtInr(row.grossSalary)} | Net ${fmtInr(row.netPay)}`}
                              className="flex-1 h-full flex items-end justify-center gap-[2px] group"
                            >
                              <div
                                className="w-2 sm:w-2.5 bg-[#0F2942] group-hover:bg-sky-700 transition-all duration-300"
                                style={{ height: `${grossH}%` }}
                              />
                              <div
                                className="w-2 sm:w-2.5 bg-emerald-600 group-hover:bg-emerald-500 transition-all duration-300"
                                style={{ height: `${netH}%` }}
                              />
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="h-6 pt-1.5 px-1.5 flex items-start justify-between gap-1">
                      {monthlyRows.map((row) => (
                        <span
                          key={row.key}
                          className="flex-1 text-center text-[9px] font-mono-tabular font-semibold text-slate-700"
                        >
                          {row.key}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 border border-slate-200 bg-slate-50/70 px-3 py-2">
                <span>
                  {isKn ? 'ಸರಾಸರಿ ಮಾಸಿಕ ಗ್ರಾಸ್:' : 'Avg Monthly Gross:'}{' '}
                  <strong className="font-mono-tabular text-slate-900">
                    {fmtInr(monthlyRows.reduce((s, r) => s + r.grossSalary, 0) / 12)}
                  </strong>
                </span>
                <span>
                  {isKn ? 'ಸರಾಸರಿ ಮಾಸಿಕ ನೆಟ್:' : 'Avg Monthly Net:'}{' '}
                  <strong className="font-mono-tabular text-emerald-800">
                    {fmtInr(monthlyRows.reduce((s, r) => s + r.netPay, 0) / 12)}
                  </strong>
                </span>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Crisp Rectangular Plot Frame for Yearly Hike (After DA Hike & Increment) */}
              <div className="border border-slate-300 bg-slate-50/40 p-3 sm:p-4">
                <div className="flex items-stretch h-60 sm:h-64">
                  {renderGridAndYAxis(hikeAxisMax)}

                  <div className="relative flex-1 flex flex-col">
                    <div className="relative flex-1 border-l border-b border-slate-400 bg-white px-2 sm:px-3 pt-2">
                      {[0, 25, 50, 75].map((topPct) => (
                        <div
                          key={topPct}
                          aria-hidden="true"
                          className="absolute inset-x-0 border-t border-dashed border-slate-200 pointer-events-none"
                          style={{ top: `${topPct}%` }}
                        />
                      ))}

                      <div className="relative z-10 h-full flex items-end justify-around gap-2">
                        {yearlyHikeBars.map((bar) => {
                          const heightPct =
                            bar.value <= 0
                              ? 0
                              : Math.min(100, Math.max(4, (bar.value / hikeAxisMax) * 100));
                          return (
                            <div
                              key={bar.key}
                              title={`${isKn ? bar.fullLabelKn : bar.fullLabelEn}: ${fmtInr(bar.value)}`}
                              className="flex-1 h-full flex flex-col items-center justify-end group"
                            >
                              <span
                                className={`text-[9px] sm:text-[10px] font-mono-tabular font-bold mb-1 whitespace-nowrap ${bar.textClass}`}
                              >
                                {fmtCompactInr(bar.value)}
                              </span>
                              {bar.value > 0 ? (
                                <div
                                  className={`w-full max-w-[42px] ${bar.barClass} transition-all duration-500 group-hover:opacity-85`}
                                  style={{ height: `${heightPct}%` }}
                                />
                              ) : (
                                <div className="w-full max-w-[42px] h-[3px] bg-slate-300" />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="h-6 pt-1.5 px-2 sm:px-3 flex items-start justify-around gap-2">
                      {yearlyHikeBars.map((bar) => (
                        <span
                          key={bar.key}
                          className="flex-1 text-center text-[10px] font-semibold text-slate-700 truncate"
                        >
                          {isKn ? bar.shortLabelKn : bar.shortLabelEn}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 divide-x divide-slate-200 border border-slate-200 bg-slate-50/70 text-[11px]">
                <div className="px-2.5 py-2">
                  <p className="text-slate-500">{isKn ? 'ಏರಿಕೆ ಮುನ್ನ (12m)' : 'Without Hike (12m)'}</p>
                  <p className="font-mono-tabular font-bold text-slate-900">
                    {fmtInr(annualWithoutHike)}
                  </p>
                </div>
                <div className="px-2.5 py-2">
                  <p className="text-slate-500">{isKn ? 'DA+ಇಂಕ್ರಿಮೆಂಟ್ ನಂತರ' : 'After DA & Inc.'}</p>
                  <p className="font-mono-tabular font-bold text-[#0F2942]">
                    {fmtInr(annualWithHikes)}
                  </p>
                </div>
                <div className="px-2.5 py-2">
                  <p className="text-slate-500">{isKn ? 'ಒಟ್ಟು ವಾರ್ಷಿಕ ಏರಿಕೆ' : 'Overall Yearly Hike'}</p>
                  <p className="font-mono-tabular font-bold text-emerald-700">
                    +{fmtInr(overallYearlyHike)} ({overallHikePct.toFixed(1)}%)
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-2">
          <span className="text-[11px] text-slate-500">
            {isKn ? '16-ಸಾಲುಗಳ ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿಯಿಂದ ಲೈವ್ ಡೇಟಾ' : 'Live from your 16-row Annual Salary Sheet'}
          </span>
          <button
            type="button"
            onClick={() => onSelectModule('annual_salary')}
            className="text-xs font-bold text-[#0F2942] hover:underline inline-flex items-center gap-1 whitespace-nowrap"
          >
            <span>{isKn ? 'ವಿವರ ತಿದ್ದುಪಡಿ' : 'Edit Salary'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* ==================== RECTANGULAR BOX 2: TAX & OLD vs NEW SLAB VERTICAL BAR GRAPH ==================== */}
      <div className="bg-white border border-slate-300 rounded-md p-4 sm:p-5 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded bg-amber-50 border border-amber-200 text-[#C2410C] flex items-center justify-center shrink-0">
                <Scale className="w-4 h-4" />
              </span>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  {isKn
                    ? '2. ತೆರಿಗೆ ವಿವರ & ಹಳೆಯ vs ಹೊಸ ಸ್ಲ್ಯಾಬ್ ಗ್ರಾಫ್'
                    : '2. Tax Details & Old vs New Slab Graph'}
                </h3>
                <p className="text-xs text-slate-500">
                  FY {financialYear} (AY {assessmentYear}) · {isKn ? 'ಆಯ್ಕೆ:' : 'Selected:'}{' '}
                  <strong className="text-[#0F2942]">
                    {selectedRegime === 'new'
                      ? isKn
                        ? 'ಹೊಸ ಪದ್ಧತಿ (New)'
                        : 'New Regime'
                      : isKn
                        ? 'ಹಳೆಯ ಪದ್ಧತಿ (Old)'
                        : 'Old Regime'}
                  </strong>
                </p>
              </div>
            </div>

            <div className="inline-flex p-0.5 rounded bg-slate-100 border border-slate-200 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setTaxChartMode('tax')}
                className={`px-3 py-1 rounded-xs transition-colors whitespace-nowrap ${
                  taxChartMode === 'tax'
                    ? 'bg-[#0F2942] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {isKn ? 'ತೆರಿಗೆ & TDS' : 'Tax & TDS'}
              </button>
              <button
                type="button"
                onClick={() => setTaxChartMode('income')}
                className={`px-3 py-1 rounded-xs transition-colors whitespace-nowrap ${
                  taxChartMode === 'income'
                    ? 'bg-[#0F2942] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {isKn ? 'ಆದಾಯ & ವಿನಾಯಿತಿ' : 'Income & Exemp.'}
              </button>
            </div>
          </div>

          {!hasSalaryData ? (
            <div className="border border-slate-300 bg-slate-50 p-6 text-center space-y-3">
              <Scale className="w-7 h-7 text-slate-400 mx-auto" />
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {isKn
                  ? 'ಹಳೆಯ ಮತ್ತು ಹೊಸ ತೆರಿಗೆ ಸ್ಲ್ಯಾಬ್ ಹೋಲಿಕೆ ಗ್ರಾಫ್ ನೋಡಲು ಮೊದಲು ವೇತನ ಪಟ್ಟಿಯಲ್ಲಿ ವೇತನ ವಿವರ ಭರ್ತಿ ಮಾಡಿ.'
                  : 'Fill your Annual Salary Sheet first to view your vertical Old vs New Regime Tax Comparison Graph.'}
              </p>
              <button
                type="button"
                onClick={() => onSelectModule('income_tax')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#0F2942] text-white text-xs font-bold hover:bg-[#163656]"
              >
                <span>{isKn ? 'ಆದಾಯ ತೆರಿಗೆ ಪುಟ ತೆರೆಯಿರಿ' : 'Open Income Tax Sheet'}</span>
                <ArrowRight className="w-3.5 h-3.5 text-amber-300" />
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Recommendation Callout Line */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-3 font-semibold text-slate-700">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 bg-[#C2410C] inline-block" />
                    {isKn ? 'ಹಳೆಯ (Old)' : 'Old Regime'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 bg-emerald-600 inline-block" />
                    {isKn ? 'ಹೊಸ (New)' : 'New Regime'}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 font-bold text-emerald-800">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  {savingsAmount === 0
                    ? isKn
                      ? 'ಎರಡೂ ಪದ್ಧತಿಯಲ್ಲಿ ಸಮಾನ ತೆರಿಗೆ'
                      : 'Equal tax in both regimes'
                    : recommendedIsNew
                      ? isKn
                        ? `ಹೊಸ ಪದ್ಧತಿಯಲ್ಲಿ ${fmtInr(savingsAmount)} ಉಳಿತಾಯ`
                        : `New Regime saves ${fmtInr(savingsAmount)}`
                      : isKn
                        ? `ಹಳೆಯ ಪದ್ಧತಿಯಲ್ಲಿ ${fmtInr(savingsAmount)} ಉಳಿತಾಯ`
                        : `Old Regime saves ${fmtInr(savingsAmount)}`}
                </span>
              </div>

              {/* Crisp Rectangular Plot Frame */}
              <div className="border border-slate-300 bg-slate-50/40 p-3 sm:p-4">
                {taxChartMode === 'tax' ? (
                  <div className="flex items-stretch h-56 sm:h-60">
                    {renderGridAndYAxis(taxAxisMax)}

                    <div className="relative flex-1 flex flex-col">
                      <div className="relative flex-1 border-l border-b border-slate-400 bg-white px-2 sm:px-3 pt-2">
                        {[0, 25, 50, 75].map((topPct) => (
                          <div
                            key={topPct}
                            aria-hidden="true"
                            className="absolute inset-x-0 border-t border-dashed border-slate-200 pointer-events-none"
                            style={{ top: `${topPct}%` }}
                          />
                        ))}

                        <div className="relative z-10 h-full flex items-end justify-around gap-2">
                          {taxVerticalBars.map((bar) => {
                            const heightPct =
                              bar.value <= 0
                                ? 0
                                : Math.min(100, Math.max(4, (bar.value / taxAxisMax) * 100));
                            return (
                              <div
                                key={bar.key}
                                title={`${isKn ? bar.fullLabelKn : bar.fullLabelEn}: ${fmtInr(bar.value)}`}
                                className="flex-1 h-full flex flex-col items-center justify-end group"
                              >
                                <span
                                  className={`text-[9px] sm:text-[10px] font-mono-tabular font-bold mb-1 whitespace-nowrap ${bar.textClass}`}
                                >
                                  {fmtCompactInr(bar.value)}
                                </span>
                                {bar.value > 0 ? (
                                  <div
                                    className={`w-full max-w-[42px] ${bar.barClass} transition-all duration-500 group-hover:opacity-85`}
                                    style={{ height: `${heightPct}%` }}
                                  />
                                ) : (
                                  <div className="w-full max-w-[42px] h-[3px] bg-slate-300" />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="h-6 pt-1.5 px-2 sm:px-3 flex items-start justify-around gap-2">
                        {taxVerticalBars.map((bar) => (
                          <span
                            key={bar.key}
                            className="flex-1 text-center text-[10px] font-semibold text-slate-700 truncate"
                          >
                            {isKn ? bar.shortLabelKn : bar.shortLabelEn}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-stretch h-56 sm:h-60">
                    {renderGridAndYAxis(incomeAxisMax)}

                    <div className="relative flex-1 flex flex-col">
                      <div className="relative flex-1 border-l border-b border-slate-400 bg-white px-3 pt-2">
                        {[0, 25, 50, 75].map((topPct) => (
                          <div
                            key={topPct}
                            aria-hidden="true"
                            className="absolute inset-x-0 border-t border-dashed border-slate-200 pointer-events-none"
                            style={{ top: `${topPct}%` }}
                          />
                        ))}

                        <div className="relative z-10 h-full flex items-end justify-around gap-4">
                          {incomeComparisonGroups.map((group) => {
                            const oldH =
                              group.oldVal <= 0
                                ? 0
                                : Math.min(100, Math.max(4, (group.oldVal / incomeAxisMax) * 100));
                            const newH =
                              group.newVal <= 0
                                ? 0
                                : Math.min(100, Math.max(4, (group.newVal / incomeAxisMax) * 100));
                            return (
                              <div
                                key={group.key}
                                className="flex-1 h-full flex items-end justify-center gap-2"
                              >
                                <div
                                  title={`${isKn ? 'ಹಳೆಯ ಪದ್ಧತಿ' : 'Old Regime'} — ${isKn ? group.labelKn : group.labelEn}: ${fmtInr(group.oldVal)}`}
                                  className="flex-1 max-w-[42px] h-full flex flex-col items-center justify-end"
                                >
                                  <span className="text-[9px] font-mono-tabular font-bold text-[#C2410C] mb-1 whitespace-nowrap">
                                    {fmtCompactInr(group.oldVal)}
                                  </span>
                                  <div
                                    className="w-full bg-[#C2410C] transition-all duration-500"
                                    style={{ height: `${oldH}%` }}
                                  />
                                </div>

                                <div
                                  title={`${isKn ? 'ಹೊಸ ಪದ್ಧತಿ' : 'New Regime'} — ${isKn ? group.labelKn : group.labelEn}: ${fmtInr(group.newVal)}`}
                                  className="flex-1 max-w-[42px] h-full flex flex-col items-center justify-end"
                                >
                                  <span className="text-[9px] font-mono-tabular font-bold text-emerald-800 mb-1 whitespace-nowrap">
                                    {fmtCompactInr(group.newVal)}
                                  </span>
                                  <div
                                    className="w-full bg-emerald-600 transition-all duration-500"
                                    style={{ height: `${newH}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="h-6 pt-1.5 px-3 flex items-start justify-around gap-4">
                        {incomeComparisonGroups.map((group) => (
                          <span
                            key={group.key}
                            className="flex-1 text-center text-[10px] font-semibold text-slate-700 truncate"
                          >
                            {isKn ? group.labelKn : group.labelEn}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Compact Active FY Old vs New Slab Summary Table */}
              <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 border border-slate-200 bg-slate-50/70 text-[10px]">
                <div className="px-2.5 py-2 space-y-0.5">
                  <p className="font-bold text-[#9A3412]">
                    {isKn ? 'ಹಳೆಯ ಸ್ಲ್ಯಾಬ್ (Old Regime)' : 'Old Regime Slabs'}
                  </p>
                  <p className="text-slate-700 font-mono-tabular">
                    0–2.5L: 0% · 2.5–5L: 5% · 5–10L: 20% · 10L+: 30%
                  </p>
                  <p className="text-slate-600">
                    Std Ded: ₹50k · 80C: ₹1.5L · {isKn ? 'ತೆರಿಗೆ:' : 'Tax:'}{' '}
                    <strong className="font-mono-tabular text-[#C2410C]">
                      {fmtInr(oldReg.taxWithCess)}
                    </strong>
                  </p>
                </div>
                <div className="px-2.5 py-2 space-y-0.5">
                  <p className="font-bold text-emerald-900">
                    {isKn ? 'ಹೊಸ ಸ್ಲ್ಯಾಬ್ (New u/s 115BAC)' : 'New Regime Slabs'}
                  </p>
                  <p className="text-slate-700 font-mono-tabular">
                    {financialYear === '2024-25'
                      ? '0–3L: 0% · 3–7L: 5% · 7–10L: 10% · 10–12L: 15%'
                      : '0–4L: 0% · 4–8L: 5% · 8–12L: 10% · 12–16L: 15%'}
                  </p>
                  <p className="text-emerald-800">
                    {financialYear === '2024-25'
                      ? 'Std Ded: ₹75k · 87A ≤ ₹7L'
                      : 'Std Ded: ₹75k · 87A ₹0 ≤ ₹12L'}{' '}
                    · {isKn ? 'ತೆರಿಗೆ:' : 'Tax:'}{' '}
                    <strong className="font-mono-tabular text-emerald-900">
                      {fmtInr(newReg.taxWithCess)}
                    </strong>
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-2">
          <span className="text-[11px] text-slate-500">
            {isKn
              ? `87A ರಿಯಾಯಿತಿ: ಹಳೆಯ ${fmtInr(oldReg.rebate87A)} · ಹೊಸ ${fmtInr(newReg.rebate87A)}`
              : `Sec 87A Rebate: Old ${fmtInr(oldReg.rebate87A)} · New ${fmtInr(newReg.rebate87A)}`}
          </span>
          <button
            type="button"
            onClick={() => onSelectModule('income_tax')}
            className="text-xs font-bold text-[#0F2942] hover:underline inline-flex items-center gap-1 whitespace-nowrap"
          >
            <span>{isKn ? 'ಸಂಪೂರ್ಣ ತೆರಿಗೆ ಪಟ್ಟಿ' : 'Full Tax Sheet'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
};
