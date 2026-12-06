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
  if (n >= 100000) return `₹${(n / 100000).toFixed(2)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}k`;
  return `₹${n}`;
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
  const [salaryChartMode, setSalaryChartMode] = useState<'annual' | 'monthly'>('annual');

  const hasSalaryData = salaryTotals.grossSalary > 0;
  const oldReg = taxComparison.oldRegime;
  const newReg = taxComparison.newRegime;

  // Chart 1A: Annual Salary Composition Bars
  const otherEarnings =
    salaryTotals.otha + salaryTotals.ma + salaryTotals.fpa + salaryTotals.splPay;
  const annualBars = [
    {
      key: 'gross',
      labelKn: 'ಒಟ್ಟು ಗ್ರಾಸ್ ವೇತನ',
      labelEn: 'Gross Salary',
      value: salaryTotals.grossSalary,
      barClass: 'bg-[#0F2942]',
      textClass: 'text-[#0F2942]',
    },
    {
      key: 'basic',
      labelKn: 'ಮೂಲ ವೇತನ (Basic)',
      labelEn: 'Basic Pay',
      value: salaryTotals.basicPay,
      barClass: 'bg-sky-600',
      textClass: 'text-sky-900',
    },
    {
      key: 'da',
      labelKn: 'ತುಟ್ಟಿಭತ್ಯೆ (DA + Arrears)',
      labelEn: 'DA (+ Arrears)',
      value: salaryTotals.da,
      barClass: 'bg-indigo-600',
      textClass: 'text-indigo-900',
    },
    {
      key: 'hra',
      labelKn: 'ಮನೆ ಬಾಡಿಗೆ ಭತ್ಯೆ (HRA)',
      labelEn: 'HRA',
      value: salaryTotals.hra,
      barClass: 'bg-teal-600',
      textClass: 'text-teal-900',
    },
    ...(otherEarnings > 0
      ? [
          {
            key: 'other',
            labelKn: 'ಇತರೆ ಭತ್ಯೆಗಳು (OthA/MA)',
            labelEn: 'Other Allowances',
            value: otherEarnings,
            barClass: 'bg-cyan-600',
            textClass: 'text-cyan-900',
          },
        ]
      : []),
    {
      key: 'ded',
      labelKn: 'ಒಟ್ಟು ಕಡಿತಗಳು (Deductions)',
      labelEn: 'Total Deductions',
      value: salaryTotals.totalDed,
      barClass: 'bg-rose-600',
      textClass: 'text-rose-800',
    },
    {
      key: 'net',
      labelKn: 'ನಿವ್ವಳ ವೇತನ (Net Pay)',
      labelEn: 'Annual Net Pay',
      value: salaryTotals.netPay,
      barClass: 'bg-emerald-600',
      textClass: 'text-emerald-900',
    },
  ];
  const maxAnnualVal = Math.max(1, ...annualBars.map((b) => b.value));

  // Chart 1B: Monthly (Mar–Feb) Gross vs Net Vertical Bar Chart
  const monthlyRows = rows.filter((r) => r.isMonthlyRow);
  const maxMonthlyVal = Math.max(1, ...monthlyRows.map((r) => Math.max(r.grossSalary, r.netPay)));

  // Chart 2: Old vs New Tax Comparison Grouped Bar Chart
  const taxMetricPairs = [
    {
      key: 'taxable',
      labelKn: 'ತೆರಿಗೆಗೆ ಒಳಪಡುವ ಆದಾಯ',
      labelEn: 'Taxable Income',
      oldVal: oldReg.taxableTotalIncome,
      newVal: newReg.taxableTotalIncome,
    },
    {
      key: 'deductions',
      labelKn: 'ಒಟ್ಟು ವಿನಾಯಿತಿ / ಕಡಿತ',
      labelEn: 'Total Exemptions & Ded.',
      oldVal: Math.max(0, oldReg.salaryAsPerForm16 - oldReg.taxableTotalIncome),
      newVal: Math.max(0, newReg.salaryAsPerForm16 - newReg.taxableTotalIncome),
    },
    {
      key: 'tax',
      labelKn: 'ಒಟ್ಟು ಆದಾಯ ತೆರಿಗೆ (+4% ಸೆಸ್)',
      labelEn: 'Total Tax (+4% Cess)',
      oldVal: oldReg.taxWithCess,
      newVal: newReg.taxWithCess,
      emphasize: true,
    },
    {
      key: 'balance',
      labelKn: 'ಬಾಕಿ ಪಾವತಿಸಬೇಕಾದ ತೆರಿಗೆ',
      labelEn: 'Balance Tax Payable',
      oldVal: Math.max(0, oldReg.balanceTaxPayable),
      newVal: Math.max(0, newReg.balanceTaxPayable),
    },
  ];

  // Tax-only direct comparison scale (so tax bars are clearly readable, not dwarfed by ₹8L income)
  const maxIncomeMetric = Math.max(
    1,
    taxMetricPairs[0].oldVal,
    taxMetricPairs[0].newVal,
    taxMetricPairs[1].oldVal,
    taxMetricPairs[1].newVal,
  );
  const maxTaxMetric = Math.max(
    1,
    oldReg.taxWithCess,
    newReg.taxWithCess,
    Math.max(0, oldReg.balanceTaxPayable),
    Math.max(0, newReg.balanceTaxPayable),
    oldReg.advanceTaxPaid,
  );

  const recommendedIsNew = taxComparison.recommendedRegime === 'new';
  const savingsAmount = Math.abs(oldReg.taxWithCess - newReg.taxWithCess);

  return (
    <section
      aria-label={isKn ? 'ವೇತನ ಮತ್ತು ಆದಾಯ ತೆರಿಗೆ ಗ್ರಾಫ್‌ಗಳು' : 'Salary and Income Tax Graphs'}
      className="grid grid-cols-1 xl:grid-cols-2 gap-5"
    >
      {/* ==================== BAR GRAPH 1: SALARY DETAILS ==================== */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-sky-50 text-[#0F2942] flex items-center justify-center shrink-0">
                  <BarChart3 className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900">
                    {isKn ? '1. ವಾರ್ಷಿಕ ವೇತನ ವಿವರಗಳ ಬಾರ್ ಗ್ರಾಫ್' : '1. Salary Details Bar Graph'}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    FY {financialYear} · {isKn ? 'ಗ್ರಾಸ್, ಮೂಲ ವೇತನ, DA, HRA, ಕಡಿತ & ನೆಟ್ ಪೇ' : 'Gross, Basic, DA, HRA, Deductions & Net Pay'}
                  </p>
                </div>
              </div>
            </div>

            <div className="inline-flex p-0.5 rounded-lg bg-slate-100 border border-slate-200 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setSalaryChartMode('annual')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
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
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  salaryChartMode === 'monthly'
                    ? 'bg-[#0F2942] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {isKn ? 'ತಿಂಗಳುವಾರು (Mar–Feb)' : 'Monthly'}
              </button>
            </div>
          </div>

          {!hasSalaryData ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center space-y-3">
              <TrendingUp className="w-7 h-7 text-slate-400 mx-auto" />
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {isKn
                  ? 'ನಿಮ್ಮ ವೇತನದ ಬಾರ್ ಗ್ರಾಫ್ ನೋಡಲು "ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿ"ಯಲ್ಲಿ ಮೂಲ ವೇತನ ನಮೂದಿಸಿ Apply ಒತ್ತಿ.'
                  : 'Enter your Basic Pay and click Apply in Annual Salary Sheet to see your live Salary Bar Graph.'}
              </p>
              <button
                type="button"
                onClick={() => onSelectModule('annual_salary')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F2942] text-white text-xs font-bold hover:bg-[#163656]"
              >
                <span>{isKn ? 'ವೇತನ ಪಟ್ಟಿ ತೆರೆಯಿರಿ' : 'Open Salary Sheet'}</span>
                <ArrowRight className="w-3.5 h-3.5 text-amber-300" />
              </button>
            </div>
          ) : salaryChartMode === 'annual' ? (
            <div className="space-y-3">
              {annualBars.map((bar) => {
                const widthPct = Math.max(bar.value > 0 ? 4 : 0, (bar.value / maxAnnualVal) * 100);
                return (
                  <div key={bar.key} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-700">
                        {isKn ? bar.labelKn : bar.labelEn}
                      </span>
                      <span className={`font-mono-tabular font-bold ${bar.textClass}`}>
                        {fmtInr(bar.value)}
                      </span>
                    </div>
                    <div className="h-5 w-full rounded-lg bg-slate-100 overflow-hidden p-0.5">
                      <div
                        className={`h-full rounded-md ${bar.barClass} transition-all duration-500`}
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}

              {/* Quick Deduction Breakdown Chips */}
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-[11px]">
                <div className="rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-2">
                  <p className="text-slate-500">NPS (10%)</p>
                  <p className="font-mono-tabular font-bold text-slate-900">
                    {fmtInr(salaryTotals.nps + salaryTotals.npsArr)}
                  </p>
                </div>
                <div className="rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-2">
                  <p className="text-slate-500">LIC + KGID + GPF</p>
                  <p className="font-mono-tabular font-bold text-slate-900">
                    {fmtInr(salaryTotals.lic + salaryTotals.kgid + salaryTotals.gpf)}
                  </p>
                </div>
                <div className="rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-2">
                  <p className="text-slate-500">{isKn ? 'ಕಡಿತವಾದ IT' : 'TDS Paid (IT)'}</p>
                  <p className="font-mono-tabular font-bold text-rose-700">
                    {fmtInr(salaryTotals.it)}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-4 text-[11px] font-semibold">
                <span className="inline-flex items-center gap-1.5 text-slate-700">
                  <span className="w-3 h-3 rounded-xs bg-[#0F2942]" />
                  {isKn ? 'ಗ್ರಾಸ್ ವೇತನ (Gross)' : 'Gross Salary'}
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-700">
                  <span className="w-3 h-3 rounded-xs bg-emerald-600" />
                  {isKn ? 'ನಿವ್ವಳ ವೇತನ (Net)' : 'Net Pay'}
                </span>
              </div>

              <div className="h-52 pt-4 pb-1 px-1 flex items-end justify-between gap-1 sm:gap-1.5 border-b border-slate-200 overflow-x-auto">
                {monthlyRows.map((row) => {
                  const grossH = Math.max(4, (row.grossSalary / maxMonthlyVal) * 100);
                  const netH = Math.max(4, (row.netPay / maxMonthlyVal) * 100);
                  return (
                    <div
                      key={row.key}
                      title={`${row.label}: Gross ${fmtInr(row.grossSalary)} | Net ${fmtInr(row.netPay)}`}
                      className="flex-1 min-w-[24px] h-full flex flex-col items-center justify-end gap-1 group"
                    >
                      <div className="w-full flex-1 flex items-end justify-center gap-[2px]">
                        <div
                          className="w-2.5 sm:w-3 rounded-t bg-[#0F2942] group-hover:bg-sky-700 transition-all"
                          style={{ height: `${grossH}%` }}
                        />
                        <div
                          className="w-2.5 sm:w-3 rounded-t bg-emerald-600 group-hover:bg-emerald-500 transition-all"
                          style={{ height: `${netH}%` }}
                        />
                      </div>
                      <span className="text-[9px] font-mono-tabular font-semibold text-slate-600">
                        {row.key}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between text-xs text-slate-600">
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
          )}
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
          <span className="text-[11px] text-slate-500">
            {isKn ? '16-ಸಾಲುಗಳ ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿಯಿಂದ ಲೈವ್ ಡೇಟಾ' : 'Live from your 16-row Annual Salary Sheet'}
          </span>
          <button
            type="button"
            onClick={() => onSelectModule('annual_salary')}
            className="text-xs font-bold text-[#0F2942] hover:underline inline-flex items-center gap-1"
          >
            <span>{isKn ? 'ವಿವರ ತಿದ್ದುಪಡಿ' : 'Edit Salary'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* ==================== BAR GRAPH 2: TAX DETAILS & OLD vs NEW COMPARISON ==================== */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-amber-50 text-[#C2410C] flex items-center justify-center shrink-0">
                <Scale className="w-4 h-4" />
              </span>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  {isKn
                    ? '2. ಆದಾಯ ತೆರಿಗೆ ವಿವರ & ಹಳೆಯ vs ಹೊಸ ಸ್ಲ್ಯಾಬ್ ಹೋಲಿಕೆ'
                    : '2. Tax Details & Old vs New Slab Comparison'}
                </h3>
                <p className="text-[11px] text-slate-500">
                  FY {financialYear} (AY {assessmentYear}) · {isKn ? 'ಆಯ್ಕೆಯಾದ ಪದ್ಧತಿ:' : 'Selected:'}{' '}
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

            <div className="flex items-center gap-3 text-[11px] font-semibold">
              <span className="inline-flex items-center gap-1.5 text-slate-700">
                <span className="w-3 h-3 rounded-xs bg-[#C2410C]" />
                {isKn ? 'ಹಳೆಯ (Old)' : 'Old Regime'}
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-700">
                <span className="w-3 h-3 rounded-xs bg-emerald-600" />
                {isKn ? 'ಹೊಸ (New)' : 'New Regime'}
              </span>
            </div>
          </div>

          {!hasSalaryData ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center space-y-3">
              <Scale className="w-7 h-7 text-slate-400 mx-auto" />
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {isKn
                  ? 'ಹಳೆಯ ಮತ್ತು ಹೊಸ ತೆರಿಗೆ ಸ್ಲ್ಯಾಬ್ ಹೋಲಿಕೆ ಗ್ರಾಫ್ ನೋಡಲು ಮೊದಲು ವೇತನ ಪಟ್ಟಿಯಲ್ಲಿ ವೇತನ ವಿವರ ಭರ್ತಿ ಮಾಡಿ.'
                  : 'Fill your Annual Salary Sheet first to view your Old vs New Regime Tax Comparison Bar Graph.'}
              </p>
              <button
                type="button"
                onClick={() => onSelectModule('income_tax')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F2942] text-white text-xs font-bold hover:bg-[#163656]"
              >
                <span>{isKn ? 'ಆದಾಯ ತೆರಿಗೆ ಪುಟ ತೆರೆಯಿರಿ' : 'Open Income Tax Sheet'}</span>
                <ArrowRight className="w-3.5 h-3.5 text-amber-300" />
              </button>
            </div>
          ) : (
            <>
              {/* Direct Side-by-Side Tax Payable Bar Graph */}
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-900">
                    {isKn ? 'ಒಟ್ಟು ತೆರಿಗೆ ಹೋಲಿಕೆ (+4% ಸೆಸ್)' : 'Total Tax Comparison (+4% Cess)'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-md">
                    <CheckCircle2 className="w-3.5 h-3.5" />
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

                {/* Big Vertical Visual Comparison Bars */}
                <div className="grid grid-cols-3 gap-3 items-end h-32 pt-3 px-2 border-b border-slate-200">
                  {[
                    {
                      label: isKn ? 'ಹಳೆಯ ಪದ್ಧತಿ (Old)' : 'Old Regime Tax',
                      val: oldReg.taxWithCess,
                      color: 'bg-[#C2410C]',
                      textColor: 'text-[#C2410C]',
                    },
                    {
                      label: isKn ? 'ಹೊಸ ಪದ್ಧತಿ (New)' : 'New Regime Tax',
                      val: newReg.taxWithCess,
                      color: 'bg-emerald-600',
                      textColor: 'text-emerald-800',
                    },
                    {
                      label: isKn ? 'ಕಡಿತವಾದ TDS (IT)' : 'TDS Already Paid',
                      val: oldReg.advanceTaxPaid,
                      color: 'bg-[#0F2942]',
                      textColor: 'text-[#0F2942]',
                    },
                  ].map((col) => {
                    const barHeightPct =
                      col.val === 0 ? 6 : Math.max(12, (col.val / maxTaxMetric) * 100);
                    return (
                      <div key={col.label} className="h-full flex flex-col items-center justify-end gap-1">
                        <span className={`text-[11px] font-mono-tabular font-bold ${col.textColor}`}>
                          {fmtCompactInr(col.val)}
                        </span>
                        <div className="w-full flex-1 flex items-end justify-center">
                          <div
                            className={`w-12 sm:w-14 rounded-t-lg ${col.color} transition-all duration-500`}
                            style={{ height: `${barHeightPct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="grid grid-cols-3 gap-3 text-center text-[10px] font-semibold text-slate-700">
                  <span>{isKn ? 'ಹಳೆಯ ಪದ್ಧತಿ' : 'Old Regime'}</span>
                  <span>{isKn ? 'ಹೊಸ ಪದ್ಧತಿ' : 'New Regime'}</span>
                  <span>{isKn ? 'ಪಾವತಿಸಿದ TDS' : 'TDS Paid'}</span>
                </div>
              </div>

              {/* Grouped Horizontal Comparison Bars (Taxable Income, Exemptions, Tax, Balance) */}
              <div className="space-y-2.5">
                {taxMetricPairs.map((pair, idx) => {
                  const scale = idx < 2 ? maxIncomeMetric : maxTaxMetric;
                  const oldPct = pair.oldVal > 0 ? Math.max(4, (pair.oldVal / scale) * 100) : 0;
                  const newPct = pair.newVal > 0 ? Math.max(4, (pair.newVal / scale) * 100) : 0;
                  return (
                    <div key={pair.key} className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-slate-700">
                          {isKn ? pair.labelKn : pair.labelEn}
                        </span>
                        <span className="font-mono-tabular text-[11px]">
                          <strong className="text-[#C2410C]">{fmtInr(pair.oldVal)}</strong>
                          <span className="text-slate-400 mx-1">vs</span>
                          <strong className="text-emerald-700">{fmtInr(pair.newVal)}</strong>
                        </span>
                      </div>
                      <div className="space-y-1">
                        <div className="h-2.5 w-full rounded bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded bg-[#C2410C] transition-all duration-500"
                            style={{ width: `${oldPct}%` }}
                          />
                        </div>
                        <div className="h-2.5 w-full rounded bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded bg-emerald-600 transition-all duration-500"
                            style={{ width: `${newPct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Compact Active FY Old vs New Slab Summary */}
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-[10px]">
                <div className="rounded-lg bg-orange-50/70 border border-orange-200 px-2.5 py-2 space-y-0.5">
                  <p className="font-bold text-[#9A3412]">
                    {isKn ? 'ಹಳೆಯ ಸ್ಲ್ಯಾಬ್ (Old)' : 'Old Regime Slabs'}
                  </p>
                  <p className="text-slate-700">
                    0–2.5L: 0% · 2.5–5L: 5% · 5–10L: 20% · 10L+: 30%
                  </p>
                  <p className="text-slate-600">Std Ded: ₹50k · 80C: ₹1.5L</p>
                </div>
                <div className="rounded-lg bg-emerald-50/70 border border-emerald-200 px-2.5 py-2 space-y-0.5">
                  <p className="font-bold text-emerald-900">
                    {isKn ? 'ಹೊಸ ಸ್ಲ್ಯಾಬ್ (New u/s 115BAC)' : 'New Regime Slabs'}
                  </p>
                  <p className="text-slate-700">
                    {financialYear === '2024-25'
                      ? '0–3L: 0% · 3–7L: 5% · 7–10L: 10% · 10–12L: 15%'
                      : '0–4L: 0% · 4–8L: 5% · 8–12L: 10% · 12–16L: 15%'}
                  </p>
                  <p className="text-emerald-800 font-semibold">
                    {financialYear === '2024-25'
                      ? 'Std Ded: ₹75k · 87A up to ₹7L'
                      : 'Std Ded: ₹75k · 87A ₹0 tax up to ₹12L'}
                  </p>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
          <span className="text-[11px] text-slate-500">
            {isKn
              ? `87A ರಿಯಾಯಿತಿ: ಹಳೆಯ ${fmtInr(oldReg.rebate87A)} · ಹೊಸ ${fmtInr(newReg.rebate87A)}`
              : `Sec 87A Rebate: Old ${fmtInr(oldReg.rebate87A)} · New ${fmtInr(newReg.rebate87A)}`}
          </span>
          <button
            type="button"
            onClick={() => onSelectModule('income_tax')}
            className="text-xs font-bold text-[#0F2942] hover:underline inline-flex items-center gap-1"
          >
            <span>{isKn ? 'ಸಂಪೂರ್ಣ ತೆರಿಗೆ ಪಟ್ಟಿ' : 'Full Tax Sheet'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
};
