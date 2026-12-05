/**
 * Deterministic Karnataka Government Annual Salary Particulars Engine
 * Exact 16-row (Mar–Feb + DA-Arr-I, DA-Arr-II, Encashment, Other Arr) x 18-column format.
 *
 * Supports:
 * - Bi-annual Karnataka DA announcements (DA1 & DA2) with separate Announcement Month vs
 *   Taluk-wise Implemented Month and automatic DA-Arr-I & DA-Arr-II computation.
 * - HRA Slabs: Category C (7.5%), Category B (15%), Category A (20%) + Mid-year Transfer Zone Change.
 * - NPS 10% of (Basic + DA) with standard half-up rounding (<0.5 previous, >=0.5 next).
 * - Local Recoveries shown under deductions (if any).
 * - Festival Advance (FA): recovered in 10 installments (FA / 10), shown as internal recovery and NOT included in Total Deductions.
 * - EL Encashment: Component-wise split in each column (Basic/30*elDays, DA/30*elDays, HRA/30*elDays, etc. — default 15 days = half of each column),
 *   with strictly ZERO deductions.
 * - Karnataka 7th Pay Commission (G.O. FD 21 SRP 2024) automatic Basic-to-Increment resolution.
 */

import {
  lookupSeventhPayIncrement,
  SEVENTH_PAY_GO_REFERENCE,
  SEVENTH_PAY_MAX_BASIC,
  SEVENTH_PAY_MIN_BASIC,
  SEVENTH_PAY_SLABS,
  SEVENTH_PAY_STAGE_ROWS,
  SEVENTH_PAY_STAGES,
  type SeventhPayIncrementLookup,
  type SeventhPaySlab,
  type SeventhPayStageRow,
} from './seventhPayMatrix';

export {
  lookupSeventhPayIncrement,
  SEVENTH_PAY_GO_REFERENCE,
  SEVENTH_PAY_MAX_BASIC,
  SEVENTH_PAY_MIN_BASIC,
  SEVENTH_PAY_SLABS,
  SEVENTH_PAY_STAGE_ROWS,
  SEVENTH_PAY_STAGES,
  type SeventhPayIncrementLookup,
  type SeventhPaySlab,
  type SeventhPayStageRow,
};

export type SalaryMonthKey =
  | 'Mar'
  | 'Apr'
  | 'May'
  | 'Jun'
  | 'Jul'
  | 'Aug'
  | 'Sep'
  | 'Oct'
  | 'Nov'
  | 'Dec'
  | 'Jan'
  | 'Feb';

/**
 * Announcement / effective month for DA1 or DA2 relative to Financial Year (Mar-startYear..Feb-endYear).
 * Includes JanPrev & FebPrev so a January DA order (e.g. Jan-2026 effective, implemented May-2026)
 * automatically counts Jan, Feb, Mar, Apr arrears in FY 2026-27!
 */
export type DaAnnouncementMonthKey = 'none' | 'JanPrev' | 'FebPrev' | SalaryMonthKey;

/**
 * Month in which the announced DA hike is actually implemented in regular monthly salary
 * (varies from taluk to taluk in Karnataka).
 * 'after_fy' means announced during the FY and paid as arrear bill for months up to Feb without
 * entering monthly salary before Feb.
 */
export type DaImplementedMonthKey = 'none' | SalaryMonthKey | 'after_fy';

export type SpecialRowKey = 'DA-Arr-I' | 'DA-Arr-II' | 'Encashment' | 'Other Arr';

export type SalaryRowKey = SalaryMonthKey | SpecialRowKey;

export const FINANCIAL_YEAR_MONTHS: SalaryMonthKey[] = [
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
  'Jan',
  'Feb',
];

export const DA_ANNOUNCEMENT_MONTHS: Exclude<DaAnnouncementMonthKey, 'none'>[] = [
  'JanPrev',
  'FebPrev',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
  'Jan',
  'Feb',
];

/**
 * Festival Advance recovery start month can be from the previous year (PrevJun..PrevFeb)
 * so installments continuing into this FY appear strictly from March onward in the table.
 */
export type FaRecoveryStartMonthKey =
  | 'PrevJun'
  | 'PrevJul'
  | 'PrevAug'
  | 'PrevSep'
  | 'PrevOct'
  | 'PrevNov'
  | 'PrevDec'
  | 'PrevJan'
  | 'PrevFeb'
  | SalaryMonthKey;

export const FA_RECOVERY_START_MONTHS: FaRecoveryStartMonthKey[] = [
  'PrevJun',
  'PrevJul',
  'PrevAug',
  'PrevSep',
  'PrevOct',
  'PrevNov',
  'PrevDec',
  'PrevJan',
  'PrevFeb',
  ...FINANCIAL_YEAR_MONTHS,
];

export const SPECIAL_SALARY_ROWS: SpecialRowKey[] = [
  'DA-Arr-I',
  'DA-Arr-II',
  'Encashment',
  'Other Arr',
];

export interface HraSlabOption {
  category: 'C' | 'B' | 'A';
  percent: number;
  labelEn: string;
  labelKn: string;
}

export const HRA_SLABS: HraSlabOption[] = [
  {
    category: 'C',
    percent: 7.5,
    labelEn: 'Category C (7.5%)',
    labelKn: 'Category C (7.5%)',
  },
  {
    category: 'B',
    percent: 15,
    labelEn: 'Category B (15%)',
    labelKn: 'Category B (15%)',
  },
  {
    category: 'A',
    percent: 20,
    labelEn: 'Category A (20%)',
    labelKn: 'Category A (20%)',
  },
];

export interface SalaryRow {
  key: SalaryRowKey;
  label: string;
  isMonthlyRow: boolean;
  // Income columns
  basicPay: number;
  da: number;
  hra: number;
  otha: number;
  ma: number;
  fpa: number;
  splPay: number;
  grossSalary: number;
  // Deduction columns
  gis: number;
  pt: number;
  lic: number;
  nps: number;
  npsArr: number;
  kgid: number;
  gpf: number;
  it: number;
  rop: number; // Recovery of Pay / KGID Loan / Other recoveries
  kass: number; // Karnataka Arogya Sanjeevani Scheme (default Rs 350)
  localRecovery: number; // Local Recoveries (if any, included in deductions)
  othersDed: number; // Other deductions if any
  totalDed: number;
  // Internal Recovery (NOT included in totalDed)
  festivalAdvance: number; // Festival Advance installment (FA / 10), internal recovery only
  // Net Pay
  netPay: number;
}

export interface SalaryGeneratorConfig {
  startingBasicPay: number;
  incrementMonth: SalaryMonthKey | 'none';
  /**
   * Temporary manual hike amount (Rs) until user uploads the Basic-to-Increment pay matrix chart.
   */
  incrementHikeAmount: number;
  /** Previous / Starting DA % before DA1 hike */
  daPercent: number;
  /** Bi-annual DA 1 (typically January announcement) */
  da1AnnouncementMonth: DaAnnouncementMonthKey;
  da1HikePercent: number;
  da1ImplementedMonth: DaImplementedMonthKey;
  /** Bi-annual DA 2 (typically June/July announcement) */
  da2AnnouncementMonth: DaAnnouncementMonthKey;
  da2HikePercent: number;
  da2ImplementedMonth: DaImplementedMonthKey;
  /** Legacy fields kept optional for smooth session migration */
  daRevisionMonth?: SalaryMonthKey | 'none';
  revisedDaPercent?: number;
  /** Starting HRA Slab % (From Zone before any mid-year transfer) */
  hraPercent: number;
  /** Mid-year Transfer Month (if employee transferred to another HRA zone during FY) */
  transferMonth: SalaryMonthKey | 'none';
  /** New HRA Slab % (To Zone effective from transferMonth onward) */
  transferHraPercent: number;
  /** Optional new school / office / place name after transfer */
  transferNewPlace: string;
  isNpsEmployee: boolean;
  /** EL Encashment (Karnataka default: 15 days, editable; component-wise Basic/DA/HRA ÷ 30 × elDays, zero deductions) */
  elEncashmentMonth: SalaryMonthKey | 'none';
  elEncashmentDays: number;
  /** Festival Advance (internal recovery in 10 installments = faAmountTaken / 10; NOT included in Total Deductions) */
  faAmountTaken: number;
  faRecoveryStartMonth: FaRecoveryStartMonthKey;
  otha: number;
  ma: number;
  fpa: number;
  splPay: number;
  gis: number;
  pt: number;
  lic: number;
  kgid: number;
  gpf: number;
  it: number;
  rop: number;
  kass: number;
  localRecovery: number;
  othersDed: number;
}

export interface SalaryTotals {
  basicPay: number;
  da: number;
  hra: number;
  otha: number;
  ma: number;
  fpa: number;
  splPay: number;
  grossSalary: number;
  gis: number;
  pt: number;
  lic: number;
  nps: number;
  npsArr: number;
  kgid: number;
  gpf: number;
  it: number;
  rop: number;
  kass: number;
  localRecovery: number;
  othersDed: number;
  totalDed: number;
  festivalAdvance: number;
  netPay: number;
}

export interface DaArrearBreakdown {
  months: string[];
  monthCount: number;
  totalDaArrear: number;
  npsDeduction: number;
  fromPercent: number;
  toPercent: number;
}

export interface ElEncashmentBreakdown {
  monthKey: SalaryMonthKey | 'none';
  monthLabel: string;
  monthGross: number;
  monthBasic: number;
  monthDa: number;
  monthHra: number;
  elDays: number;
  basicPart: number;
  daPart: number;
  hraPart: number;
  othaPart: number;
  maPart: number;
  fpaPart: number;
  splPayPart: number;
  totalEncashment: number;
}

export interface TransferHraSummary {
  isTransferred: boolean;
  transferMonthKey: SalaryMonthKey | 'none';
  transferMonthLabel: string;
  fromPercent: number;
  toPercent: number;
  fromZoneCode: string;
  toZoneCode: string;
  fromZoneLabel: string;
  toZoneLabel: string;
  monthsInFromZone: number;
  monthsInToZone: number;
  newPlace: string;
}

export interface FaRecoverySummary {
  faAmountTaken: number;
  installmentAmount: number;
  totalInstallments: number;
  startMonthKey: FaRecoveryStartMonthKey;
  startMonthLabel: string;
  /** Number of installments already recovered before Mar-startYear (in previous FY) */
  recoveredBeforeFy: number;
  /** Number of installments falling in this FY (Mar-startYear..Feb-endYear) */
  recoveredInThisFy: number;
  /** Number of installments remaining as of Mar-startYear (10 - recoveredBeforeFy) */
  remainingAsOfMarch: number;
  /** Number of installments still remaining after Feb-endYear (carried forward to next FY) */
  remainingAfterThisFy: number;
  /** Rupee balance remaining after Feb-endYear */
  remainingAmountAfterFy: number;
  /** Rupee total recovered in this FY */
  amountInThisFy: number;
}

export function sanitizeAmount(value: number): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return Math.round(value);
}

export function roundPercent(value: number): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return Math.round(value * 100) / 100;
}

export function getDa1TotalPercent(config: Pick<SalaryGeneratorConfig, 'daPercent' | 'da1HikePercent'>): number {
  return roundPercent(Math.max(0, config.daPercent) + Math.max(0, config.da1HikePercent));
}

export function getDa2TotalPercent(
  config: Pick<SalaryGeneratorConfig, 'daPercent' | 'da1HikePercent' | 'da2HikePercent'>,
): number {
  return roundPercent(
    Math.max(0, config.daPercent) +
      Math.max(0, config.da1HikePercent) +
      Math.max(0, config.da2HikePercent),
  );
}

/**
 * Maps a DA announcement month key to a chronological index relative to Mar-startYear (index 0):
 * JanPrev = -2, FebPrev = -1, Mar = 0, ..., Dec = 9, Jan = 10, Feb = 11.
 */
export function getDaAnnouncementMonthIndex(month: DaAnnouncementMonthKey): number | null {
  if (month === 'none') return null;
  if (month === 'JanPrev') return -2;
  if (month === 'FebPrev') return -1;
  const idx = FINANCIAL_YEAR_MONTHS.indexOf(month);
  return idx >= 0 ? idx : null;
}

/**
 * Maps a DA implemented month key to a chronological index relative to Mar-startYear (index 0):
 * Mar = 0 .. Feb = 11, after_fy = 12.
 */
export function getDaImplementedMonthIndex(month: DaImplementedMonthKey): number | null {
  if (month === 'none') return null;
  if (month === 'after_fy') return 12;
  const idx = FINANCIAL_YEAR_MONTHS.indexOf(month);
  return idx >= 0 ? idx : null;
}

export function getDaMonthDisplayLabel(
  month: DaAnnouncementMonthKey | DaImplementedMonthKey,
  startYear: number,
  endYear: number,
): string {
  if (month === 'none') return 'None';
  if (month === 'after_fy') return `After Feb-${endYear} (Arrear Bill Only)`;
  if (month === 'JanPrev') return `Jan-${startYear}`;
  if (month === 'FebPrev') return `Feb-${startYear}`;
  return getMonthLabel(month, startYear, endYear);
}

/**
 * Returns the active DA % paid in regular monthly salary for a given month index (0 = Mar .. 11 = Feb),
 * respecting DA1 Implemented Month and DA2 Implemented Month (which vary by taluk).
 */
export function getActiveDaPercentForMonthIndex(
  monthIdx: number,
  config: SalaryGeneratorConfig,
): number {
  const baseDa = roundPercent(config.daPercent);
  const da1Total = getDa1TotalPercent(config);
  const da2Total = getDa2TotalPercent(config);

  const da1ImpIdx =
    config.da1HikePercent > 0 && config.da1AnnouncementMonth !== 'none'
      ? getDaImplementedMonthIndex(config.da1ImplementedMonth)
      : null;

  const da2ImpIdx =
    config.da2HikePercent > 0 && config.da2AnnouncementMonth !== 'none'
      ? getDaImplementedMonthIndex(config.da2ImplementedMonth)
      : null;

  let active = baseDa;

  if (da1ImpIdx !== null && monthIdx >= da1ImpIdx) {
    active = da1Total;
  }

  if (da2ImpIdx !== null && monthIdx >= da2ImpIdx) {
    // If DA2 is implemented on or after DA1 (or standalone), apply DA2 total
    active = da2Total;
  }

  return active;
}

/**
 * Karnataka NPS deduction rule (per user requirement):
 * 10% of (Basic Pay + DA): decimal < 0.5 takes previous integer, decimal >= 0.5 takes next integer.
 * Uses toFixed(6) normalization before Math.round to prevent IEEE-754 floating-point drift.
 */
export function calculateNpsDeduction(
  basicPay: number,
  da: number,
  isNpsEmployee: boolean,
): number {
  if (!isNpsEmployee) return 0;
  const base = Math.max(0, basicPay) + Math.max(0, da);
  if (base <= 0) return 0;
  return Math.round(Number((base * 0.1).toFixed(6)));
}

/**
 * Festival Advance monthly internal recovery installment: FA Taken / 10 (recovered over 10 installments).
 * Strictly an internal recovery — NOT included in Total Deductions.
 */
export function calculateFaInstallment(faAmountTaken: number): number {
  if (!Number.isFinite(faAmountTaken) || faAmountTaken <= 0) return 0;
  return Math.round(faAmountTaken / 10);
}

const PREV_FA_MONTH_OFFSETS: Record<
  Exclude<FaRecoveryStartMonthKey, SalaryMonthKey>,
  { offset: number; shortLabel: string; yearDelta: number }
> = {
  PrevJun: { offset: -9, shortLabel: 'Jun', yearDelta: -1 },
  PrevJul: { offset: -8, shortLabel: 'Jul', yearDelta: -1 },
  PrevAug: { offset: -7, shortLabel: 'Aug', yearDelta: -1 },
  PrevSep: { offset: -6, shortLabel: 'Sep', yearDelta: -1 },
  PrevOct: { offset: -5, shortLabel: 'Oct', yearDelta: -1 },
  PrevNov: { offset: -4, shortLabel: 'Nov', yearDelta: -1 },
  PrevDec: { offset: -3, shortLabel: 'Dec', yearDelta: -1 },
  PrevJan: { offset: -2, shortLabel: 'Jan', yearDelta: 0 },
  PrevFeb: { offset: -1, shortLabel: 'Feb', yearDelta: 0 },
};

/**
 * Chronological offset of FA recovery start month relative to Mar-startYear (index 0).
 * Previous-year months return negative indices (-9 .. -1); current FY months return 0 .. 11.
 */
export function getFaRecoveryStartOffset(month: FaRecoveryStartMonthKey): number {
  if (month in PREV_FA_MONTH_OFFSETS) {
    return PREV_FA_MONTH_OFFSETS[month as Exclude<FaRecoveryStartMonthKey, SalaryMonthKey>].offset;
  }
  const idx = FINANCIAL_YEAR_MONTHS.indexOf(month as SalaryMonthKey);
  return idx >= 0 ? idx : 0;
}

export function getFaMonthDisplayLabel(
  month: FaRecoveryStartMonthKey,
  startYear: number,
  endYear: number,
): string {
  if (month in PREV_FA_MONTH_OFFSETS) {
    const meta = PREV_FA_MONTH_OFFSETS[month as Exclude<FaRecoveryStartMonthKey, SalaryMonthKey>];
    return `${meta.shortLabel}-${startYear + meta.yearDelta} (Prev FY)`;
  }
  return getMonthLabel(month as SalaryMonthKey, startYear, endYear);
}

/**
 * Computes exact 10-installment Festival Advance recovery schedule spanning previous FY,
 * current FY (strictly Mar..Feb), and remaining installments carried to next FY.
 */
export function computeFaRecoverySummary(
  faAmountTaken: number,
  startMonthKey: FaRecoveryStartMonthKey,
  startYear: number,
  endYear: number,
): FaRecoverySummary {
  const cleanFa = sanitizeAmount(faAmountTaken);
  const installmentAmount = calculateFaInstallment(cleanFa);
  const safeStart: FaRecoveryStartMonthKey = FA_RECOVERY_START_MONTHS.includes(startMonthKey)
    ? startMonthKey
    : 'Mar';
  const startMonthLabel = getFaMonthDisplayLabel(safeStart, startYear, endYear);

  if (cleanFa <= 0 || installmentAmount <= 0) {
    return {
      faAmountTaken: 0,
      installmentAmount: 0,
      totalInstallments: 10,
      startMonthKey: safeStart,
      startMonthLabel,
      recoveredBeforeFy: 0,
      recoveredInThisFy: 0,
      remainingAsOfMarch: 0,
      remainingAfterThisFy: 0,
      remainingAmountAfterFy: 0,
      amountInThisFy: 0,
    };
  }

  const startOffset = getFaRecoveryStartOffset(safeStart);
  const recoveredBeforeFy = startOffset < 0 ? Math.min(10, Math.abs(startOffset)) : 0;
  const remainingAsOfMarch = Math.max(0, 10 - recoveredBeforeFy);

  let recoveredInThisFy = 0;
  for (let idx = 0; idx < 12; idx++) {
    if (idx >= startOffset && idx < startOffset + 10) {
      recoveredInThisFy += 1;
    }
  }

  const remainingAfterThisFy = Math.max(0, 10 - recoveredBeforeFy - recoveredInThisFy);
  return {
    faAmountTaken: cleanFa,
    installmentAmount,
    totalInstallments: 10,
    startMonthKey: safeStart,
    startMonthLabel,
    recoveredBeforeFy,
    recoveredInThisFy,
    remainingAsOfMarch,
    remainingAfterThisFy,
    remainingAmountAfterFy: remainingAfterThisFy * installmentAmount,
    amountInThisFy: recoveredInThisFy * installmentAmount,
  };
}

export function calculateDaAmount(basicPay: number, daPercent: number): number {
  if (basicPay <= 0 || daPercent <= 0) return 0;
  return Math.round((basicPay * daPercent) / 100);
}

export function calculateHraAmount(basicPay: number, hraPercent: number): number {
  if (basicPay <= 0 || hraPercent <= 0) return 0;
  return Math.round((basicPay * hraPercent) / 100);
}

export function getHraZoneShortCode(percent: number): string {
  const matched = HRA_SLABS.find((s) => Math.abs(s.percent - percent) < 0.001);
  return matched ? `Zone ${matched.category}` : `${roundPercent(percent)}%`;
}

export function getHraZoneLabel(percent: number): string {
  const matched = HRA_SLABS.find((s) => Math.abs(s.percent - percent) < 0.001);
  return matched ? `Zone ${matched.category} (${matched.percent}%)` : `Custom (${roundPercent(percent)}%)`;
}

/**
 * Returns the active HRA % for a given FY month index (0 = Mar .. 11 = Feb),
 * automatically switching from Starting Zone (hraPercent) to New Zone (transferHraPercent)
 * from transferMonth onward when a mid-year transfer is marked.
 */
export function getActiveHraPercentForMonthIndex(
  monthIdx: number,
  config: Pick<SalaryGeneratorConfig, 'hraPercent' | 'transferMonth' | 'transferHraPercent'>,
): number {
  const baseHra = roundPercent(config.hraPercent);
  if (!config.transferMonth || config.transferMonth === 'none') {
    return baseHra;
  }
  const transferIdx = FINANCIAL_YEAR_MONTHS.indexOf(config.transferMonth);
  if (transferIdx >= 0 && monthIdx >= transferIdx) {
    return roundPercent(config.transferHraPercent);
  }
  return baseHra;
}

/**
 * Builds a structured summary of an employee's mid-year transfer & HRA slab change
 * for live UI preview, salary table row markers, and printed statement footnotes.
 */
export function computeTransferHraSummary(
  config: Pick<
    SalaryGeneratorConfig,
    'hraPercent' | 'transferMonth' | 'transferHraPercent' | 'transferNewPlace'
  >,
  startYear: number,
  endYear: number,
): TransferHraSummary {
  const fromPercent = roundPercent(config.hraPercent);
  const toPercent = roundPercent(config.transferHraPercent ?? config.hraPercent);
  const transferKey = config.transferMonth ?? 'none';

  if (transferKey === 'none') {
    return {
      isTransferred: false,
      transferMonthKey: 'none',
      transferMonthLabel: '',
      fromPercent,
      toPercent: fromPercent,
      fromZoneCode: getHraZoneShortCode(fromPercent),
      toZoneCode: getHraZoneShortCode(fromPercent),
      fromZoneLabel: getHraZoneLabel(fromPercent),
      toZoneLabel: getHraZoneLabel(fromPercent),
      monthsInFromZone: 12,
      monthsInToZone: 0,
      newPlace: '',
    };
  }

  const transferIdx = FINANCIAL_YEAR_MONTHS.indexOf(transferKey);
  const safeIdx = transferIdx >= 0 ? transferIdx : 0;
  return {
    isTransferred: true,
    transferMonthKey: transferKey,
    transferMonthLabel: getMonthLabel(transferKey, startYear, endYear),
    fromPercent,
    toPercent,
    fromZoneCode: getHraZoneShortCode(fromPercent),
    toZoneCode: getHraZoneShortCode(toPercent),
    fromZoneLabel: getHraZoneLabel(fromPercent),
    toZoneLabel: getHraZoneLabel(toPercent),
    monthsInFromZone: safeIdx,
    monthsInToZone: 12 - safeIdx,
    newPlace: (config.transferNewPlace ?? '').trim(),
  };
}

/**
 * Resolves the annual increment hike from the official Karnataka 7th Pay Commission Master Scale
 * (G.O. FD 21 SRP 2024, dated 22nd July 2024).
 * Uses explicit manualHikeAmount if provided (> 0) so custom/stagnation overrides remain supported,
 * and otherwise automatically resolves the exact official stage increment from basicPay.
 */
export function resolveIncrementHike(
  basicPay: number,
  manualHikeAmount: number,
): number {
  const manual = sanitizeAmount(manualHikeAmount);
  if (manual > 0) return manual;
  const resolved = lookupSeventhPayIncrement(basicPay);
  return resolved ? resolved.incrementAmount : 0;
}

function getChronologicalMonthLabel(index: number, startYear: number, endYear: number): string {
  if (index === -2) return `Jan-${startYear}`;
  if (index === -1) return `Feb-${startYear}`;
  const key = FINANCIAL_YEAR_MONTHS[index];
  return key ? getMonthLabel(key, startYear, endYear) : '';
}

/**
 * Automatically computes DA-Arr-I and DA-Arr-II from Announcement Month vs Implemented Month,
 * using each month's actual Basic Pay (automatically respecting mid-year Increment!).
 */
export function computeDaArrearsDetail(
  monthlyRows: SalaryRow[],
  config: SalaryGeneratorConfig,
  startYear: number,
  endYear: number,
): { daArr1: DaArrearBreakdown; daArr2: DaArrearBreakdown } {
  const baseDa = roundPercent(config.daPercent);
  const da1Total = getDa1TotalPercent(config);
  const da2Total = getDa2TotalPercent(config);

  const preFyBasic = monthlyRows[0]?.basicPay ?? sanitizeAmount(config.startingBasicPay);

  const computeSingleArrear = (
    annMonth: DaAnnouncementMonthKey,
    impMonth: DaImplementedMonthKey,
    hikePercent: number,
    fromPct: number,
    toPct: number,
  ): DaArrearBreakdown => {
    const startIdx = getDaAnnouncementMonthIndex(annMonth);
    const endIdx = getDaImplementedMonthIndex(impMonth);

    if (hikePercent <= 0 || startIdx === null || endIdx === null || startIdx >= endIdx) {
      return {
        months: [],
        monthCount: 0,
        totalDaArrear: 0,
        npsDeduction: 0,
        fromPercent: fromPct,
        toPercent: toPct,
      };
    }

    const months: string[] = [];
    let totalDaArrear = 0;

    const clampedEnd = Math.min(12, endIdx);
    for (let idx = startIdx; idx < clampedEnd; idx++) {
      const basicForMonth = idx < 0 ? preFyBasic : (monthlyRows[idx]?.basicPay ?? preFyBasic);
      const monthDiff = Math.max(
        0,
        calculateDaAmount(basicForMonth, toPct) - calculateDaAmount(basicForMonth, fromPct),
      );
      totalDaArrear += monthDiff;
      months.push(getChronologicalMonthLabel(idx, startYear, endYear));
    }

    const npsDeduction = calculateNpsDeduction(0, totalDaArrear, config.isNpsEmployee);
    return {
      months,
      monthCount: months.length,
      totalDaArrear,
      npsDeduction,
      fromPercent: fromPct,
      toPercent: toPct,
    };
  };

  const daArr1 = computeSingleArrear(
    config.da1AnnouncementMonth,
    config.da1ImplementedMonth,
    config.da1HikePercent,
    baseDa,
    da1Total,
  );

  // DA 2 compares against DA 1 total if DA1 hike > 0, else base DA
  const da2Base = config.da1HikePercent > 0 && config.da1AnnouncementMonth !== 'none' ? da1Total : baseDa;
  const da2Target = roundPercent(da2Base + Math.max(0, config.da2HikePercent));

  const daArr2 = computeSingleArrear(
    config.da2AnnouncementMonth,
    config.da2ImplementedMonth,
    config.da2HikePercent,
    da2Base,
    da2Target,
  );

  return { daArr1, daArr2 };
}

/**
 * Calculates EL (Earned Leave) Encashment component-wise from the selected month's salary row:
 * Each earning column is split proportionally: (Component / 30) * elDays
 * (Karnataka default: 15 days = exact half of Basic in Basic column, half of DA in DA column,
 * half of HRA in HRA column, and half of any other month allowances in their respective columns).
 * Strictly ZERO deductions apply on EL Encashment.
 */
export function calculateElEncashment(
  monthlyRows: SalaryRow[],
  monthKey: SalaryMonthKey | 'none',
  elDays: number,
): ElEncashmentBreakdown {
  const cleanDays = Number.isFinite(elDays) && elDays > 0 ? Math.min(300, Math.round(elDays)) : 0;
  if (monthKey === 'none' || cleanDays <= 0) {
    return {
      monthKey: 'none',
      monthLabel: '',
      monthGross: 0,
      monthBasic: 0,
      monthDa: 0,
      monthHra: 0,
      elDays: cleanDays,
      basicPart: 0,
      daPart: 0,
      hraPart: 0,
      othaPart: 0,
      maPart: 0,
      fpaPart: 0,
      splPayPart: 0,
      totalEncashment: 0,
    };
  }

  const targetRow = monthlyRows.find((r) => r.key === monthKey);
  if (!targetRow) {
    return {
      monthKey,
      monthLabel: monthKey,
      monthGross: 0,
      monthBasic: 0,
      monthDa: 0,
      monthHra: 0,
      elDays: cleanDays,
      basicPart: 0,
      daPart: 0,
      hraPart: 0,
      othaPart: 0,
      maPart: 0,
      fpaPart: 0,
      splPayPart: 0,
      totalEncashment: 0,
    };
  }

  const ratio = cleanDays / 30;
  const basicPart = Math.round(targetRow.basicPay * ratio);
  const daPart = Math.round(targetRow.da * ratio);
  const hraPart = Math.round(targetRow.hra * ratio);
  const othaPart = Math.round(targetRow.otha * ratio);
  const maPart = Math.round(targetRow.ma * ratio);
  const fpaPart = Math.round(targetRow.fpa * ratio);
  const splPayPart = Math.round(targetRow.splPay * ratio);
  const totalEncashment =
    basicPart + daPart + hraPart + othaPart + maPart + fpaPart + splPayPart;

  return {
    monthKey,
    monthLabel: targetRow.label,
    monthGross: targetRow.grossSalary,
    monthBasic: targetRow.basicPay,
    monthDa: targetRow.da,
    monthHra: targetRow.hra,
    elDays: cleanDays,
    basicPart,
    daPart,
    hraPart,
    othaPart,
    maPart,
    fpaPart,
    splPayPart,
    totalEncashment,
  };
}

/**
 * Recalculates derived totals (grossSalary, totalDed, netPay) on a single row.
 * Note: festivalAdvance is an internal recovery and is intentionally NOT included in totalDed.
 */
export function recalculateRowTotals(row: SalaryRow): SalaryRow {
  const grossSalary =
    row.basicPay + row.da + row.hra + row.otha + row.ma + row.fpa + row.splPay;
  const totalDed =
    row.gis +
    row.pt +
    row.lic +
    row.nps +
    row.npsArr +
    row.kgid +
    row.gpf +
    row.it +
    row.rop +
    (row.kass ?? 0) +
    (row.localRecovery ?? 0) +
    (row.othersDed ?? 0);
  const netPay = grossSalary - totalDed;

  return {
    ...row,
    kass: row.kass ?? 0,
    localRecovery: row.localRecovery ?? 0,
    othersDed: row.othersDed ?? 0,
    festivalAdvance: row.festivalAdvance ?? 0,
    grossSalary,
    totalDed,
    netPay,
  };
}

/**
 * Builds the label for each month row in a Karnataka FY (Mar-YYYY to Feb-YYYY+1).
 */
export function getMonthLabel(month: SalaryMonthKey, startYear: number, endYear: number): string {
  const year = month === 'Jan' || month === 'Feb' ? endYear : startYear;
  return `${month}-${year}`;
}

function buildZeroSpecialRow(key: SpecialRowKey): SalaryRow {
  return recalculateRowTotals({
    key,
    label: key,
    isMonthlyRow: false,
    basicPay: 0,
    da: 0,
    hra: 0,
    otha: 0,
    ma: 0,
    fpa: 0,
    splPay: 0,
    grossSalary: 0,
    gis: 0,
    pt: 0,
    lic: 0,
    nps: 0,
    npsArr: 0,
    kgid: 0,
    gpf: 0,
    it: 0,
    rop: 0,
    kass: 0,
    localRecovery: 0,
    othersDed: 0,
    totalDed: 0,
    festivalAdvance: 0,
    netPay: 0,
  });
}

/**
 * Generates the complete 16-row Annual Salary Particulars table dynamically from config:
 * - 12 Monthly Rows (Mar–Feb) with Increment Month, DA1/DA2 Implemented Months, HRA Slab, NPS Ceiling
 * - DA-Arr-I & DA-Arr-II auto-computed from DA1/DA2 Announcement vs Implemented Months
 * - Encashment auto-computed from selected EL Month's (Basic+DA)/30 * EL Days with ZERO deductions
 * - Other Arr preserved if previously entered
 */
export function generateAnnualSalaryRows(
  config: SalaryGeneratorConfig,
  startYear: number,
  endYear: number,
  existingSpecialRows?: SalaryRow[],
): SalaryRow[] {
  const incIndex =
    config.incrementMonth === 'none'
      ? -1
      : FINANCIAL_YEAR_MONTHS.indexOf(config.incrementMonth);

  const hike = resolveIncrementHike(config.startingBasicPay, config.incrementHikeAmount);
  const faInstallment = calculateFaInstallment(config.faAmountTaken);
  const faStartOffset = getFaRecoveryStartOffset(config.faRecoveryStartMonth ?? 'Mar');

  const monthlyRows: SalaryRow[] = FINANCIAL_YEAR_MONTHS.map((month, idx) => {
    const basicPay =
      incIndex !== -1 && idx >= incIndex
        ? sanitizeAmount(config.startingBasicPay + hike)
        : sanitizeAmount(config.startingBasicPay);

    const activeDaPercent = getActiveDaPercentForMonthIndex(idx, config);
    const activeHraPercent = getActiveHraPercentForMonthIndex(idx, config);
    const da = calculateDaAmount(basicPay, activeDaPercent);
    const hra = calculateHraAmount(basicPay, activeHraPercent);
    const nps = calculateNpsDeduction(basicPay, da, config.isNpsEmployee);
    // Only months inside this FY (idx 0..11 = Mar..Feb) appear in the sheet; previous-year installments are skipped naturally
    const festivalAdvance =
      faInstallment > 0 && idx >= faStartOffset && idx < faStartOffset + 10
        ? faInstallment
        : 0;

    return recalculateRowTotals({
      key: month,
      label: getMonthLabel(month, startYear, endYear),
      isMonthlyRow: true,
      basicPay,
      da,
      hra,
      otha: sanitizeAmount(config.otha),
      ma: sanitizeAmount(config.ma),
      fpa: sanitizeAmount(config.fpa),
      splPay: sanitizeAmount(config.splPay),
      grossSalary: 0,
      gis: sanitizeAmount(config.gis),
      pt: sanitizeAmount(config.pt),
      lic: sanitizeAmount(config.lic),
      nps,
      npsArr: 0,
      kgid: sanitizeAmount(config.kgid),
      gpf: sanitizeAmount(config.gpf),
      it: sanitizeAmount(config.it),
      rop: sanitizeAmount(config.rop),
      kass: sanitizeAmount(config.kass),
      localRecovery: sanitizeAmount(config.localRecovery),
      othersDed: sanitizeAmount(config.othersDed),
      totalDed: 0,
      festivalAdvance,
      netPay: 0,
    });
  });

  const { daArr1, daArr2 } = computeDaArrearsDetail(monthlyRows, config, startYear, endYear);
  const elBreakdown = calculateElEncashment(
    monthlyRows,
    config.elEncashmentMonth,
    config.elEncashmentDays,
  );

  const prevOtherArr = existingSpecialRows?.find((r) => r.key === 'Other Arr');

  const daArr1Row = recalculateRowTotals({
    ...buildZeroSpecialRow('DA-Arr-I'),
    da: daArr1.totalDaArrear,
    nps: daArr1.npsDeduction,
  });

  const daArr2Row = recalculateRowTotals({
    ...buildZeroSpecialRow('DA-Arr-II'),
    da: daArr2.totalDaArrear,
    nps: daArr2.npsDeduction,
  });

  // EL Encashment splits Basic, DA, HRA & allowances proportionally into their own columns with ZERO deductions!
  const encashmentRow = recalculateRowTotals({
    ...buildZeroSpecialRow('Encashment'),
    basicPay: elBreakdown.basicPart,
    da: elBreakdown.daPart,
    hra: elBreakdown.hraPart,
    otha: elBreakdown.othaPart,
    ma: elBreakdown.maPart,
    fpa: elBreakdown.fpaPart,
    splPay: elBreakdown.splPayPart,
  });

  const otherArrRow = prevOtherArr
    ? recalculateRowTotals({
        ...prevOtherArr,
        kass: prevOtherArr.kass ?? 0,
        othersDed: prevOtherArr.othersDed ?? 0,
      })
    : buildZeroSpecialRow('Other Arr');

  return [...monthlyRows, daArr1Row, daArr2Row, encashmentRow, otherArrRow];
}

/**
 * Updates a single numeric cell in a SalaryRow.
 * If basicPay changes on a monthly row, dynamically recalculates DA, HRA, and NPS (if enabled).
 * If da changes on monthly rows or DA-Arr-I / DA-Arr-II, dynamically updates NPS (if enabled).
 * Never auto-adds deductions to Encashment row.
 */
export function updateSalaryRowCell(
  row: SalaryRow,
  field: keyof Omit<SalaryRow, 'key' | 'label' | 'isMonthlyRow' | 'grossSalary' | 'totalDed' | 'netPay'>,
  value: number,
  dynamicContext: {
    daPercent: number;
    hraPercent: number;
    isNpsEmployee: boolean;
    autoRecalcFromBasic: boolean;
  },
): SalaryRow {
  const cleanValue = sanitizeAmount(value);
  const next: SalaryRow = { ...row, [field]: cleanValue };

  if (field === 'basicPay' && row.isMonthlyRow && dynamicContext.autoRecalcFromBasic) {
    next.da = calculateDaAmount(cleanValue, dynamicContext.daPercent);
    next.hra = calculateHraAmount(cleanValue, dynamicContext.hraPercent);
    next.nps = calculateNpsDeduction(cleanValue, next.da, dynamicContext.isNpsEmployee);
  } else if (
    field === 'da' &&
    dynamicContext.isNpsEmployee &&
    (row.isMonthlyRow || row.key === 'DA-Arr-I' || row.key === 'DA-Arr-II')
  ) {
    next.nps = calculateNpsDeduction(next.basicPay, cleanValue, true);
  }

  return recalculateRowTotals(next);
}

/**
 * Applies a single edited field value from the first row (Mar) to all remaining monthly rows (Apr–Feb),
 * keeping special rows (DA-Arr-I, DA-Arr-II, Encashment, Other Arr) untouched.
 */
export function applyFirstRowFieldToAllMonthlyRows(
  rows: SalaryRow[],
  field: keyof Omit<SalaryRow, 'key' | 'label' | 'isMonthlyRow' | 'grossSalary' | 'totalDed' | 'netPay'>,
  value: number,
  config: SalaryGeneratorConfig,
  autoRecalcFromBasic: boolean,
): SalaryRow[] {
  return rows.map((row, idx) => {
    if (!row.isMonthlyRow) return row;
    const activeDaPercent = getActiveDaPercentForMonthIndex(idx, config);
    const activeHraPercent = getActiveHraPercentForMonthIndex(idx, config);

    return updateSalaryRowCell(row, field, value, {
      daPercent: activeDaPercent,
      hraPercent: activeHraPercent,
      isNpsEmployee: config.isNpsEmployee,
      autoRecalcFromBasic,
    });
  });
}

/**
 * Computes exact column sums across all 16 rows (Total Rs).
 */
export function calculateSalaryTotals(rows: SalaryRow[]): SalaryTotals {
  const totals: SalaryTotals = {
    basicPay: 0,
    da: 0,
    hra: 0,
    otha: 0,
    ma: 0,
    fpa: 0,
    splPay: 0,
    grossSalary: 0,
    gis: 0,
    pt: 0,
    lic: 0,
    nps: 0,
    npsArr: 0,
    kgid: 0,
    gpf: 0,
    it: 0,
    rop: 0,
    kass: 0,
    localRecovery: 0,
    othersDed: 0,
    totalDed: 0,
    festivalAdvance: 0,
    netPay: 0,
  };

  for (const row of rows) {
    totals.basicPay += row.basicPay;
    totals.da += row.da;
    totals.hra += row.hra;
    totals.otha += row.otha;
    totals.ma += row.ma;
    totals.fpa += row.fpa;
    totals.splPay += row.splPay;
    totals.grossSalary += row.grossSalary;
    totals.gis += row.gis;
    totals.pt += row.pt;
    totals.lic += row.lic;
    totals.nps += row.nps;
    totals.npsArr += row.npsArr;
    totals.kgid += row.kgid;
    totals.gpf += row.gpf;
    totals.it += row.it;
    totals.rop += row.rop;
    totals.kass += row.kass ?? 0;
    totals.localRecovery += row.localRecovery ?? 0;
    totals.othersDed += row.othersDed ?? 0;
    totals.totalDed += row.totalDed;
    totals.festivalAdvance += row.festivalAdvance ?? 0;
    totals.netPay += row.netPay;
  }

  return totals;
}

export const DEFAULT_SALARY_GENERATOR_CONFIG: SalaryGeneratorConfig = {
  startingBasicPay: 0,
  incrementMonth: 'Jul',
  incrementHikeAmount: 0,
  daPercent: 14.25,
  da1AnnouncementMonth: 'JanPrev',
  da1HikePercent: 1.5,
  da1ImplementedMonth: 'none',
  da2AnnouncementMonth: 'Jun',
  da2HikePercent: 2.25,
  da2ImplementedMonth: 'none',
  hraPercent: 7.5,
  transferMonth: 'none',
  transferHraPercent: 15,
  transferNewPlace: '',
  isNpsEmployee: true,
  elEncashmentMonth: 'none',
  elEncashmentDays: 15,
  faAmountTaken: 0,
  faRecoveryStartMonth: 'Mar',
  otha: 0,
  ma: 0,
  fpa: 0,
  splPay: 0,
  gis: 480,
  pt: 200,
  lic: 0,
  kgid: 0,
  gpf: 0,
  it: 0,
  rop: 0,
  kass: 350,
  localRecovery: 0,
  othersDed: 0,
};

export type EditableSalaryField = keyof Omit<
  SalaryRow,
  'key' | 'label' | 'isMonthlyRow' | 'grossSalary' | 'totalDed' | 'netPay'
>;

export interface SalaryColumnDef {
  field: EditableSalaryField;
  label: string;
  group: 'income' | 'deduction';
  alwaysVisible?: boolean;
}

export const INCOME_COLUMN_DEFS: SalaryColumnDef[] = [
  { field: 'basicPay', label: 'BASIC PAY', group: 'income', alwaysVisible: true },
  { field: 'da', label: 'DA', group: 'income' },
  { field: 'hra', label: 'HRA', group: 'income' },
  { field: 'otha', label: 'OTHA', group: 'income' },
  { field: 'ma', label: 'MA', group: 'income' },
  { field: 'fpa', label: 'FPA', group: 'income' },
  { field: 'splPay', label: 'SPL PAY', group: 'income' },
];

export const DEDUCTION_COLUMN_DEFS: SalaryColumnDef[] = [
  { field: 'gis', label: 'EGIS', group: 'deduction' },
  { field: 'pt', label: 'PT', group: 'deduction' },
  { field: 'lic', label: 'LIC', group: 'deduction' },
  { field: 'nps', label: 'NPS', group: 'deduction' },
  { field: 'npsArr', label: 'NPS ARR', group: 'deduction' },
  { field: 'kgid', label: 'KGID', group: 'deduction' },
  { field: 'gpf', label: 'GPF', group: 'deduction' },
  { field: 'it', label: 'IT', group: 'deduction' },
  { field: 'rop', label: 'KGID LOAN', group: 'deduction' },
  { field: 'kass', label: 'KASS', group: 'deduction' },
  { field: 'localRecovery', label: 'Local Rec', group: 'deduction' },
  { field: 'othersDed', label: 'Others', group: 'deduction' },
];

export interface VisibleSalaryColumnsResult {
  incomeCols: SalaryColumnDef[];
  deductionCols: SalaryColumnDef[];
  hiddenCount: number;
}

/**
 * Returns visible Income and Deduction columns, optionally hiding any column whose total is 0.
 * BASIC PAY always remains visible as the primary anchor column.
 */
export function getVisibleSalaryColumns(
  totals: SalaryTotals,
  hideZeroColumns: boolean,
): VisibleSalaryColumnsResult {
  if (!hideZeroColumns) {
    return {
      incomeCols: INCOME_COLUMN_DEFS,
      deductionCols: DEDUCTION_COLUMN_DEFS,
      hiddenCount: 0,
    };
  }

  const incomeCols = INCOME_COLUMN_DEFS.filter(
    (col) => col.alwaysVisible || (totals[col.field] ?? 0) > 0,
  );
  const deductionCols = DEDUCTION_COLUMN_DEFS.filter(
    (col) => col.alwaysVisible || (totals[col.field] ?? 0) > 0,
  );

  const hiddenCount =
    INCOME_COLUMN_DEFS.length -
    incomeCols.length +
    (DEDUCTION_COLUMN_DEFS.length - deductionCols.length);

  return {
    incomeCols,
    deductionCols,
    hiddenCount,
  };
}
