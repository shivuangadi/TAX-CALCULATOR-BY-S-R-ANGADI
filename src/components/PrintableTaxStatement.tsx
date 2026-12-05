import React from 'react';
import type { FaRecoverySummary, SalaryRow, SalaryTotals } from '../calculations/salaryEngine';
import type {
  IncomeTaxComputationResult,
  TaxRegimeComparison,
} from '../calculations/taxEngine';
import type { StatementHeaderDetails } from '../context/TaxWorkspaceContext';
import { formatRupeesWithWords } from '../utils/numberToWords';
import { getVisibleSalaryColumns } from '../utils/salaryColumns';

interface PrintableTaxStatementProps {
  header: StatementHeaderDetails;
  rows: SalaryRow[];
  totals: SalaryTotals;
  taxResult: IncomeTaxComputationResult;
  comparison?: TaxRegimeComparison;
  hideZeroColumns?: boolean;
  faAmountTaken?: number;
  faSummary?: FaRecoverySummary;
  page1Ref?: React.RefObject<HTMLDivElement | null>;
  page2Ref?: React.RefObject<HTMLDivElement | null>;
  pdfCaptureMode?: boolean;
}

function formatNum(value: number): string {
  return Math.round(value).toLocaleString('en-IN');
}

function formatDateDisplay(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

/**
 * Official 2-Page A4 Portrait Income Tax Calculation Statement:
 *   - Page 1: Title + Employee Particulars + Statement Showing Salary Particulars + Annual Summary
 *   - Page 2: Side-by-Side Old vs New Tax Computation + 80C Investments Grid + Tax Slabs + Balance Tax in Words + Official Declaration
 * Sized to 794px width with compact vertical rhythm so BOTH pages fill 100% of A4 Portrait width (190mm) with 1cm left/right margins.
 */
export const PrintableTaxStatement: React.FC<PrintableTaxStatementProps> = ({
  header,
  rows,
  totals,
  taxResult,
  comparison,
  hideZeroColumns = true,
  faAmountTaken = 0,
  faSummary,
  page1Ref,
  page2Ref,
  pdfCaptureMode = false,
}) => {
  const { rule, investments80C } = taxResult;
  const isNewRegime = rule.regime === 'new';

  const { visibleIncomeCols, visibleDeductionCols, showFestivalAdvance } = getVisibleSalaryColumns(
    totals,
    hideZeroColumns,
  );

  const panAndRecipient = [
    header.panCard.trim().toUpperCase(),
    header.recipientNumber.trim() ? `(${header.recipientNumber.trim()})` : '',
  ]
    .filter(Boolean)
    .join(' ');

  const pageShellClass = pdfCaptureMode
    ? 'bg-white text-black px-1.5 py-1 text-[9.5px] leading-tight'
    : 'bg-white text-black border border-slate-300 shadow-xs rounded-xl print:rounded-none print:border-0 print:shadow-none p-3 sm:p-4 print:p-0 text-[9.5px] print:text-[8.8px] leading-tight w-full max-w-[794px] mx-auto print:max-w-none';

  const pageShellStyle: React.CSSProperties | undefined = pdfCaptureMode
    ? { width: '794px' }
    : undefined;

  return (
    <article
      id="printable-tax-statement"
      className={pdfCaptureMode ? 'space-y-4' : 'space-y-5 print:space-y-0'}
    >
      {/* ======================= TAX CALCULATION SHEET — PAGE 1 OF 2 ======================= */}
      <div ref={page1Ref} className={pageShellClass} style={pageShellStyle}>
        {/* Top Official Title */}
        <div className="text-center border-b-2 border-slate-900 pb-1.5 mb-2">
          <div className="flex items-center justify-between text-[8px] font-semibold text-slate-600 mb-0.5">
            <span>FORM: INCOME TAX CALCULATION SHEET</span>
            <span>PAGE 1 OF 2</span>
          </div>
          <h2 className="text-[12px] font-bold tracking-wide uppercase text-slate-950">
            INCOME TAX CALCULATION FOR THE FINANCIAL YEAR {rule.financialYear} (Assessment Year :{' '}
            {rule.assessmentYear})
          </h2>
          <p className="text-[9.5px] font-semibold text-slate-700 mt-0.5">
            {isNewRegime
              ? 'Selected Regime: New Tax Regime u/s 115BAC (ಹೊಸ ತೆರಿಗೆ ಪದ್ಧತಿ)'
              : 'Selected Regime: Old Tax Regime (ಹಳೆಯ ತೆರಿಗೆ ಪದ್ಧತಿ)'}
          </p>
        </div>

        {/* Employee Particulars Box */}
        <table className="w-full border-collapse border border-slate-800 mb-2.5 text-[9.5px]">
          <tbody>
            <tr>
              <td className="border border-slate-700 px-2 py-1 font-semibold bg-slate-50 w-[16%]">
                KGID No
              </td>
              <td className="border border-slate-700 px-2 py-1 font-mono-tabular w-[34%]">
                {header.kgidNo || '—'}
              </td>
              <td className="border border-slate-700 px-2 py-1 font-semibold bg-slate-50 w-[20%]">
                Mobile
              </td>
              <td className="border border-slate-700 px-2 py-1 font-mono-tabular w-[30%]">
                {header.mobile || '—'}
              </td>
            </tr>
            <tr>
              <td className="border border-slate-700 px-2 py-1 font-semibold bg-slate-50">Name</td>
              <td className="border border-slate-700 px-2 py-1 font-semibold uppercase">
                {header.name || '—'}
              </td>
              <td className="border border-slate-700 px-2 py-1 font-semibold bg-slate-50">
                Designation
              </td>
              <td className="border border-slate-700 px-2 py-1">{header.designation || '—'}</td>
            </tr>
            <tr>
              <td className="border border-slate-700 px-2 py-1 font-semibold bg-slate-50">
                Work Place
              </td>
              <td className="border border-slate-700 px-2 py-1">{header.workPlace || '—'}</td>
              <td className="border border-slate-700 px-2 py-1 font-semibold bg-slate-50">
                PAN Card (Recipient No)
              </td>
              <td className="border border-slate-700 px-2 py-1 font-mono-tabular">
                {panAndRecipient || '—'}
              </td>
            </tr>
          </tbody>
        </table>

        {/* Section 1: STATEMENT SHOWING SALARY PARTICULARS */}
        <div className="mb-3">
          <h3 className="text-center font-bold text-[10px] tracking-wide uppercase bg-slate-100 border border-b-0 border-slate-800 py-1">
            PART I — STATEMENT SHOWING SALARY PARTICULARS (Mar–Feb, Arrears &amp; Encashment)
          </h3>

          <div className={pdfCaptureMode ? 'overflow-visible' : 'overflow-x-auto print:overflow-visible'}>
            <table className="w-full border-collapse border border-slate-800 text-[8.2px] font-mono-tabular">
              <thead>
                <tr className="bg-slate-100 font-bold text-center">
                  <th
                    rowSpan={2}
                    className="border border-slate-700 px-1 py-1 text-left font-sans whitespace-nowrap"
                  >
                    Month
                  </th>
                  <th
                    colSpan={visibleIncomeCols.length + 1}
                    className="border border-slate-700 px-1 py-0.5 font-sans"
                  >
                    INCOME
                  </th>
                  <th
                    colSpan={visibleDeductionCols.length + 1}
                    className="border border-slate-700 px-1 py-0.5 font-sans"
                  >
                    DEDUCTIONS
                  </th>
                  {showFestivalAdvance && (
                    <th
                      rowSpan={2}
                      className="border border-slate-700 px-1 py-1 bg-slate-100 font-sans whitespace-nowrap"
                    >
                      FA*
                    </th>
                  )}
                  <th
                    rowSpan={2}
                    className="border border-slate-700 px-1 py-1 bg-amber-100 font-sans font-bold whitespace-nowrap"
                  >
                    NET PAY
                  </th>
                </tr>
                <tr className="bg-slate-50 font-semibold text-right">
                  {visibleIncomeCols.map((col) => (
                    <th key={col.field} className="border border-slate-700 px-1 py-0.5 font-sans">
                      {col.label}
                    </th>
                  ))}
                  <th className="border border-slate-700 px-1 py-0.5 bg-amber-100 font-sans font-bold">
                    Gross
                  </th>
                  {visibleDeductionCols.map((col) => (
                    <th key={col.field} className="border border-slate-700 px-1 py-0.5 font-sans">
                      {col.label}
                    </th>
                  ))}
                  <th className="border border-slate-700 px-1 py-0.5 font-sans">Tot Ded</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.key} className={row.isMonthlyRow ? '' : 'bg-slate-50/70'}>
                    <td className="border border-slate-700 px-1 py-[3px] font-sans font-medium whitespace-nowrap">
                      {row.label}
                    </td>
                    {visibleIncomeCols.map((col) => (
                      <td key={col.field} className="border border-slate-700 px-1 py-[3px] text-right">
                        {row[col.field] ?? 0}
                      </td>
                    ))}
                    <td className="border border-slate-700 px-1 py-[3px] text-right font-bold bg-amber-50">
                      {row.grossSalary}
                    </td>
                    {visibleDeductionCols.map((col) => (
                      <td key={col.field} className="border border-slate-700 px-1 py-[3px] text-right">
                        {row[col.field] ?? 0}
                      </td>
                    ))}
                    <td className="border border-slate-700 px-1 py-[3px] text-right font-semibold">
                      {row.totalDed}
                    </td>
                    {showFestivalAdvance && (
                      <td className="border border-slate-700 px-1 py-[3px] text-right bg-slate-50">
                        {row.festivalAdvance ?? 0}
                      </td>
                    )}
                    <td className="border border-slate-700 px-1 py-[3px] text-right font-bold bg-amber-50">
                      {row.netPay}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-amber-100 font-bold">
                  <td className="border border-slate-800 px-1 py-1 font-sans whitespace-nowrap">
                    Total Rs
                  </td>
                  {visibleIncomeCols.map((col) => (
                    <td key={col.field} className="border border-slate-800 px-1 py-1 text-right">
                      {totals[col.field] ?? 0}
                    </td>
                  ))}
                  <td className="border border-slate-800 px-1 py-1 text-right">
                    {totals.grossSalary}
                  </td>
                  {visibleDeductionCols.map((col) => (
                    <td key={col.field} className="border border-slate-800 px-1 py-1 text-right">
                      {totals[col.field] ?? 0}
                    </td>
                  ))}
                  <td className="border border-slate-800 px-1 py-1 text-right">
                    {totals.totalDed}
                  </td>
                  {showFestivalAdvance && (
                    <td className="border border-slate-800 px-1 py-1 text-right bg-slate-100">
                      {totals.festivalAdvance ?? 0}
                    </td>
                  )}
                  <td className="border border-slate-800 px-1 py-1 text-right">{totals.netPay}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          {(showFestivalAdvance || faAmountTaken > 0) && (
            <p className="mt-1.5 text-[8.2px] text-slate-700">
              <span className="font-semibold">* FA (Int.):</span> Festival Advance internal recovery
              {faAmountTaken > 0
                ? ` (FA Taken: Rs. ${formatNum(faAmountTaken)} ÷ 10 = Rs. ${formatNum(faAmountTaken / 10)}/mo${
                    faSummary
                      ? ` · Before Mar: ${faSummary.recoveredBeforeFy}/10 · In FY: ${faSummary.recoveredInThisFy} · Remaining: ${faSummary.remainingAfterThisFy} (Bal Rs. ${formatNum(faSummary.remainingAmountAfterFy)})`
                      : ''
                  })`
                : ''}{' '}
              — NOT included in Total Deductions.
            </p>
          )}
        </div>

        {/* Annual Salary Summary Strip on Page 1 */}
        <div className="grid grid-cols-4 gap-2 mb-3">
          <div className="border border-slate-700 bg-slate-50 px-2.5 py-2">
            <p className="text-[8px] font-semibold uppercase text-slate-600">Total Gross Salary</p>
            <p className="text-[11px] font-bold font-mono-tabular text-slate-950 mt-0.5">
              Rs. {formatNum(totals.grossSalary)}
            </p>
          </div>
          <div className="border border-slate-700 bg-slate-50 px-2.5 py-2">
            <p className="text-[8px] font-semibold uppercase text-slate-600">Total NPS (10%)</p>
            <p className="text-[11px] font-bold font-mono-tabular text-slate-950 mt-0.5">
              Rs. {formatNum(totals.nps + totals.npsArr)}
            </p>
          </div>
          <div className="border border-slate-700 bg-slate-50 px-2.5 py-2">
            <p className="text-[8px] font-semibold uppercase text-slate-600">Total Deductions</p>
            <p className="text-[11px] font-bold font-mono-tabular text-slate-950 mt-0.5">
              Rs. {formatNum(totals.totalDed)}
            </p>
          </div>
          <div className="border border-slate-700 bg-amber-50 px-2.5 py-2">
            <p className="text-[8px] font-semibold uppercase text-slate-700">Total Net Pay</p>
            <p className="text-[11px] font-bold font-mono-tabular text-slate-950 mt-0.5">
              Rs. {formatNum(totals.netPay)}
            </p>
          </div>
        </div>

        {/* Page 1 Footer */}
        <div className="pt-1.5 border-t border-slate-300 flex items-center justify-between text-[8px] text-slate-500">
          <span>Tax Calculator by S R Angadi · FY {rule.financialYear}</span>
          <span>Continued on Page 2 (Income Tax Computation &amp; Declaration)</span>
        </div>
      </div>

      {/* ======================= TAX CALCULATION SHEET — PAGE 2 OF 2 ======================= */}
      <div
        ref={page2Ref}
        className={`${pageShellClass} ${pdfCaptureMode ? '' : 'print:break-before-page'}`}
        style={pageShellStyle}
      >
        {/* Continuation Header on Page 2 */}
        <div className="border-b-2 border-slate-900 pb-1 mb-2 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-[11px] font-bold uppercase tracking-wide text-slate-950">
              PART II — COMPUTATION OF INCOME TAX (FY {rule.financialYear} · AY {rule.assessmentYear})
            </h2>
            <p className="text-[8.5px] text-slate-700">
              Employee: <strong className="uppercase">{header.name || '—'}</strong> · KGID:{' '}
              <strong className="font-mono-tabular">{header.kgidNo || '—'}</strong> · PAN:{' '}
              <strong className="font-mono-tabular">
                {header.panCard ? header.panCard.toUpperCase() : '—'}
              </strong>
            </p>
          </div>
          <span className="text-[8.5px] font-bold text-slate-700 shrink-0">PAGE 2 OF 2</span>
        </div>

        {/* Section 2: COMPUTATION OF INCOME TAX (Side-by-Side Old vs New) */}
        <div className="mb-2">
          <table className="w-full border-collapse border border-slate-800 text-[9px]">
            {comparison && (
              <thead>
                <tr className="bg-slate-100 font-bold">
                  <th className="border border-slate-700 px-2 py-1 text-left">Particulars</th>
                  <th
                    className={`border border-slate-700 px-2 py-1 text-right w-[18%] ${
                      !isNewRegime ? 'bg-amber-100' : ''
                    }`}
                  >
                    Old Regime {!isNewRegime ? '(Opted)' : ''}
                  </th>
                  <th
                    className={`border border-slate-700 px-2 py-1 text-right w-[18%] ${
                      isNewRegime ? 'bg-amber-100' : ''
                    }`}
                  >
                    New Regime {isNewRegime ? '(Opted)' : ''}
                  </th>
                </tr>
              </thead>
            )}
            <tbody>
              <tr>
                <td className="border border-slate-700 px-2 py-[3px]">
                  Salary as per Form 16 u/s 17(1)
                </td>
                {comparison ? (
                  <>
                    <td className="border border-slate-700 px-2 py-[3px] text-right font-mono-tabular font-semibold">
                      {formatNum(comparison.oldRegime.salaryAsPerForm16)}
                    </td>
                    <td className="border border-slate-700 px-2 py-[3px] text-right font-mono-tabular font-semibold">
                      {formatNum(comparison.newRegime.salaryAsPerForm16)}
                    </td>
                  </>
                ) : (
                  <td className="border border-slate-700 px-2 py-[3px] text-right font-mono-tabular font-semibold w-[18%]">
                    {formatNum(taxResult.salaryAsPerForm16)}
                  </td>
                )}
              </tr>
              <tr>
                <td className="border border-slate-700 px-2 py-[3px]">
                  Income from Pension/Family Pension
                </td>
                {comparison ? (
                  <>
                    <td className="border border-slate-700 px-2 py-[3px] text-right font-mono-tabular">
                      {formatNum(comparison.oldRegime.pensionIncome)}
                    </td>
                    <td className="border border-slate-700 px-2 py-[3px] text-right font-mono-tabular">
                      {formatNum(comparison.newRegime.pensionIncome)}
                    </td>
                  </>
                ) : (
                  <td className="border border-slate-700 px-2 py-[3px] text-right font-mono-tabular">
                    {formatNum(taxResult.pensionIncome)}
                  </td>
                )}
              </tr>
              <tr>
                <td className="border border-slate-700 px-2 py-[3px]">
                  Less: Tax on employment u/s 16(iii) [PT]
                </td>
                {comparison ? (
                  <>
                    <td className="border border-slate-700 px-2 py-[3px] text-right font-mono-tabular">
                      {formatNum(comparison.oldRegime.ptDeductionApplied)}
                    </td>
                    <td className="border border-slate-700 px-2 py-[3px] text-right font-mono-tabular">
                      {formatNum(comparison.newRegime.ptDeductionApplied)}
                    </td>
                  </>
                ) : (
                  <td className="border border-slate-700 px-2 py-[3px] text-right font-mono-tabular">
                    {formatNum(taxResult.ptDeductionApplied)}
                  </td>
                )}
              </tr>
              <tr>
                <td className="border border-slate-700 px-2 py-[3px]">
                  Less: Exemptions u/s 10 {'{'}HRA, Conveyance Allowance (PH) and Others{'}'}
                </td>
                {comparison ? (
                  <>
                    <td className="border border-slate-700 px-2 py-[3px] text-right font-mono-tabular">
                      {formatNum(
                        comparison.oldRegime.exemptionsUs10Applied +
                          comparison.oldRegime.phExemptionApplied,
                      )}
                    </td>
                    <td className="border border-slate-700 px-2 py-[3px] text-right font-mono-tabular">
                      {formatNum(
                        comparison.newRegime.exemptionsUs10Applied +
                          comparison.newRegime.phExemptionApplied,
                      )}
                    </td>
                  </>
                ) : (
                  <td className="border border-slate-700 px-2 py-[3px] text-right font-mono-tabular">
                    {formatNum(taxResult.exemptionsUs10Applied + taxResult.phExemptionApplied)}
                  </td>
                )}
              </tr>
              <tr>
                <td className="border border-slate-700 px-2 py-[3px]">
                  Income chargeable under &apos;Salaries&apos; (after Std. Ded. Rs 50,000 Old / Rs{' '}
                  {formatNum(comparison?.newRegime.rule.standardDeduction ?? rule.standardDeduction)}{' '}
                  New)
                </td>
                {comparison ? (
                  <>
                    <td className="border border-slate-700 px-2 py-[3px] text-right font-mono-tabular font-semibold">
                      {formatNum(comparison.oldRegime.incomeChargeableUnderSalaries)}
                    </td>
                    <td className="border border-slate-700 px-2 py-[3px] text-right font-mono-tabular font-semibold">
                      {formatNum(comparison.newRegime.incomeChargeableUnderSalaries)}
                    </td>
                  </>
                ) : (
                  <td className="border border-slate-700 px-2 py-[3px] text-right font-mono-tabular font-semibold">
                    {formatNum(taxResult.incomeChargeableUnderSalaries)}
                  </td>
                )}
              </tr>
              <tr>
                <td className="border border-slate-700 px-2 py-[3px]">
                  Income from other than &apos;Salaries&apos; including House Property
                </td>
                {comparison ? (
                  <>
                    <td className="border border-slate-700 px-2 py-[3px] text-right font-mono-tabular">
                      {formatNum(comparison.oldRegime.otherIncome)}
                    </td>
                    <td className="border border-slate-700 px-2 py-[3px] text-right font-mono-tabular">
                      {formatNum(comparison.newRegime.otherIncome)}
                    </td>
                  </>
                ) : (
                  <td className="border border-slate-700 px-2 py-[3px] text-right font-mono-tabular">
                    {formatNum(taxResult.otherIncome)}
                  </td>
                )}
              </tr>
              <tr className="bg-slate-50 font-bold">
                <td className="border border-slate-700 px-2 py-[3px]">Gross Total Income</td>
                {comparison ? (
                  <>
                    <td className="border border-slate-700 px-2 py-[3px] text-right font-mono-tabular">
                      {formatNum(comparison.oldRegime.grossTotalIncome)}
                    </td>
                    <td className="border border-slate-700 px-2 py-[3px] text-right font-mono-tabular">
                      {formatNum(comparison.newRegime.grossTotalIncome)}
                    </td>
                  </>
                ) : (
                  <td className="border border-slate-700 px-2 py-[3px] text-right font-mono-tabular">
                    {formatNum(taxResult.grossTotalIncome)}
                  </td>
                )}
              </tr>
              <tr>
                <td className="border border-slate-700 px-2 py-[3px]">
                  Deductions u/s 24(b) / 80G / 80CCD(1B) / 80D
                </td>
                {comparison ? (
                  <>
                    <td className="border border-slate-700 px-2 py-[3px] text-right font-mono-tabular">
                      {formatNum(
                        comparison.oldRegime.sec24Applied +
                          comparison.oldRegime.sec80GApplied +
                          comparison.oldRegime.sec80CCD1BApplied +
                          comparison.oldRegime.sec80DApplied,
                      )}
                    </td>
                    <td className="border border-slate-700 px-2 py-[3px] text-right font-mono-tabular">
                      0
                    </td>
                  </>
                ) : (
                  <td className="border border-slate-700 px-2 py-[3px] text-right font-mono-tabular">
                    {formatNum(
                      taxResult.sec24Applied +
                        taxResult.sec80GApplied +
                        taxResult.sec80CCD1BApplied +
                        taxResult.sec80DApplied,
                    )}
                  </td>
                )}
              </tr>
              {/* Exact 3x4 Investments u/s 80C,CCC,CCD Box */}
              <tr>
                <td colSpan={comparison ? 3 : 2} className="border border-slate-700 p-1 bg-slate-50/40">
                  <p className="font-semibold text-[8.5px] mb-0.5">
                    Investments u/s 80C, CCC, CCD (Eligible upto Rs 1,50,000 under Old Regime)
                  </p>
                  <table className="w-full border-collapse border border-slate-600 text-[8.2px]">
                    <tbody>
                      <tr>
                        <td className="border border-slate-500 px-1 py-[2px] bg-slate-50">GIS</td>
                        <td className="border border-slate-500 px-1 py-[2px] text-right font-mono-tabular">
                          {formatNum(investments80C.gis)}
                        </td>
                        <td className="border border-slate-500 px-1 py-[2px] bg-slate-50">GPF</td>
                        <td className="border border-slate-500 px-1 py-[2px] text-right font-mono-tabular">
                          {formatNum(investments80C.gpf)}
                        </td>
                        <td className="border border-slate-500 px-1 py-[2px] bg-slate-50">NPS</td>
                        <td className="border border-slate-500 px-1 py-[2px] text-right font-mono-tabular">
                          {formatNum(investments80C.nps)}
                        </td>
                        <td className="border border-slate-500 px-1 py-[2px] bg-slate-50">NSC</td>
                        <td className="border border-slate-500 px-1 py-[2px] text-right font-mono-tabular">
                          {formatNum(investments80C.nsc)}
                        </td>
                      </tr>
                      <tr>
                        <td className="border border-slate-500 px-1 py-[2px] bg-slate-50">LIC</td>
                        <td className="border border-slate-500 px-1 py-[2px] text-right font-mono-tabular">
                          {formatNum(investments80C.lic)}
                        </td>
                        <td className="border border-slate-500 px-1 py-[2px] bg-slate-50">
                          Tuition Fee
                        </td>
                        <td className="border border-slate-500 px-1 py-[2px] text-right font-mono-tabular">
                          {formatNum(investments80C.tuitionFee)}
                        </td>
                        <td className="border border-slate-500 px-1 py-[2px] bg-slate-50">
                          Oth Insurance
                        </td>
                        <td className="border border-slate-500 px-1 py-[2px] text-right font-mono-tabular">
                          {formatNum(investments80C.otherInsurance)}
                        </td>
                        <td className="border border-slate-500 px-1 py-[2px] bg-slate-50">
                          House Loan
                        </td>
                        <td className="border border-slate-500 px-1 py-[2px] text-right font-mono-tabular">
                          {formatNum(investments80C.houseLoanPrincipal)}
                        </td>
                      </tr>
                      <tr>
                        <td className="border border-slate-500 px-1 py-[2px] bg-slate-50">KGID</td>
                        <td className="border border-slate-500 px-1 py-[2px] text-right font-mono-tabular">
                          {formatNum(investments80C.kgid)}
                        </td>
                        <td className="border border-slate-500 px-1 py-[2px] bg-slate-50">PLI</td>
                        <td className="border border-slate-500 px-1 py-[2px] text-right font-mono-tabular">
                          {formatNum(investments80C.pli)}
                        </td>
                        <td className="border border-slate-500 px-1 py-[2px] bg-slate-50">
                          LIC By Hand
                        </td>
                        <td className="border border-slate-500 px-1 py-[2px] text-right font-mono-tabular">
                          {formatNum(investments80C.licByHand)}
                        </td>
                        <td className="border border-slate-500 px-1 py-[2px] bg-slate-50">
                          PPF &amp; Other
                        </td>
                        <td className="border border-slate-500 px-1 py-[2px] text-right font-mono-tabular">
                          {formatNum(investments80C.ppfAndOther)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>
              <tr>
                <td className="border border-slate-700 px-2 py-[3px]">
                  Total Investment subject to ceiling u/s 80CCE (Actual: Rs{' '}
                  {formatNum(investments80C.grossTotal80C)})
                </td>
                {comparison ? (
                  <>
                    <td className="border border-slate-700 px-2 py-[3px] text-right font-mono-tabular">
                      {formatNum(comparison.oldRegime.investments80C.eligible80CCE)}
                    </td>
                    <td className="border border-slate-700 px-2 py-[3px] text-right font-mono-tabular">
                      0
                    </td>
                  </>
                ) : (
                  <td className="border border-slate-700 px-2 py-[3px] text-right font-mono-tabular">
                    {formatNum(investments80C.eligible80CCE)}
                  </td>
                )}
              </tr>
              <tr className="bg-amber-50 font-bold">
                <td className="border border-slate-700 px-2 py-[3px]">Taxable Total Income</td>
                {comparison ? (
                  <>
                    <td className="border border-slate-700 px-2 py-[3px] text-right font-mono-tabular">
                      {formatNum(comparison.oldRegime.taxableTotalIncome)}
                    </td>
                    <td className="border border-slate-700 px-2 py-[3px] text-right font-mono-tabular">
                      {formatNum(comparison.newRegime.taxableTotalIncome)}
                    </td>
                  </>
                ) : (
                  <td className="border border-slate-700 px-2 py-[3px] text-right font-mono-tabular">
                    {formatNum(taxResult.taxableTotalIncome)}
                  </td>
                )}
              </tr>
            </tbody>
          </table>

          {/* Tax Slabs Breakdown Table for Selected Regime */}
          <table className="w-full border-collapse border border-t-0 border-slate-800 text-[8.8px]">
            <thead>
              <tr className="bg-slate-100 font-semibold">
                <th className="border border-slate-700 px-2 py-0.5 text-left">
                  Tax Slabs ({isNewRegime ? 'New Tax Regime' : 'Old Tax Regime'})
                </th>
                <th className="border border-slate-700 px-2 py-0.5 text-right w-[22%]">
                  Taxable Income
                </th>
                <th className="border border-slate-700 px-2 py-0.5 text-center w-[12%]">Tax %</th>
                <th className="border border-slate-700 px-2 py-0.5 text-right w-[18%]">Tax</th>
              </tr>
            </thead>
            <tbody>
              {taxResult.slabBreakdown.map((item) => (
                <tr key={item.slab.labelEn}>
                  <td className="border border-slate-700 px-2 py-[2.5px]">{item.slab.labelEn}</td>
                  <td className="border border-slate-700 px-2 py-[2.5px] text-right font-mono-tabular">
                    {formatNum(item.taxableInSlab)}
                  </td>
                  <td className="border border-slate-700 px-2 py-[2.5px] text-center font-mono-tabular">
                    {item.slab.ratePercent === 0 ? 'Nil' : `${item.slab.ratePercent}%`}
                  </td>
                  <td className="border border-slate-700 px-2 py-[2.5px] text-right font-mono-tabular">
                    {formatNum(item.taxAmount)}
                  </td>
                </tr>
              ))}
              <tr className="font-semibold bg-slate-50">
                <td colSpan={3} className="border border-slate-700 px-2 py-[3px]">
                  Tax on Total Income
                </td>
                <td className="border border-slate-700 px-2 py-[3px] text-right font-mono-tabular">
                  {formatNum(taxResult.taxBeforeRebate)}
                </td>
              </tr>
              <tr>
                <td colSpan={3} className="border border-slate-700 px-2 py-[3px]">
                  Less: Rebate u/s 87A
                  {taxResult.marginalRelief87A > 0 && ' (Marginal Relief applied)'}
                </td>
                <td className="border border-slate-700 px-2 py-[3px] text-right font-mono-tabular">
                  {formatNum(taxResult.rebate87A)}
                </td>
              </tr>
              <tr>
                <td colSpan={3} className="border border-slate-700 px-2 py-[3px]">
                  Tax After Rebate
                </td>
                <td className="border border-slate-700 px-2 py-[3px] text-right font-mono-tabular">
                  {formatNum(taxResult.taxAfterRebate)}
                </td>
              </tr>
              <tr>
                <td colSpan={3} className="border border-slate-700 px-2 py-[3px]">
                  Add: Health and Education Cess ({rule.cessRatePercent}%)
                </td>
                <td className="border border-slate-700 px-2 py-[3px] text-right font-mono-tabular">
                  {formatNum(taxResult.healthAndEducationCess)}
                </td>
              </tr>
              <tr className="font-semibold">
                <td colSpan={3} className="border border-slate-700 px-2 py-[3px]">
                  Tax with Health and Education Cess
                  {comparison && (
                    <span className="ml-2 font-normal text-[8px] text-slate-600">
                      [Old: Rs {formatNum(comparison.oldRegime.taxWithCess)} | New: Rs{' '}
                      {formatNum(comparison.newRegime.taxWithCess)}]
                    </span>
                  )}
                </td>
                <td className="border border-slate-700 px-2 py-[3px] text-right font-mono-tabular">
                  {formatNum(taxResult.taxWithCess)}
                </td>
              </tr>
              <tr>
                <td colSpan={3} className="border border-slate-700 px-2 py-[3px]">
                  Less: Advance Tax (IT Deducted)
                </td>
                <td className="border border-slate-700 px-2 py-[3px] text-right font-mono-tabular">
                  {formatNum(taxResult.advanceTaxPaid)}
                </td>
              </tr>
              <tr>
                <td colSpan={3} className="border border-slate-700 px-2 py-[3px]">
                  Add: Interest u/s 234C
                </td>
                <td className="border border-slate-700 px-2 py-[3px] text-right font-mono-tabular">
                  {formatNum(taxResult.interestUs234C)}
                </td>
              </tr>
              <tr className="bg-amber-200 font-bold text-[9.5px]">
                <td colSpan={3} className="border border-slate-900 px-2 py-1">
                  {taxResult.balanceTaxPayable < 0
                    ? 'Refundable Excess Tax (ಮರುಪಾವತಿಗೆ ಅರ್ಹ ಹೆಚ್ಚುವರಿ ತೆರಿಗೆ) : '
                    : 'Balance Tax Payable (ಅಂತಿಮ ಭರಣ ಮಾಡಬೇಕಾಗುವ ಆದಾಯ ತೆರಿಗೆ) : '}
                  <span className="font-semibold text-[8.5px]">
                    {formatRupeesWithWords(Math.abs(taxResult.balanceTaxPayable))}
                  </span>
                </td>
                <td className="border border-slate-900 px-2 py-1 text-right font-mono-tabular">
                  {formatNum(Math.abs(taxResult.balanceTaxPayable))}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Official Declaration & Employee Signature Footer */}
        <div className="border border-slate-800 p-2 text-[8.8px]">
          <p className="font-bold uppercase tracking-wide mb-0.5">Declaration</p>
          <p className="text-slate-900">
            I hereby declare that the information furnished above is true and correct to the best of
            my knowledge and belief.
          </p>
          <p className="text-slate-700 mt-0.5">
            ಮೇಲೆ ನೀಡಿರುವ ಎಲ್ಲಾ ವೇತನ ಹಾಗೂ ಆದಾಯ ತೆರಿಗೆ ವಿವರಗಳು ನನ್ನ ತಿಳುವಳಿಕೆ ಮತ್ತು ನಂಬಿಕೆಯಂತೆ ಸತ್ಯ ಹಾಗೂ
            ನಿಖರವಾಗಿವೆ ಎಂದು ಘೋಷಿಸುತ್ತೇನೆ.
          </p>

          <div className="mt-4 flex items-end justify-between gap-4">
            <div className="space-y-1">
              <p>
                <span className="font-semibold">Place :</span> {header.place || '____________'}
              </p>
              <p>
                <span className="font-semibold">Date :</span>{' '}
                <span className="font-mono-tabular">
                  {formatDateDisplay(header.declarationDate) || '____________'}
                </span>
              </p>
            </div>
            <div className="text-right">
              <p className="font-semibold">Signature of employee</p>
              <p className="mt-4 font-semibold uppercase">
                ({header.name ? header.name : 'Employee Name'})
              </p>
            </div>
          </div>
        </div>

        {/* Page 2 Footer */}
        <div className="mt-1.5 flex items-center justify-between text-[8px] text-slate-500">
          <span>Tax Calculator by S R Angadi</span>
          <span>
            Rule Source: {rule.sourceReference} (Verified {rule.verifiedDate}) · Page 2 of 2
          </span>
        </div>
      </div>
    </article>
  );
};
