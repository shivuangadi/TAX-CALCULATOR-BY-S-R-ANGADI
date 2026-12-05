import React from 'react';
import type {
  FaRecoverySummary,
  SalaryRow,
  SalaryTotals,
  TransferHraSummary,
} from '../calculations/salaryEngine';
import type { StatementHeaderDetails } from '../context/TaxWorkspaceContext';
import { getVisibleSalaryColumns } from '../utils/salaryColumns';

interface PrintableSalarySheetProps {
  header: StatementHeaderDetails;
  financialYear: string;
  assessmentYear: string;
  rows: SalaryRow[];
  totals: SalaryTotals;
  hideZeroColumns?: boolean;
  faAmountTaken?: number;
  faSummary?: FaRecoverySummary;
  transferSummary?: TransferHraSummary;
}

function formatDateDisplay(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

/**
 * Dedicated A4 Landscape Annual Salary Sheet component:
 * - Static template labels & headers: 12px
 * - Filled employee details & salary data cells: 14px
 * - Preserves single-page A4 Landscape setup (1cm L/R margins) without clipping.
 */
export const PrintableSalarySheet: React.FC<PrintableSalarySheetProps> = ({
  header,
  financialYear,
  assessmentYear,
  rows,
  totals,
  hideZeroColumns = true,
  faAmountTaken = 0,
  faSummary,
  transferSummary,
}) => {
  const { visibleIncomeCols, visibleDeductionCols, showFestivalAdvance } = getVisibleSalaryColumns(
    totals,
    hideZeroColumns,
  );

  const totalColumnCount =
    1 +
    visibleIncomeCols.length +
    1 +
    visibleDeductionCols.length +
    1 +
    (showFestivalAdvance ? 1 : 0) +
    1;

  // Preserve 1120px default A4 Landscape width; expand gracefully only when many columns are visible
  const sheetWidthPx =
    totalColumnCount <= 14 ? 1120 : Math.min(1320, 1120 + (totalColumnCount - 14) * 32);

  const panAndRecipient = [
    header.panCard.trim().toUpperCase(),
    header.recipientNumber.trim() ? `(${header.recipientNumber.trim()})` : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <article
      className="bg-white text-black px-2 pt-1.5 pb-3 text-[12px] leading-[1.15]"
      style={{ width: `${sheetWidthPx}px` }}
    >
      {/* Header */}
      <div className="text-center border-b-2 border-slate-900 pb-1 mb-1.5">
        <h2 className="text-[14px] font-bold tracking-wide uppercase text-slate-950">
          ANNUAL SALARY PARTICULARS STATEMENT — FINANCIAL YEAR {financialYear} (Assessment Year :{' '}
          {assessmentYear})
        </h2>
        <p className="text-[12px] font-semibold text-slate-700 mt-0.5">
          ವಾರ್ಷಿಕ ವೇತನ ವಿವರಗಳ ಪಟ್ಟಿ (Mar – Feb, DA Arrears &amp; EL Encashment)
        </p>
      </div>

      {/* Employee Header Grid (12px labels, 14px filled data) */}
      <table className="w-full border-collapse border border-slate-800 mb-1.5 text-[12px]">
        <tbody>
          <tr>
            <td className="border border-slate-700 px-2 py-[3px] font-semibold bg-slate-50 w-[13%] text-[12px]">
              KGID No
            </td>
            <td className="border border-slate-700 px-2 py-[3px] font-mono-tabular w-[37%] text-[14px] font-semibold">
              {header.kgidNo || '—'}
            </td>
            <td className="border border-slate-700 px-2 py-[3px] font-semibold bg-slate-50 w-[18%] text-[12px]">
              Mobile
            </td>
            <td className="border border-slate-700 px-2 py-[3px] font-mono-tabular w-[32%] text-[14px] font-semibold">
              {header.mobile || '—'}
            </td>
          </tr>
          <tr>
            <td className="border border-slate-700 px-2 py-[3px] font-semibold bg-slate-50 text-[12px]">
              Name
            </td>
            <td className="border border-slate-700 px-2 py-[3px] font-bold uppercase text-[14px]">
              {header.name || '—'}
            </td>
            <td className="border border-slate-700 px-2 py-[3px] font-semibold bg-slate-50 text-[12px]">
              Designation
            </td>
            <td className="border border-slate-700 px-2 py-[3px] text-[14px] font-semibold">
              {header.designation || '—'}
            </td>
          </tr>
          <tr>
            <td className="border border-slate-700 px-2 py-[3px] font-semibold bg-slate-50 text-[12px]">
              Work Place
            </td>
            <td className="border border-slate-700 px-2 py-[3px] text-[14px] font-semibold">
              {header.workPlace || '—'}
            </td>
            <td className="border border-slate-700 px-2 py-[3px] font-semibold bg-slate-50 text-[12px]">
              Pan Card (Recipient No)
            </td>
            <td className="border border-slate-700 px-2 py-[3px] font-mono-tabular text-[14px] font-semibold">
              {panAndRecipient || '—'}
            </td>
          </tr>
        </tbody>
      </table>

      {/* Salary Particulars Table (12px labels/headers, 14px filled data values) */}
      <h3 className="text-center font-bold text-[12px] tracking-wide uppercase bg-slate-100 border border-b-0 border-slate-800 py-[3px]">
        STATEMENT SHOWING SALARY PARTICULARS
      </h3>
      <table className="w-full border-collapse border border-slate-800 text-[12px] font-mono-tabular">
        <thead>
          <tr className="bg-slate-100 font-bold text-center text-[12px]">
            <th rowSpan={2} className="border border-slate-700 px-1.5 py-[3px] text-left font-sans">
              Month
            </th>
            <th
              colSpan={visibleIncomeCols.length + 1}
              className="border border-slate-700 px-1 py-[3px] font-sans"
            >
              INCOME
            </th>
            <th
              colSpan={visibleDeductionCols.length + 1}
              className="border border-slate-700 px-1 py-[3px] font-sans"
            >
              DEDUCTIONS
            </th>
            {showFestivalAdvance && (
              <th
                rowSpan={2}
                className="border border-slate-700 px-1 py-[3px] bg-slate-100 font-sans whitespace-nowrap"
              >
                FA (Int.)*
              </th>
            )}
            <th
              rowSpan={2}
              className="border border-slate-700 px-1.5 py-[3px] bg-amber-100 font-sans font-bold whitespace-nowrap"
            >
              NET PAY
            </th>
          </tr>
          <tr className="bg-slate-50 font-semibold text-right text-[12px]">
            {visibleIncomeCols.map((col) => (
              <th
                key={col.field}
                className="border border-slate-700 px-1 py-[3px] font-sans whitespace-nowrap"
              >
                {col.label}
              </th>
            ))}
            <th className="border border-slate-700 px-1.5 py-[3px] bg-amber-100 font-sans font-bold whitespace-nowrap">
              Gross Salary
            </th>
            {visibleDeductionCols.map((col) => (
              <th
                key={col.field}
                className="border border-slate-700 px-1 py-[3px] font-sans whitespace-nowrap"
              >
                {col.label}
              </th>
            ))}
            <th className="border border-slate-700 px-1.5 py-[3px] font-sans whitespace-nowrap">
              Total Ded
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const isTransferRow =
              Boolean(transferSummary?.isTransferred) &&
              row.isMonthlyRow &&
              row.key === transferSummary?.transferMonthKey;
            return (
              <tr
                key={row.key}
                className={
                  isTransferRow
                    ? 'bg-sky-50/80'
                    : row.isMonthlyRow
                      ? ''
                      : 'bg-slate-50/70'
                }
              >
                <td className="border border-slate-700 px-1.5 py-[2px] font-sans font-medium whitespace-nowrap text-[12px]">
                  <span>{row.label}</span>
                  {isTransferRow && transferSummary && (
                    <span className="ml-1 inline-block text-[10px] font-bold text-sky-900 bg-sky-100 border border-sky-300 rounded px-1">
                      ⇄ {transferSummary.fromZoneCode}→{transferSummary.toZoneCode}
                    </span>
                  )}
                </td>
                {visibleIncomeCols.map((col) => (
                  <td
                    key={col.field}
                    className="border border-slate-700 px-1 py-[2px] text-right text-[14px] whitespace-nowrap"
                  >
                    {row[col.field] ?? 0}
                  </td>
                ))}
                <td className="border border-slate-700 px-1.5 py-[2px] text-right text-[14px] font-bold bg-amber-50 whitespace-nowrap">
                  {row.grossSalary}
                </td>
                {visibleDeductionCols.map((col) => (
                  <td
                    key={col.field}
                    className="border border-slate-700 px-1 py-[2px] text-right text-[14px] whitespace-nowrap"
                  >
                    {row[col.field] ?? 0}
                  </td>
                ))}
                <td className="border border-slate-700 px-1.5 py-[2px] text-right text-[14px] font-semibold whitespace-nowrap">
                  {row.totalDed}
                </td>
                {showFestivalAdvance && (
                  <td className="border border-slate-700 px-1 py-[2px] text-right text-[14px] bg-slate-50 whitespace-nowrap">
                    {row.festivalAdvance ?? 0}
                  </td>
                )}
                <td className="border border-slate-700 px-1.5 py-[2px] text-right text-[14px] font-bold bg-amber-50 whitespace-nowrap">
                  {row.netPay}
                </td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr className="bg-amber-100 font-bold">
            <td className="border border-slate-800 px-1.5 py-[3px] font-sans whitespace-nowrap text-[12px]">
              Total Rs
            </td>
            {visibleIncomeCols.map((col) => (
              <td
                key={col.field}
                className="border border-slate-800 px-1 py-[3px] text-right text-[14px] whitespace-nowrap"
              >
                {totals[col.field] ?? 0}
              </td>
            ))}
            <td className="border border-slate-800 px-1.5 py-[3px] text-right text-[14px] whitespace-nowrap">
              {totals.grossSalary}
            </td>
            {visibleDeductionCols.map((col) => (
              <td
                key={col.field}
                className="border border-slate-800 px-1 py-[3px] text-right text-[14px] whitespace-nowrap"
              >
                {totals[col.field] ?? 0}
              </td>
            ))}
            <td className="border border-slate-800 px-1.5 py-[3px] text-right text-[14px] whitespace-nowrap">
              {totals.totalDed}
            </td>
            {showFestivalAdvance && (
              <td className="border border-slate-800 px-1 py-[3px] text-right text-[14px] bg-slate-100 whitespace-nowrap">
                {totals.festivalAdvance ?? 0}
              </td>
            )}
            <td className="border border-slate-800 px-1.5 py-[3px] text-right text-[14px] whitespace-nowrap">
              {totals.netPay}
            </td>
          </tr>
        </tfoot>
      </table>

      {transferSummary?.isTransferred && (
        <p className="mt-1 text-[12px] text-sky-950">
          <span className="font-semibold">⇄ Transfer / HRA Zone Change:</span> Effective{' '}
          <span className="font-bold text-[14px]">{transferSummary.transferMonthLabel}</span> ·{' '}
          {transferSummary.fromZoneLabel} ({transferSummary.monthsInFromZone} mo) →{' '}
          {transferSummary.toZoneLabel} ({transferSummary.monthsInToZone} mo)
          {transferSummary.newPlace ? ` · New Place: ${transferSummary.newPlace}` : ''}.
        </p>
      )}

      {(showFestivalAdvance || faAmountTaken > 0) && (
        <p className="mt-1 text-[12px] text-slate-700">
          <span className="font-semibold">* FA (Int.):</span> Festival Advance internal recovery
          {faAmountTaken > 0
            ? ` (FA Taken: Rs. ${Math.round(faAmountTaken).toLocaleString('en-IN')} ÷ 10 = Rs. ${Math.round(faAmountTaken / 10).toLocaleString('en-IN')}/mo${
                faSummary
                  ? ` · Before Mar: ${faSummary.recoveredBeforeFy}/10 · In FY (Mar–Feb): ${faSummary.recoveredInThisFy} · Remaining: ${faSummary.remainingAfterThisFy} (Bal Rs. ${Math.round(faSummary.remainingAmountAfterFy).toLocaleString('en-IN')})`
                  : ''
              })`
            : ''}{' '}
          — shown for reference only, NOT included in Total Deductions.
        </p>
      )}

      {/* Summary & Signature Footer */}
      <div className="mt-2 flex items-end justify-between gap-6 text-[12px] border-t border-slate-300 pt-1.5 pb-1">
        <div className="space-y-0.5 min-w-0">
          <p>
            <span className="font-semibold text-[12px]">Place :</span>{' '}
            <span className="text-[14px] font-bold">{header.place || '____________'}</span>
          </p>
          <p>
            <span className="font-semibold text-[12px]">Date :</span>{' '}
            <span className="font-mono-tabular text-[14px] font-bold">
              {formatDateDisplay(header.declarationDate) || '____________'}
            </span>
          </p>
          <p className="text-[12px] text-slate-500 pt-0.5">
            Tax Calculator by S R Angadi · FY {financialYear}
          </p>
        </div>
        <div className="text-right shrink-0 pl-6">
          <p className="font-semibold text-[12px] whitespace-nowrap">Signature of Employee</p>
          <p className="mt-3 font-bold uppercase text-[13px] leading-tight whitespace-nowrap">
            ({header.name || 'Employee Name'})
          </p>
        </div>
      </div>
    </article>
  );
};
