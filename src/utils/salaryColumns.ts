import type { SalaryRow, SalaryTotals } from '../calculations/salaryEngine';

export type EditableSalaryField = keyof Omit<
  SalaryRow,
  'key' | 'label' | 'isMonthlyRow' | 'grossSalary' | 'totalDed' | 'netPay'
>;

export interface SalaryColumnDef {
  field: EditableSalaryField;
  label: string;
  alwaysShow?: boolean;
}

export const INCOME_COLUMNS: SalaryColumnDef[] = [
  { field: 'basicPay', label: 'BASIC PAY', alwaysShow: true },
  { field: 'da', label: 'DA' },
  { field: 'hra', label: 'HRA' },
  { field: 'otha', label: 'OTHA' },
  { field: 'ma', label: 'MA' },
  { field: 'fpa', label: 'FPA' },
  { field: 'splPay', label: 'SPL PAY' },
];

export const DEDUCTION_COLUMNS: SalaryColumnDef[] = [
  { field: 'gis', label: 'EGIS' },
  { field: 'pt', label: 'PT' },
  { field: 'lic', label: 'LIC' },
  { field: 'nps', label: 'NPS' },
  { field: 'npsArr', label: 'NPS ARR' },
  { field: 'kgid', label: 'KGID' },
  { field: 'gpf', label: 'GPF' },
  { field: 'it', label: 'IT' },
  { field: 'rop', label: 'KGID LOAN' },
  { field: 'kass', label: 'KASS' },
  { field: 'localRecovery', label: 'Local Rec' },
  { field: 'othersDed', label: 'Others' },
];

export function getVisibleSalaryColumns(
  totals: SalaryTotals,
  hideZeroColumns: boolean,
): {
  visibleIncomeCols: SalaryColumnDef[];
  visibleDeductionCols: SalaryColumnDef[];
  showFestivalAdvance: boolean;
  hiddenCount: number;
} {
  if (!hideZeroColumns) {
    return {
      visibleIncomeCols: INCOME_COLUMNS,
      visibleDeductionCols: DEDUCTION_COLUMNS,
      showFestivalAdvance: true,
      hiddenCount: 0,
    };
  }

  const visibleIncomeCols = INCOME_COLUMNS.filter(
    (col) => col.alwaysShow || (totals[col.field] ?? 0) > 0,
  );
  const visibleDeductionCols = DEDUCTION_COLUMNS.filter(
    (col) => col.alwaysShow || (totals[col.field] ?? 0) > 0,
  );
  const showFestivalAdvance = (totals.festivalAdvance ?? 0) > 0;

  const hiddenCount =
    INCOME_COLUMNS.length -
    visibleIncomeCols.length +
    (DEDUCTION_COLUMNS.length - visibleDeductionCols.length) +
    (showFestivalAdvance ? 0 : 1);

  return {
    visibleIncomeCols,
    visibleDeductionCols,
    showFestivalAdvance,
    hiddenCount,
  };
}
