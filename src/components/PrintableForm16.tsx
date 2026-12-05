import React from 'react';
import type { SalaryRow } from '../calculations/salaryEngine';
import type {
  IncomeTaxComputationResult,
  TaxRegimeComparison,
} from '../calculations/taxEngine';
import type {
  Form16EmployerDetails,
  StatementHeaderDetails,
} from '../context/TaxWorkspaceContext';
import { formatRupeesInWords, formatRupeesWithWords } from '../utils/numberToWords';

interface PrintableForm16Props {
  header: StatementHeaderDetails;
  form16: Form16EmployerDetails;
  rows: SalaryRow[];
  taxResult: IncomeTaxComputationResult;
  comparison: TaxRegimeComparison;
  page1Ref?: React.RefObject<HTMLDivElement | null>;
  page2Ref?: React.RefObject<HTMLDivElement | null>;
  pdfCaptureMode?: boolean;
}

function fmt(val: number): string {
  return Math.round(val).toLocaleString('en-IN');
}

function fmtDate(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

/**
 * Official 2-Page A4 Portrait Form No. 16 (Part A + Part B + Short Old/New Comparison + Verification).
 * - Exact 794px × 1156px printable frame (ratio 190mm × 277mm) preserving exact 2-page A4 setup & 1cm margins.
 * - Static template labels & descriptions: 12px
 * - Filled information / data values: 14px
 * - Employee-filled text & employee financial values: 14px BOLD
 */
export const PrintableForm16: React.FC<PrintableForm16Props> = ({
  header,
  form16,
  rows,
  taxResult,
  comparison,
  page1Ref,
  page2Ref,
  pdfCaptureMode = false,
}) => {
  const { rule, investments80C } = taxResult;
  const isNewRegime = rule.regime === 'new';

  // Quarterly TDS from monthly rows (Mar–May = Q1, Jun–Aug = Q2, Sep–Nov = Q3, Dec–Feb + Arrears = Q4)
  const q1Tds = rows.slice(0, 3).reduce((sum, r) => sum + r.it, 0);
  const q2Tds = rows.slice(3, 6).reduce((sum, r) => sum + r.it, 0);
  const q3Tds = rows.slice(6, 9).reduce((sum, r) => sum + r.it, 0);
  const q4BaseTds = rows.slice(9).reduce((sum, r) => sum + r.it, 0);
  const extraTds = Math.max(0, taxResult.advanceTaxPaid - (q1Tds + q2Tds + q3Tds + q4BaseTds));
  const q4Tds = q4BaseTds + extraTds;
  const totalQuarterlyTds = q1Tds + q2Tds + q3Tds + q4Tds;

  // Chapter VI-A Section B rows
  const extraChapterVIBGross =
    form16.sec80CCG +
    form16.sec80DD +
    form16.sec80U +
    form16.sec80DDB +
    form16.sec80E +
    form16.sec80GGA +
    form16.sec80GGC +
    form16.sec80TTA +
    form16.otherSaving;

  const secBEligibleTotal = isNewRegime
    ? 0
    : taxResult.sec24Applied +
      taxResult.sec80DApplied +
      taxResult.sec80GApplied +
      taxResult.sec80CCD1BApplied +
      extraChapterVIBGross;

  const aggregateChapterVIA = isNewRegime
    ? 0
    : investments80C.eligible80CCE + secBEligibleTotal;

  // Selected regime total tax payable (Old Regime tax when Old is selected, New Regime tax when New is selected)
  const selectedRegimeTaxPayable = Math.max(
    0,
    Math.round(taxResult.taxWithCess + taxResult.interestUs234C),
  );

  const netBalanceAfter19 =
    selectedRegimeTaxPayable -
    totalQuarterlyTds -
    form16.reliefUs89 -
    form16.taxPaidByEmployer192_1A;

  const oldReg = comparison.oldRegime;
  const newReg = comparison.newRegime;

  // Inner A4 printable frame (190mm × 277mm -> 794px × 1156px) — unchanged page setup & layout
  const a4SheetClass =
    'bg-white text-black w-[794px] min-h-[1156px] print:w-full print:min-h-[277mm] flex flex-col';

  const a4SheetStyle: React.CSSProperties = {
    width: '794px',
    minHeight: '1156px',
  };

  const screenCardWrap = (extraClass = '') =>
    pdfCaptureMode
      ? ''
      : `bg-white border border-slate-300 rounded-xl shadow-sm p-4 sm:p-5 print:border-0 print:rounded-none print:shadow-none print:p-0 mx-auto w-fit max-w-full overflow-x-auto ${extraClass}`;

  const page1Content = (
    <div ref={page1Ref} className={a4SheetClass} style={a4SheetStyle}>
      {/* Title */}
      <div className="text-center pb-1">
        <h2 className="text-[15px] font-bold tracking-wider uppercase leading-tight">
          FORM NO. 16
        </h2>
        <p className="text-[12px] font-semibold leading-tight">[See rule 31(1)(a)]</p>
      </div>

      {/* PART A Table */}
      <table className="w-full border-collapse border border-slate-900 text-[12px] leading-[1.12]">
        <thead>
          <tr>
            <th
              colSpan={4}
              className="border border-slate-900 bg-[#2B6CB0] text-white py-[2px] text-center font-bold tracking-wider text-[12px]"
            >
              PART A
            </th>
          </tr>
          <tr>
            <th
              colSpan={4}
              className="border border-slate-900 bg-sky-100 text-[#9B2C2C] py-[2px] px-2 text-center font-bold text-[12px]"
            >
              Certificate under section 203 of the Income-tax Act, 1961 for tax deducted at source
              on salary
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td colSpan={2} className="border border-slate-800 px-2 py-[2px] font-semibold text-[12px]">
              Certificate No. :{' '}
              <span className="font-mono-tabular font-bold text-black text-[14px]">
                {form16.certificateNo || '—'}
              </span>
            </td>
            <td colSpan={2} className="border border-slate-800 px-2 py-[2px] font-semibold text-[12px]">
              Last updated on :{' '}
              <span className="font-mono-tabular font-bold text-black text-[14px]">
                {fmtDate(form16.lastUpdatedOn) || '—'}
              </span>
            </td>
          </tr>
          <tr>
            <td
              colSpan={2}
              className="border border-slate-800 px-2 py-[1.5px] font-semibold bg-slate-50 text-[12px]"
            >
              Name and address of the Employer
            </td>
            <td
              colSpan={2}
              className="border border-slate-800 px-2 py-[1.5px] font-semibold bg-slate-50 text-[12px]"
            >
              Name and address of the Employee
            </td>
          </tr>
          <tr className="bg-amber-50/70 uppercase">
            <td colSpan={2} className="border border-slate-800 px-2 py-[2.5px] text-[14px] font-bold text-black">
              {form16.employerName || '—'}
            </td>
            <td colSpan={2} className="border border-slate-800 px-2 py-[2.5px] text-[14px] font-bold text-black">
              <strong>{header.name || '—'}</strong>
              {header.designation ? <strong>{`, ${header.designation}`}</strong> : ''}
              {header.workPlace ? <strong>{` (${header.workPlace})`}</strong> : ''}
            </td>
          </tr>
          <tr className="bg-slate-50 font-semibold text-[12px]">
            <td className="border border-slate-800 px-2 py-[1.5px] w-[24%]">
              PAN / Aadhaar of Deductor
            </td>
            <td className="border border-slate-800 px-2 py-[1.5px] w-[26%]">TAN of the Deductor</td>
            <td className="border border-slate-800 px-2 py-[1.5px] w-[25%]">
              PAN / Aadhaar of Employee
            </td>
            <td className="border border-slate-800 px-2 py-[1.5px] w-[25%]">
              Employee Ref. No. (KGID)
            </td>
          </tr>
          <tr className="bg-amber-50/60 font-mono-tabular">
            <td className="border border-slate-800 px-2 py-[2px] text-[14px] font-bold text-black">
              <strong>{form16.deductorPan || '—'}</strong>
            </td>
            <td className="border border-slate-800 px-2 py-[2px] text-[14px] font-bold text-black">
              <strong>{form16.deductorTan || '—'}</strong>
            </td>
            <td className="border border-slate-800 px-2 py-[2px] text-[14px] font-bold text-black">
              <strong>{header.panCard ? header.panCard.toUpperCase() : '—'}</strong>
            </td>
            <td className="border border-slate-800 px-2 py-[2px] text-[14px] font-bold text-black">
              <strong>{header.kgidNo || '—'}</strong>
            </td>
          </tr>
          <tr>
            <td rowSpan={2} className="border border-slate-800 px-2 py-[2px] align-top">
              <p className="font-semibold text-[12px]">Address</p>
              <p className="mt-0.5 text-[14px] font-bold text-black leading-[1.15]">
                {form16.employerAddress || '—'}
              </p>
              {form16.employerPincode && (
                <p className="mt-0.5 text-[12px] font-semibold">
                  Pincode : <strong className="font-mono-tabular text-[14px] font-bold text-black">{form16.employerPincode}</strong>
                </p>
              )}
            </td>
            <td rowSpan={2} className="border border-slate-800 px-2 py-[2px] align-top">
              <p className="font-semibold text-[12px]">Assessment Year</p>
              <p className="font-mono-tabular font-bold text-black text-[14px] mt-0.5">
                <strong>{rule.assessmentYear}</strong>
              </p>
              <p className="text-[12px] text-slate-700 mt-0.5">
                FY : <strong className="font-mono-tabular font-bold text-black">{rule.financialYear}</strong>
              </p>
            </td>
            <td
              colSpan={2}
              className="border border-slate-800 px-2 py-[1.5px] font-semibold bg-slate-50 text-[12px]"
            >
              Period with the Employer
            </td>
          </tr>
          <tr>
            <td className="border border-slate-800 px-2 py-[2px] bg-amber-50/50">
              <span className="font-semibold block text-[12px] text-slate-600">From</span>
              <strong className="font-mono-tabular font-bold text-black text-[14px]">{form16.periodFrom}</strong>
            </td>
            <td className="border border-slate-800 px-2 py-[2px] bg-amber-50/50">
              <span className="font-semibold block text-[12px] text-slate-600">To</span>
              <strong className="font-mono-tabular font-bold text-black text-[14px]">{form16.periodTo}</strong>
            </td>
          </tr>
        </tbody>
      </table>

      {/* Quarterly Summary Table */}
      <table className="w-full border-collapse border border-t-0 border-slate-900 text-[12px] leading-[1.12]">
        <thead>
          <tr>
            <th
              colSpan={5}
              className="border border-slate-800 px-2 py-[2px] text-left bg-slate-50 font-bold text-[12px]"
            >
              Summary of amount paid/credited and tax deducted at source thereon in respect of the
              employee
            </th>
          </tr>
          <tr className="bg-slate-100 font-semibold text-[12px]">
            <th className="border border-slate-800 px-2 py-[2px] text-left w-[15%]">Quarter(s)</th>
            <th className="border border-slate-800 px-2 py-[2px] text-left w-[31%]">
              Receipt Numbers of original quarterly TDS statements u/s 200(3)
            </th>
            <th className="border border-slate-800 px-2 py-[2px] text-right w-[18%]">
              Amount paid/credited (Rs.)
            </th>
            <th className="border border-slate-800 px-2 py-[2px] text-right w-[18%]">
              Tax deducted (Rs.)
            </th>
            <th className="border border-slate-800 px-2 py-[2px] text-right w-[18%]">
              Deposited / remitted (Rs.)
            </th>
          </tr>
        </thead>
        <tbody className="font-mono-tabular">
          {[
            { q: 'Quarter 1', receipt: form16.q1Receipt, amt: q1Tds },
            { q: 'Quarter 2', receipt: form16.q2Receipt, amt: q2Tds },
            { q: 'Quarter 3', receipt: form16.q3Receipt, amt: q3Tds },
            { q: 'Quarter 4', receipt: form16.q4Receipt, amt: q4Tds },
          ].map((item) => (
            <tr key={item.q}>
              <td className="border border-slate-800 px-2 py-[1.5px] font-sans text-[12px]">
                {item.q}
              </td>
              <td className="border border-slate-800 px-2 py-[1.5px] text-[14px] font-bold">
                {item.receipt || ''}
              </td>
              <td className="border border-slate-800 px-2 py-[1.5px] text-right text-[14px] font-bold">
                {fmt(item.amt)}
              </td>
              <td className="border border-slate-800 px-2 py-[1.5px] text-right text-[14px] font-bold">
                {fmt(item.amt)}
              </td>
              <td className="border border-slate-800 px-2 py-[1.5px] text-right text-[14px] font-bold">
                {fmt(item.amt)}
              </td>
            </tr>
          ))}
          <tr className="font-bold bg-slate-50">
            <td colSpan={2} className="border border-slate-800 px-2 py-[2px] font-sans text-[12px]">
              Total (Rs.)
            </td>
            <td className="border border-slate-800 px-2 py-[2px] text-right text-[14px] font-bold">
              {fmt(totalQuarterlyTds)}
            </td>
            <td className="border border-slate-800 px-2 py-[2px] text-right text-[14px] font-bold">
              {fmt(totalQuarterlyTds)}
            </td>
            <td className="border border-slate-800 px-2 py-[2px] text-right text-[14px] font-bold">
              {fmt(totalQuarterlyTds)}
            </td>
          </tr>
        </tbody>
      </table>

      {/* PART B Table — stretches cleanly via flex-1 so rows fill remaining height to bottom 1cm margin */}
      <div className="flex-1 flex flex-col">
        <table className="w-full h-full border-collapse border border-t-0 border-slate-900 text-[12px] leading-[1.12]">
          <thead>
            <tr>
              <th
                colSpan={5}
                className="border border-slate-900 bg-[#2B6CB0] text-white py-[2px] text-center font-bold tracking-wider text-[12px]"
              >
                PART B
              </th>
            </tr>
            <tr>
              <th
                colSpan={5}
                className="border border-slate-800 px-2 py-[2px] text-left bg-slate-50 font-bold text-[12px]"
              >
                Details of Salary paid and any other income and tax deducted (
                {isNewRegime ? 'New Tax Regime u/s 115BAC' : 'Old Tax Regime'})
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td
                rowSpan={4}
                className="border border-slate-800 px-1.5 py-[1.5px] text-center font-bold w-[4%] text-[12px]"
              >
                1
              </td>
              <td className="border border-slate-800 px-1.5 py-[1.5px] w-[5%] text-center text-[12px]">
                a
              </td>
              <td className="border border-slate-800 px-2 py-[1.5px] text-[12px]">
                Gross Salary as per provisions contained in sec. 17(1)
              </td>
              <td className="border border-slate-800 px-2 py-[1.5px] text-right font-mono-tabular font-bold text-[14px] bg-amber-100/80 w-[16%]">
                {fmt(taxResult.salaryAsPerForm16)}
              </td>
              <td className="border border-slate-800 px-2 py-[1.5px] w-[16%]" />
            </tr>
            <tr>
              <td className="border border-slate-800 px-1.5 py-[1.5px] text-center text-[12px]">
                b
              </td>
              <td className="border border-slate-800 px-2 py-[1.5px] text-[12px]">
                Value of perquisites u/s 17(2) (as per Form No. 12BA)
              </td>
              <td className="border border-slate-800 px-2 py-[1.5px] text-right font-mono-tabular font-bold text-[14px]">
                0
              </td>
              <td className="border border-slate-800 px-2 py-[1.5px]" />
            </tr>
            <tr>
              <td className="border border-slate-800 px-1.5 py-[1.5px] text-center text-[12px]">
                c
              </td>
              <td className="border border-slate-800 px-2 py-[1.5px] text-[12px]">
                Profits in lieu of salary u/s 17(3) (as per Form No. 12BA)
              </td>
              <td className="border border-slate-800 px-2 py-[1.5px] text-right font-mono-tabular font-bold text-[14px]">
                0
              </td>
              <td className="border border-slate-800 px-2 py-[1.5px]" />
            </tr>
            <tr className="font-bold">
              <td className="border border-slate-800 px-1.5 py-[1.5px] text-center text-[12px]">
                d
              </td>
              <td className="border border-slate-800 px-2 py-[1.5px] text-[12px]">Total</td>
              <td className="border border-slate-800 px-2 py-[1.5px]" />
              <td className="border border-slate-800 px-2 py-[1.5px] text-right font-mono-tabular font-bold text-[14px] bg-amber-100/80">
                {fmt(taxResult.salaryAsPerForm16)}
              </td>
            </tr>

            {/* Item 2: Exemptions u/s 10 + Standard Deduction */}
            <tr>
              <td
                rowSpan={4}
                className="border border-slate-800 px-1.5 py-[1.5px] text-center font-bold text-[12px]"
              >
                2
              </td>
              <td colSpan={2} className="border border-slate-800 px-2 py-[1.5px] font-semibold text-[12px]">
                Less: Allowance exempt u/s 10 &amp; Standard Deduction u/s 16(ia)
              </td>
              <td className="border border-slate-800 px-2 py-[1.5px] text-center font-semibold text-[12px]">
                Rs.
              </td>
              <td className="border border-slate-800 px-2 py-[1.5px]" />
            </tr>
            <tr>
              <td colSpan={2} className="border border-slate-800 px-2 py-[1.5px] text-[12px]">
                H.R.A / Exemptions u/s 10 (incl. PH)
              </td>
              <td className="border border-slate-800 px-2 py-[1.5px] text-right font-mono-tabular font-bold text-[14px]">
                {fmt(taxResult.exemptionsUs10Applied + taxResult.phExemptionApplied)}
              </td>
              <td className="border border-slate-800 px-2 py-[1.5px]" />
            </tr>
            <tr>
              <td colSpan={2} className="border border-slate-800 px-2 py-[1.5px] text-[12px]">
                Standard Deduction u/s 16(ia)
              </td>
              <td className="border border-slate-800 px-2 py-[1.5px] text-right font-mono-tabular font-bold text-[14px]">
                {fmt(taxResult.standardDeductionApplied)}
              </td>
              <td className="border border-slate-800 px-2 py-[1.5px]" />
            </tr>
            <tr className="font-semibold">
              <td colSpan={2} className="border border-slate-800 px-2 py-[1.5px] text-[12px]">
                Total (Exemptions + Std. Ded.)
              </td>
              <td className="border border-slate-800 px-2 py-[1.5px] text-right font-mono-tabular font-bold text-[14px]">
                {fmt(
                  taxResult.exemptionsUs10Applied +
                    taxResult.phExemptionApplied +
                    taxResult.standardDeductionApplied,
                )}
              </td>
              <td className="border border-slate-800 px-2 py-[1.5px]" />
            </tr>

            {/* Item 3: Balance (1-2) */}
            <tr className="bg-emerald-100/80 font-bold">
              <td className="border border-slate-800 px-1.5 py-[2px] text-center text-[12px]">3</td>
              <td colSpan={3} className="border border-slate-800 px-2 py-[2px] text-[12px]">
                Balance (1-2)
              </td>
              <td className="border border-slate-800 px-2 py-[2px] text-right font-mono-tabular font-bold text-[14px]">
                {fmt(
                  Math.max(
                    0,
                    taxResult.salaryAsPerForm16 -
                      taxResult.exemptionsUs10Applied -
                      taxResult.phExemptionApplied -
                      taxResult.standardDeductionApplied,
                  ),
                )}
              </td>
            </tr>

            {/* Item 4 & 5: Entertainment Allowance & PT */}
            <tr>
              <td
                rowSpan={2}
                className="border border-slate-800 px-1.5 py-[1.5px] text-center font-bold text-[12px]"
              >
                4
              </td>
              <td className="border border-slate-800 px-1.5 py-[1.5px] text-center text-[12px]">
                a
              </td>
              <td className="border border-slate-800 px-2 py-[1.5px] text-[12px]">
                Entertainment allowance
              </td>
              <td className="border border-slate-800 px-2 py-[1.5px] text-right font-mono-tabular font-bold text-[14px] bg-amber-50">
                {fmt(isNewRegime ? 0 : form16.entertainmentAllowance)}
              </td>
              <td className="border border-slate-800 px-2 py-[1.5px]" />
            </tr>
            <tr>
              <td className="border border-slate-800 px-1.5 py-[1.5px] text-center text-[12px]">
                b
              </td>
              <td className="border border-slate-800 px-2 py-[1.5px] text-[12px]">
                Tax on employment (PT)
              </td>
              <td className="border border-slate-800 px-2 py-[1.5px] text-right font-mono-tabular font-bold text-[14px] bg-amber-50">
                {fmt(taxResult.ptDeductionApplied)}
              </td>
              <td className="border border-slate-800 px-2 py-[1.5px]" />
            </tr>
            <tr className="font-semibold">
              <td className="border border-slate-800 px-1.5 py-[1.5px] text-center font-bold text-[12px]">
                5
              </td>
              <td colSpan={3} className="border border-slate-800 px-2 py-[1.5px] text-[12px]">
                Aggregate of 4(a) and (b)
              </td>
              <td className="border border-slate-800 px-2 py-[1.5px] text-right font-mono-tabular font-bold text-[14px] bg-amber-50">
                {fmt(
                  taxResult.ptDeductionApplied + (isNewRegime ? 0 : form16.entertainmentAllowance),
                )}
              </td>
            </tr>

            {/* Item 6 */}
            <tr className="font-bold">
              <td className="border border-slate-800 px-1.5 py-[2px] text-center text-[12px]">6</td>
              <td colSpan={3} className="border border-slate-800 px-2 py-[2px] text-[12px]">
                Income chargeable under the head &lsquo;Salaries&rsquo; (3-5)
              </td>
              <td className="border border-slate-800 px-2 py-[2px] text-right font-mono-tabular font-bold text-[14px]">
                {fmt(taxResult.incomeChargeableUnderSalaries)}
              </td>
            </tr>

            {/* Item 7: Other Income */}
            <tr>
              <td
                rowSpan={4}
                className="border border-slate-800 px-1.5 py-[1.5px] text-center font-bold text-[12px]"
              >
                7
              </td>
              <td colSpan={2} className="border border-slate-800 px-2 py-[1.5px] text-[12px]">
                Income from pension and family pension
              </td>
              <td className="border border-slate-800 px-2 py-[1.5px] text-right font-mono-tabular font-bold text-[14px] bg-amber-50">
                {fmt(taxResult.pensionIncome)}
              </td>
              <td
                rowSpan={4}
                className="border border-slate-800 px-2 py-[1.5px] text-right font-mono-tabular align-middle font-bold text-[14px]"
              >
                {fmt(taxResult.otherIncome)}
              </td>
            </tr>
            <tr>
              <td colSpan={2} className="border border-slate-800 px-2 py-[1.5px] text-[12px]">
                Income from bank interest
              </td>
              <td className="border border-slate-800 px-2 py-[1.5px] text-right font-mono-tabular font-bold text-[14px] bg-amber-50">
                {fmt(form16.bankInterest)}
              </td>
            </tr>
            <tr>
              <td colSpan={2} className="border border-slate-800 px-2 py-[1.5px] text-[12px]">
                Income from house property / other sources
              </td>
              <td className="border border-slate-800 px-2 py-[1.5px] text-right font-mono-tabular font-bold text-[14px] bg-amber-50">
                {fmt(taxResult.otherIncome)}
              </td>
            </tr>
            <tr>
              <td colSpan={2} className="border border-slate-800 px-2 py-[1.5px] text-[12px]">
                Income from other than bank saving interest
              </td>
              <td className="border border-slate-800 px-2 py-[1.5px] text-right font-mono-tabular font-bold text-[14px] bg-amber-50">
                {fmt(form16.otherThanSavingInterest)}
              </td>
            </tr>

            {/* Item 8: Gross Total Income */}
            <tr className="bg-emerald-100/80 font-bold">
              <td className="border border-slate-800 px-1.5 py-[2px] text-center text-[12px]">8</td>
              <td colSpan={3} className="border border-slate-800 px-2 py-[2px] text-[12px]">
                Gross total income (6+7)
              </td>
              <td className="border border-slate-800 px-2 py-[2px] text-right font-mono-tabular font-bold text-[14px]">
                {fmt(taxResult.grossTotalIncome)}
              </td>
            </tr>

            {/* Item 9(A): Section 80C Details */}
            <tr className="bg-slate-50 font-semibold text-[12px]">
              <td
                rowSpan={13}
                className="border border-slate-800 px-1.5 py-[1.5px] text-center font-bold"
              >
                9
              </td>
              <td colSpan={2} className="border border-slate-800 px-2 py-[1.5px]">
                Deductions under Chapter VI-A — (A) sections 80C, 80CCC &amp; 80CCD
              </td>
              <td className="border border-slate-800 px-2 py-[1.5px] text-right">
                Gross Amt (Rs.)
              </td>
              <td className="border border-slate-800 px-2 py-[1.5px] text-right">
                Deductible Amt
              </td>
            </tr>
            {[
              ['(i)', 'EGIS / GIS', investments80C.gis],
              ['(ii)', 'LIC', investments80C.lic],
              ['(iii)', 'KGID', investments80C.kgid],
              ['(iv)', 'GPF', investments80C.gpf],
              ['(v)', 'Housing Loan Principal', investments80C.houseLoanPrincipal],
              ['(vi)', 'PLI', investments80C.pli],
              ['(vii)', 'Tuition Fee', investments80C.tuitionFee],
              ['(viii)', 'NSC', investments80C.nsc],
              ['(ix)', 'Other Insurance / Others', investments80C.otherInsurance],
              ['(x)', 'Section 80CCD(1) (NPS)', investments80C.nps],
              ['(xi)', 'PPF & Other', investments80C.ppfAndOther],
              ['(xii)', 'LIC By Hand', investments80C.licByHand],
            ].map(([idx, lbl, amount]) => (
              <tr key={idx as string}>
                <td className="border border-slate-800 px-1.5 py-[1.5px] text-center text-[12px]">
                  {idx}
                </td>
                <td className="border border-slate-800 px-2 py-[1.5px] text-[12px]">{lbl}</td>
                <td className="border border-slate-800 px-2 py-[1.5px] text-right font-mono-tabular font-bold text-[14px] bg-amber-50/70">
                  {fmt(amount as number)}
                </td>
                <td className="border border-slate-800 px-2 py-[1.5px] text-right font-mono-tabular font-bold text-[14px]">
                  {isNewRegime ? '0' : fmt(amount as number)}
                </td>
              </tr>
            ))}

            {/* Item 10 */}
            <tr className="bg-emerald-100/80 font-bold">
              <td className="border border-slate-800 px-1.5 py-[2px] text-center text-[12px]">10</td>
              <td colSpan={2} className="border border-slate-800 px-2 py-[2px] text-[12px]">
                Deductible U/s 80C, 80CCC &amp; 80CCD (Max ₹ 1.5 lakh)
              </td>
              <td className="border border-slate-800 px-2 py-[2px] text-right font-mono-tabular font-bold text-[14px]">
                {fmt(investments80C.grossTotal80C)}
              </td>
              <td className="border border-slate-800 px-2 py-[2px] text-right font-mono-tabular font-bold text-[14px]">
                {fmt(investments80C.eligible80CCE)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Page 1 Footer */}
      <div className="pt-1 flex items-center justify-between text-[12px] text-slate-600">
        <span>
          Tax Calculator by S R Angadi · Form No. 16 (AY {rule.assessmentYear})
        </span>
        <span className="font-semibold text-slate-700">Page 1 of 2</span>
      </div>
    </div>
  );

  const page2Content = (
    <div ref={page2Ref} className={a4SheetClass} style={a4SheetStyle}>
      {/* 9(B) Other Sections under Chapter VI-A & Items 11–20 */}
      <table className="w-full border-collapse border border-slate-900 text-[12px] leading-[1.14]">
        <thead>
          <tr className="bg-slate-100 font-bold text-[12px]">
            <th colSpan={2} className="border border-slate-800 px-2 py-[2.5px] text-left">
              (B) Other sections (e.g. 80E, 80G, 80TTA, etc.) under Chapter VI-A
            </th>
            <th className="border border-slate-800 px-2 py-[2.5px] text-right w-[13%]">Gross Amt</th>
            <th className="border border-slate-800 px-2 py-[2.5px] text-right w-[14%]">
              Qualifying Amt
            </th>
            <th className="border border-slate-800 px-2 py-[2.5px] text-right w-[15%]">
              Deductible Amt
            </th>
          </tr>
        </thead>
        <tbody>
          {[
            [
              '(a)',
              'u/s 24 : Interest on loan for residential property (Max Rs. 2 Lakh)',
              oldReg.sec24Applied,
              taxResult.sec24Applied,
            ],
            [
              '(b)',
              'u/s 80CCG : Equity saving scheme (Max Rs. 25,000)',
              form16.sec80CCG,
              isNewRegime ? 0 : form16.sec80CCG,
            ],
            [
              '(c)',
              'u/s 80D : Medical Insurance Premia (Self/Family/Parents)',
              oldReg.sec80DApplied,
              taxResult.sec80DApplied,
            ],
            [
              '(d)',
              'u/s 80DD : Medical treatment of handicapped dependent',
              form16.sec80DD,
              isNewRegime ? 0 : form16.sec80DD,
            ],
            [
              '(e)',
              'u/s 80U : Person with disability (Rs 75,000 / Rs 1,25,000)',
              form16.sec80U,
              isNewRegime ? 0 : form16.sec80U,
            ],
            [
              '(f)',
              'u/s 80DDB : Medical treatment of specified diseases',
              form16.sec80DDB,
              isNewRegime ? 0 : form16.sec80DDB,
            ],
            [
              '(g)',
              'u/s 80E : Interest on education loan repayment',
              form16.sec80E,
              isNewRegime ? 0 : form16.sec80E,
            ],
            [
              '(h)',
              'u/s 80G : Donations (50% or 100%)',
              oldReg.sec80GApplied,
              taxResult.sec80GApplied,
            ],
            [
              '(i)',
              'u/s 80GGA : Donations for scientific research etc.',
              form16.sec80GGA,
              isNewRegime ? 0 : form16.sec80GGA,
            ],
            [
              '(j)',
              'u/s 80GGC : Contribution to political party / electoral trust',
              form16.sec80GGC,
              isNewRegime ? 0 : form16.sec80GGC,
            ],
            [
              '(k)',
              'u/s 80TTA : Interest on savings bank account (up to Rs 10,000)',
              form16.sec80TTA,
              isNewRegime ? 0 : form16.sec80TTA,
            ],
            ['(l)', 'Other Savings', form16.otherSaving, isNewRegime ? 0 : form16.otherSaving],
            [
              '(m)',
              'Additional Deduction of Rs. 50,000/- U/s 80CCD(1B)',
              oldReg.sec80CCD1BApplied,
              taxResult.sec80CCD1BApplied,
            ],
          ].map(([code, desc, grossAmt, dedAmt]) => (
            <tr key={code as string}>
              <td className="border border-slate-800 px-1.5 py-[2px] text-center w-[5%] text-[12px]">
                {code}
              </td>
              <td className="border border-slate-800 px-2 py-[2px] text-[12px]">{desc}</td>
              <td className="border border-slate-800 px-2 py-[2px] text-right font-mono-tabular font-bold text-[14px]">
                {fmt(grossAmt as number)}
              </td>
              <td className="border border-slate-800 px-2 py-[2px] text-right font-mono-tabular font-bold text-[14px]">
                {fmt(grossAmt as number)}
              </td>
              <td className="border border-slate-800 px-2 py-[2px] text-right font-mono-tabular font-bold text-[14px]">
                {fmt(dedAmt as number)}
              </td>
            </tr>
          ))}

          <tr className="bg-slate-50 font-bold">
            <td colSpan={4} className="border border-slate-800 px-2 py-[2.5px] text-[12px]">
              Aggregate of deductible amount under Chapter VI-A
            </td>
            <td className="border border-slate-800 px-2 py-[2.5px] text-right font-mono-tabular font-bold text-[14px]">
              {fmt(aggregateChapterVIA)}
            </td>
          </tr>

          {/* Items 11 - 20 */}
          <tr className="bg-amber-50 font-bold">
            <td className="border border-slate-800 px-1.5 py-[2px] text-center text-[12px]">11</td>
            <td colSpan={3} className="border border-slate-800 px-2 py-[2px] text-[12px]">
              Total Income (8-10)
            </td>
            <td className="border border-slate-800 px-2 py-[2px] text-right font-mono-tabular font-bold text-[14px]">
              {fmt(taxResult.taxableTotalIncome)}
            </td>
          </tr>
          <tr>
            <td className="border border-slate-800 px-1.5 py-[2px] text-center font-bold text-[12px]">
              12
            </td>
            <td colSpan={3} className="border border-slate-800 px-2 py-[2px] text-[12px]">
              Tax on total income
            </td>
            <td className="border border-slate-800 px-2 py-[2px] text-right font-mono-tabular font-bold text-[14px]">
              {fmt(taxResult.taxBeforeRebate)}
            </td>
          </tr>
          <tr>
            <td className="border border-slate-800 px-1.5 py-[2px] text-center font-bold text-[12px]">
              13
            </td>
            <td colSpan={3} className="border border-slate-800 px-2 py-[2px] text-[12px]">
              Tax after rebate (u/s 87A Rebate: Rs.{' '}
              <span className="font-mono-tabular font-bold text-[14px]">
                {fmt(taxResult.rebate87A)}
              </span>
              )
            </td>
            <td className="border border-slate-800 px-2 py-[2px] text-right font-mono-tabular font-bold text-[14px]">
              {fmt(taxResult.taxAfterRebate)}
            </td>
          </tr>
          <tr>
            <td className="border border-slate-800 px-1.5 py-[2px] text-center font-bold text-[12px]">
              14
            </td>
            <td colSpan={3} className="border border-slate-800 px-2 py-[2px] text-[12px]">
              Surcharge (on tax computed at S.No. 13)
            </td>
            <td className="border border-slate-800 px-2 py-[2px] text-right font-mono-tabular font-bold text-[14px]">
              0
            </td>
          </tr>
          <tr>
            <td className="border border-slate-800 px-1.5 py-[2px] text-center font-bold text-[12px]">
              15
            </td>
            <td colSpan={3} className="border border-slate-800 px-2 py-[2px] text-[12px]">
              Health and education cess @ 4% on (S.No. 13 + S.No. 14)
            </td>
            <td className="border border-slate-800 px-2 py-[2px] text-right font-mono-tabular font-bold text-[14px] bg-amber-50">
              {fmt(taxResult.healthAndEducationCess)}
            </td>
          </tr>
          <tr className="font-bold">
            <td className="border border-slate-800 px-1.5 py-[2px] text-center text-[12px]">16</td>
            <td colSpan={3} className="border border-slate-800 px-2 py-[2px] text-[12px]">
              Tax payable (13+14+15)
            </td>
            <td className="border border-slate-800 px-2 py-[2px] text-right font-mono-tabular font-bold text-[14px] bg-amber-100/70">
              {fmt(taxResult.taxWithCess)}
            </td>
          </tr>
          <tr>
            <td className="border border-slate-800 px-1.5 py-[2px] text-center font-bold text-[12px]">
              17
            </td>
            <td colSpan={3} className="border border-slate-800 px-2 py-[2px] text-[12px]">
              Interest u/s 234C
            </td>
            <td className="border border-slate-800 px-2 py-[2px] text-right font-mono-tabular font-bold text-[14px]">
              {fmt(taxResult.interestUs234C)}
            </td>
          </tr>
          <tr className="font-bold">
            <td className="border border-slate-800 px-1.5 py-[2.5px] text-center text-[12px]">18</td>
            <td colSpan={3} className="border border-slate-800 px-2 py-[2.5px] text-[12px]">
              Tax payable (16+17){' '}
              <span className="font-bold text-[12px] text-slate-900">
                {formatRupeesInWords(selectedRegimeTaxPayable)}
              </span>
            </td>
            <td className="border border-slate-800 px-2 py-[2.5px] text-right font-mono-tabular font-bold text-[14px] bg-amber-100/70">
              {fmt(selectedRegimeTaxPayable)}
            </td>
          </tr>
          <tr>
            <td
              rowSpan={3}
              className="border border-slate-800 px-1.5 py-[2px] text-center font-bold text-[12px]"
            >
              19
            </td>
            <td colSpan={3} className="border border-slate-800 px-2 py-[2px] text-[12px]">
              Less: (a) Tax deducted at source u/s 192(1)
            </td>
            <td className="border border-slate-800 px-2 py-[2px] text-right font-mono-tabular font-bold text-[14px]">
              {fmt(totalQuarterlyTds)}
            </td>
          </tr>
          <tr>
            <td colSpan={3} className="border border-slate-800 px-2 py-[2px] text-[12px]">
              Less: (b) Relief under section 89 (attach details)
            </td>
            <td className="border border-slate-800 px-2 py-[2px] text-right font-mono-tabular font-bold text-[14px]">
              {fmt(form16.reliefUs89)}
            </td>
          </tr>
          <tr>
            <td colSpan={3} className="border border-slate-800 px-2 py-[2px] text-[12px]">
              Less: (c) Tax paid by employer on behalf of employee u/s 192(1A)
            </td>
            <td className="border border-slate-800 px-2 py-[2px] text-right font-mono-tabular font-bold text-[14px]">
              {fmt(form16.taxPaidByEmployer192_1A)}
            </td>
          </tr>
          <tr className="bg-amber-200 font-bold">
            <td className="border border-slate-900 px-1.5 py-[3px] text-center text-[12px]">20</td>
            <td colSpan={3} className="border border-slate-900 px-2 py-[3px] text-[12px]">
              <span>
                {netBalanceAfter19 < 0
                  ? 'Tax Refundable Balance :'
                  : netBalanceAfter19 === 0
                    ? 'Tax Nil Balance :'
                    : 'Tax Balance Payable :'}
              </span>{' '}
              <span className="font-bold text-[12px] text-slate-950">
                {formatRupeesWithWords(Math.abs(netBalanceAfter19))}
              </span>
            </td>
            <td className="border border-slate-900 px-2 py-[3px] text-right font-mono-tabular font-bold text-[14px]">
              {fmt(Math.abs(netBalanceAfter19))}
            </td>
          </tr>
        </tbody>
      </table>

      {/* SHORT OLD vs NEW TAX REGIME COMPARISON BOX */}
      <div className="mt-2 border border-slate-900">
        <div className="bg-slate-800 text-white px-2.5 py-[3px] text-[12px] font-bold flex items-center justify-between">
          <span>
            SHORT COMPARISON: OLD vs NEW TAX REGIME (ಹಳೆಯ ಮತ್ತು ಹೊಸ ತೆರಿಗೆ ಹೋಲಿಕೆ)
          </span>
          <span className="text-amber-300 font-mono-tabular">
            FY {rule.financialYear} / AY {rule.assessmentYear}
          </span>
        </div>
        <table className="w-full border-collapse text-[12px] leading-[1.14]">
          <thead>
            <tr className="bg-slate-100 font-bold text-[12px]">
              <th className="border-r border-b border-slate-700 px-2 py-[2.5px] text-left">
                Summary Item
              </th>
              <th
                className={`border-r border-b border-slate-700 px-2 py-[2.5px] text-right w-[22%] ${
                  !isNewRegime ? 'bg-amber-100' : ''
                }`}
              >
                Old Regime {!isNewRegime ? '(Opted)' : ''}
              </th>
              <th
                className={`border-b border-slate-700 px-2 py-[2.5px] text-right w-[22%] ${
                  isNewRegime ? 'bg-amber-100' : ''
                }`}
              >
                New Regime {isNewRegime ? '(Opted)' : ''}
              </th>
            </tr>
          </thead>
          <tbody className="font-mono-tabular">
            <tr>
              <td className="border-r border-b border-slate-300 px-2 py-[2px] font-sans text-[12px]">
                Gross Salary + Other Income
              </td>
              <td className="border-r border-b border-slate-300 px-2 py-[2px] text-right text-[14px] font-bold">
                {fmt(oldReg.salaryAsPerForm16 + oldReg.pensionIncome + oldReg.otherIncome)}
              </td>
              <td className="border-b border-slate-300 px-2 py-[2px] text-right text-[14px] font-bold">
                {fmt(newReg.salaryAsPerForm16 + newReg.pensionIncome + newReg.otherIncome)}
              </td>
            </tr>
            <tr>
              <td className="border-r border-b border-slate-300 px-2 py-[2px] font-sans text-[12px]">
                Std. Deduction + Sec 10 + PT + Chapter VI-A Deductions
              </td>
              <td className="border-r border-b border-slate-300 px-2 py-[2px] text-right text-[14px] font-bold">
                {fmt(
                  oldReg.standardDeductionApplied +
                    oldReg.ptDeductionApplied +
                    oldReg.exemptionsUs10Applied +
                    oldReg.phExemptionApplied +
                    oldReg.totalChapterVIADeductions,
                )}
              </td>
              <td className="border-b border-slate-300 px-2 py-[2px] text-right text-[14px] font-bold">
                {fmt(newReg.standardDeductionApplied)}
              </td>
            </tr>
            <tr className="font-semibold bg-slate-50">
              <td className="border-r border-b border-slate-300 px-2 py-[2px] font-sans text-[12px]">
                Taxable Total Income
              </td>
              <td className="border-r border-b border-slate-300 px-2 py-[2px] text-right text-[14px] font-bold">
                {fmt(oldReg.taxableTotalIncome)}
              </td>
              <td className="border-b border-slate-300 px-2 py-[2px] text-right text-[14px] font-bold">
                {fmt(newReg.taxableTotalIncome)}
              </td>
            </tr>
            <tr className="font-bold bg-amber-50">
              <td className="border-r border-b border-slate-400 px-2 py-[2px] font-sans text-[12px]">
                Total Tax Payable (incl. Rebate 87A &amp; 4% Cess)
              </td>
              <td className="border-r border-b border-slate-400 px-2 py-[2px] text-right text-[14px] font-bold">
                {fmt(oldReg.taxWithCess)}
              </td>
              <td className="border-b border-slate-400 px-2 py-[2px] text-right text-[14px] font-bold">
                {fmt(newReg.taxWithCess)}
              </td>
            </tr>
            <tr>
              <td className="border-r border-slate-300 px-2 py-[2px] font-sans font-semibold text-[12px]">
                Balance Tax Payable (after TDS Rs.{' '}
                <span className="font-mono-tabular font-bold text-[14px]">
                  {fmt(totalQuarterlyTds)}
                </span>
                )
              </td>
              <td className="border-r border-slate-300 px-2 py-[2px] text-right text-[14px] font-bold">
                {fmt(oldReg.balanceTaxPayable)}
              </td>
              <td className="px-2 py-[2px] text-right text-[14px] font-bold">
                {fmt(newReg.balanceTaxPayable)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Official Verification Section — expands cleanly via flex-1 to fill Page 2 down to bottom 1cm margin */}
      <div className="mt-2 border border-slate-900 flex-1 flex flex-col">
        <div className="bg-emerald-700 text-white text-center font-bold py-[3px] text-[12px] tracking-wide">
          Verification ({isNewRegime ? 'New Tax Regime u/s 115BAC' : 'Old Tax Regime'})
        </div>
        <div className="p-2.5 text-[12px] leading-[1.35] flex-1 flex flex-col">
          <p className="text-justify">
            I,{' '}
            <strong className="underline text-[14px] font-bold">
              {form16.ddoOfficerName || '____________________'}
            </strong>
            , son/daughter of{' '}
            <strong className="underline text-[14px] font-bold">
              {form16.ddoFatherName || '____________________'}
            </strong>{' '}
            working in the capacity of{' '}
            <strong className="underline text-[14px] font-bold">
              {form16.ddoOfficerTitle || 'DDO / B.E.O'}
            </strong>{' '}
            (designation) do hereby certify that a sum of{' '}
            <strong className="underline text-[14px] font-bold">
              <span className="font-mono-tabular">Rs. {fmt(selectedRegimeTaxPayable)}</span>{' '}
              {formatRupeesInWords(selectedRegimeTaxPayable)}
            </strong>{' '}
            [{isNewRegime ? 'New Tax Regime' : 'Old Tax Regime'}] has been computed / deducted and
            paid to the credit of the Central Government
            {totalQuarterlyTds > 0 && totalQuarterlyTds !== selectedRegimeTaxPayable
              ? ` (TDS remitted during FY: Rs. ${fmt(totalQuarterlyTds)})`
              : ''}
            . I further certify that the information given above is true and correct based on the
            books of account, documents and other available records.
          </p>

          <div className="mt-2 border-t border-slate-300 pt-2 flex items-end justify-between gap-4 text-[12px]">
            <div className="space-y-1">
              <p>
                <strong>Place :</strong>{' '}
                <span className="text-[14px] font-bold">
                  {form16.ddoPlace || header.place || '____________'}
                </span>
              </p>
              <p>
                <strong>Date :</strong>{' '}
                <span className="font-mono-tabular text-[14px] font-bold">
                  {fmtDate(form16.ddoDate) || '____________'}
                </span>
              </p>
            </div>
            <p className="text-right">
              <strong>DESIGNATION :</strong>{' '}
              <span className="uppercase font-bold text-[14px]">
                {form16.ddoFullDesignation || form16.employerName || '____________'}
              </span>
            </p>
          </div>

          <div className="mt-auto pt-6 pb-0.5 grid grid-cols-2 border-t border-slate-400 text-center text-[12px]">
            <div className="border-r border-slate-400 pr-3 pt-2.5">
              <p className="font-semibold text-[12px]">(Signature of Employee)</p>
              <p className="font-bold uppercase mt-1 text-[14px]">
                {header.name || 'EMPLOYEE NAME'}
              </p>
            </div>
            <div className="pl-3 pt-2.5">
              <p className="font-semibold text-[12px]">
                (Signature of person responsible for deduction of tax)
              </p>
              <p className="font-bold uppercase mt-1 text-[14px]">
                Full Name : {form16.ddoOfficerName || '____________________'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Page 2 Footer */}
      <div className="pt-1 flex items-center justify-between text-[12px] text-slate-600">
        <span>
          Tax Calculator by S R Angadi · Form No. 16 (AY {rule.assessmentYear})
        </span>
        <span className="font-semibold text-slate-700">Page 2 of 2</span>
      </div>
    </div>
  );

  if (pdfCaptureMode) {
    return (
      <div className="space-y-4">
        {page1Content}
        {page2Content}
      </div>
    );
  }

  return (
    <div className="space-y-6 print:space-y-0">
      <div className={screenCardWrap()}>{page1Content}</div>
      <div className={screenCardWrap('print:break-before-page')}>{page2Content}</div>
    </div>
  );
};
