/**
 * Automated Verification Tests for Karnataka Govt Salary & Income Tax Engines
 * Run with: npx tsx src/calculations/__tests__/taxAndSalary.test.ts
 */

import assert from 'node:assert/strict';
import {
  applyFirstRowFieldToAllMonthlyRows,
  calculateElEncashment,
  calculateFaInstallment,
  calculateNpsDeduction,
  calculateSalaryTotals,
  computeDaArrearsDetail,
  computeFaRecoverySummary,
  computeTransferHraSummary,
  DEFAULT_SALARY_GENERATOR_CONFIG,
  generateAnnualSalaryRows,
  getDa1TotalPercent,
  getDa2TotalPercent,
  HRA_SLABS,
  lookupSeventhPayIncrement,
  SEVENTH_PAY_STAGES,
  type SalaryTotals,
} from '../salaryEngine';
import {
  compareTaxRegimes,
  computeIncomeTax,
  DEFAULT_TAX_ADDITIONAL_INPUTS,
} from '../taxEngine';
import { getTaxRule } from '../taxRules';

function runTests() {
  // 1. Verify NPS 10% half-up rounding (<0.5 -> previous integer, >=0.5 -> next integer)
  assert.equal(calculateNpsDeduction(37900, 14686, true), 5259); // 5258.6 -> 5259 (>= 0.5 next)
  assert.equal(calculateNpsDeduction(37900, 16108, true), 5401); // 5400.8 -> 5401 (>= 0.5 next)
  assert.equal(calculateNpsDeduction(38850, 16511, true), 5536); // 5536.1 -> 5536 (< 0.5 prev)
  assert.equal(calculateNpsDeduction(62800, 5338, true), 6814); // 6813.8 -> 6814 (>= 0.5 next)
  assert.equal(calculateNpsDeduction(62800, 6751, true), 6955); // 6955.1 -> 6955 (< 0.5 prev)
  assert.equal(calculateNpsDeduction(50000, 5000, true), 5500); // Exact 5500.0 -> 5500
  assert.equal(calculateNpsDeduction(0, 4264, true), 426); // 426.4 -> 426 (< 0.5 prev)
  assert.equal(calculateNpsDeduction(0, 4266, true), 427); // 426.6 -> 427 (>= 0.5 next)
  assert.equal(calculateNpsDeduction(0, 7065, true), 707); // 706.5 -> 707 (== 0.5 next)
  assert.equal(calculateNpsDeduction(62800, 6751, false), 0);

  // 2. Verify HRA Slabs Category C (7.5%), Category B (15%), Category A (20%)
  assert.deepEqual(
    HRA_SLABS.map((s) => `${s.category}:${s.percent}`),
    ['C:7.5', 'B:15', 'A:20'],
  );

  // 3. Verify rupee-for-rupee match against uploaded FY 2024-25 official statement PDF
  const pdfTotals: SalaryTotals = {
    basicPay: 630050,
    da: 132457,
    hra: 48206,
    otha: 32377,
    ma: 4500,
    fpa: 0,
    splPay: 0,
    grossSalary: 847590,
    gis: 3600,
    pt: 2400,
    lic: 78852,
    nps: 76243,
    npsArr: 0,
    kgid: 60000,
    gpf: 0,
    it: 24027,
    rop: 0,
    kass: 0,
    localRecovery: 0,
    othersDed: 0,
    totalDed: 245122,
    festivalAdvance: 0,
    netPay: 602468,
  };

  const fy24New = computeIncomeTax(
    pdfTotals,
    DEFAULT_TAX_ADDITIONAL_INPUTS,
    getTaxRule('FY2024-25', 'new'),
  );

  assert.equal(fy24New.salaryAsPerForm16, 847590);
  assert.equal(fy24New.standardDeductionApplied, 75000);
  assert.equal(fy24New.taxableTotalIncome, 772590);
  assert.equal(fy24New.taxBeforeRebate, 27259);
  assert.equal(fy24New.rebate87A, 0);
  assert.equal(fy24New.taxAfterRebate, 27259);
  assert.equal(fy24New.healthAndEducationCess, 1090);
  assert.equal(fy24New.taxWithCess, 28349);
  assert.equal(fy24New.advanceTaxPaid, 24027);
  assert.equal(fy24New.balanceTaxPayable, 4322);

  // 4. Verify FY 2026-27 New Regime 87A Rebate boundary (₹12,75,000 gross -> ₹0 tax)
  const fy26BoundaryTotals: SalaryTotals = {
    ...pdfTotals,
    grossSalary: 1275000,
    it: 0,
  };
  const fy26AtLimit = computeIncomeTax(
    fy26BoundaryTotals,
    DEFAULT_TAX_ADDITIONAL_INPUTS,
    getTaxRule('FY2026-27', 'new'),
  );
  assert.equal(fy26AtLimit.taxableTotalIncome, 1200000);
  assert.equal(fy26AtLimit.taxBeforeRebate, 60000);
  assert.equal(fy26AtLimit.rebate87A, 60000);
  assert.equal(fy26AtLimit.taxWithCess, 0);

  // 5. Verify FY 2026-27 New Regime Marginal Relief just above ₹12,00,000 taxable (₹12,10,000)
  const fy26Marginal = computeIncomeTax(
    { ...pdfTotals, grossSalary: 1285000, it: 0 },
    DEFAULT_TAX_ADDITIONAL_INPUTS,
    getTaxRule('FY2026-27', 'new'),
  );
  assert.equal(fy26Marginal.taxableTotalIncome, 1210000);
  assert.equal(fy26Marginal.taxBeforeRebate, 61500);
  assert.equal(fy26Marginal.taxAfterRebate, 10000);
  assert.equal(fy26Marginal.healthAndEducationCess, 400);
  assert.equal(fy26Marginal.taxWithCess, 10400);

  // 6. Verify Old Regime 80CCE ₹1,50,000 cap and PT deduction
  const comparison = compareTaxRegimes(
    { ...pdfTotals, grossSalary: 950000, pt: 2400, lic: 80000, kgid: 60000, nps: 70000, it: 0 },
    { ...DEFAULT_TAX_ADDITIONAL_INPUTS, sec80CCD1B: 50000 },
    'FY2026-27',
  );
  assert.equal(comparison.oldRegime.ptDeductionApplied, 2400);
  assert.equal(comparison.oldRegime.investments80C.eligible80CCE, 150000);
  assert.equal(comparison.oldRegime.sec80CCD1BApplied, 50000);
  assert.equal(comparison.newRegime.taxWithCess, 0);
  assert.equal(comparison.recommendedRegime, 'new');

  // 7. Verify Bi-Annual DA1 & DA2 Automatic Arrears (with mid-year Increment) + 15-day EL Encashment (Zero Deductions)
  const biAnnualConfig = {
    ...DEFAULT_SALARY_GENERATOR_CONFIG,
    startingBasicPay: 60000,
    incrementMonth: 'Jul' as const,
    incrementHikeAmount: 2000, // Basic becomes 62,000 from Jul onward
    daPercent: 10, // Previous DA 10%
    da1AnnouncementMonth: 'JanPrev' as const, // Announced Jan-2026
    da1HikePercent: 2, // Total 12%
    da1ImplementedMonth: 'May' as const, // Implemented May-2026 -> 4 mo arrears (Jan, Feb, Mar, Apr @ 60,000 * 2% = 1,200/mo -> 4,800)
    da2AnnouncementMonth: 'Jun' as const, // Announced Jun-2026
    da2HikePercent: 3, // Total 15%
    da2ImplementedMonth: 'Oct' as const, // Implemented Oct-2026 -> 4 mo arrears: Jun (@60k*3%=1800) + Jul,Aug,Sep (@62k*3%=1860*3=5580) = 7,380
    hraPercent: 15, // Category B
    isNpsEmployee: true,
    elEncashmentMonth: 'Aug' as const, // Aug Gross = Basic 62,000 + DA(12%) 7,440 + HRA(15%) 9,300 + MA 500 = 79,240 -> half = 39,620, zero deductions!
    elEncashmentDays: 15,
    ma: 500,
    gis: 240,
    pt: 200,
    lic: 5000,
    kgid: 5000,
  };

  assert.equal(getDa1TotalPercent(biAnnualConfig), 12);
  assert.equal(getDa2TotalPercent(biAnnualConfig), 15);
  assert.equal(DEFAULT_SALARY_GENERATOR_CONFIG.elEncashmentDays, 15);

  const rows = generateAnnualSalaryRows(biAnnualConfig, 2026, 2027);
  assert.equal(rows.length, 16);
  assert.equal(rows[0].label, 'Mar-2026');
  assert.equal(rows[0].da, 6000); // 10% of 60,000 before DA1 implemented
  assert.equal(rows[2].label, 'May-2026');
  assert.equal(rows[2].da, 7200); // 12% of 60,000 from May (DA1 implemented)
  assert.equal(rows[4].label, 'Jul-2026');
  assert.equal(rows[4].basicPay, 62000); // Increment applied in Jul
  assert.equal(rows[4].da, 7440); // 12% of 62,000
  assert.equal(rows[7].label, 'Oct-2026');
  assert.equal(rows[7].da, 9300); // 15% of 62,000 from Oct (DA2 implemented)

  // Verify DA-Arr-I row
  const daArr1Row = rows.find((r) => r.key === 'DA-Arr-I')!;
  assert.equal(daArr1Row.da, 4800);
  assert.equal(daArr1Row.nps, 480);

  // Verify DA-Arr-II row (Jun at pre-increment + Jul,Aug,Sep at post-increment!)
  const daArr2Row = rows.find((r) => r.key === 'DA-Arr-II')!;
  assert.equal(daArr2Row.da, 1800 + 1860 * 3); // 7380
  assert.equal(daArr2Row.nps, 738);

  // Verify breakdown detail matches
  const arrearDetail = computeDaArrearsDetail(rows.slice(0, 12), biAnnualConfig, 2026, 2027);
  assert.equal(arrearDetail.daArr1.monthCount, 4);
  assert.equal(arrearDetail.daArr2.monthCount, 4);

  // Verify EL Encashment row (component-wise split of Aug: Basic 62,000/2=31,000, DA 7,440/2=3,720, HRA 9,300/2=4,650, MA 500/2=250 -> Total 39,620, ZERO deductions!)
  const elRow = rows.find((r) => r.key === 'Encashment')!;
  assert.equal(elRow.basicPay, 31000);
  assert.equal(elRow.da, 3720);
  assert.equal(elRow.hra, 4650);
  assert.equal(elRow.ma, 250);
  assert.equal(elRow.grossSalary, 39620);
  assert.equal(elRow.totalDed, 0);
  assert.equal(elRow.nps, 0);
  assert.equal(elRow.netPay, 39620);

  const elDetail = calculateElEncashment(rows.slice(0, 12), 'Aug', 15);
  assert.equal(elDetail.monthGross, 79240);
  assert.equal(elDetail.basicPart, 31000);
  assert.equal(elDetail.daPart, 3720);
  assert.equal(elDetail.hraPart, 4650);
  assert.equal(elDetail.maPart, 250);
  assert.equal(elDetail.totalEncashment, 39620);

  // Verify component-wise March example: Basic 58,000 + DA 8,266 + HRA 11,520 + MA 500 = Gross 78,286 -> Basic 29,000 + DA 4,133 + HRA 5,760 + MA 250 = 39,143
  const marchExampleRows = rows.slice(0, 12).map((r, idx) =>
    idx === 0
      ? { ...r, basicPay: 58000, da: 8266, hra: 11520, ma: 500, otha: 0, fpa: 0, splPay: 0, grossSalary: 78286 }
      : r,
  );
  const marchElDetail = calculateElEncashment(marchExampleRows, 'Mar', 15);
  assert.equal(marchElDetail.basicPart, 29000);
  assert.equal(marchElDetail.daPart, 4133);
  assert.equal(marchElDetail.hraPart, 5760);
  assert.equal(marchElDetail.maPart, 250);
  assert.equal(marchElDetail.totalEncashment, 39143);

  const totals = calculateSalaryTotals(rows);
  assert.equal(totals.kass, 350 * 12);

  // 8. Verify applying edited first-row deduction (Others = 500) across all 12 monthly rows without touching special rows
  const propagated = applyFirstRowFieldToAllMonthlyRows(
    rows,
    'othersDed',
    500,
    biAnnualConfig,
    true,
  );
  assert.equal(propagated[0].othersDed, 500);
  assert.equal(propagated[11].othersDed, 500);
  assert.equal(propagated[12].othersDed, 0); // DA-Arr-I untouched
  assert.equal(propagated[14].totalDed, 0); // Encashment still zero deductions
  const propagatedTotals = calculateSalaryTotals(propagated);
  assert.equal(propagatedTotals.othersDed, 500 * 12);
  assert.equal(propagatedTotals.totalDed, totals.totalDed + 6000);
  assert.equal(propagatedTotals.netPay, totals.netPay - 6000);

  // 9. Verify Local Recoveries (included in Total Ded) and Festival Advance (10 installments = FA/10, internal recovery NOT included in Total Ded)
  assert.equal(calculateFaInstallment(25000), 2500);
  assert.equal(calculateFaInstallment(0), 0);

  const faAndLocalConfig = {
    ...biAnnualConfig,
    localRecovery: 300,
    faAmountTaken: 25000,
    faRecoveryStartMonth: 'May' as const, // May..Feb = 10 consecutive installments of 2,500
  };
  const faRows = generateAnnualSalaryRows(faAndLocalConfig, 2026, 2027);
  assert.equal(faRows[0].localRecovery, 300); // Mar
  assert.equal(faRows[0].festivalAdvance, 0); // Mar (before May)
  assert.equal(faRows[1].festivalAdvance, 0); // Apr (before May)
  for (let m = 2; m < 12; m += 1) {
    assert.equal(faRows[m].festivalAdvance, 2500); // May..Feb = 10 installments
  }
  assert.equal(faRows[12].festivalAdvance, 0); // DA-Arr-I = 0
  assert.equal(faRows[14].festivalAdvance, 0); // EL Encashment = 0
  assert.equal(faRows[14].localRecovery, 0); // EL Encashment = 0

  const faTotals = calculateSalaryTotals(faRows);
  assert.equal(faTotals.localRecovery, 300 * 12); // 3,600 included in Total Ded
  assert.equal(faTotals.festivalAdvance, 25000); // 10 x 2,500 shown for reference
  // Total Ded increases ONLY by localRecovery (3,600), strictly NOT by festivalAdvance (25,000)!
  assert.equal(faTotals.totalDed, totals.totalDed + 3600);
  assert.equal(faTotals.netPay, totals.netPay - 3600);

  // 10. Verify Current FY Default DA values (14.25% starting, Jan +1.5% -> 15.75%, Jun +2.25% -> 18%), MA=0 (no prefill), EGIS=480
  assert.equal(DEFAULT_SALARY_GENERATOR_CONFIG.daPercent, 14.25);
  assert.equal(DEFAULT_SALARY_GENERATOR_CONFIG.da1AnnouncementMonth, 'JanPrev');
  assert.equal(DEFAULT_SALARY_GENERATOR_CONFIG.da1HikePercent, 1.5);
  assert.equal(getDa1TotalPercent(DEFAULT_SALARY_GENERATOR_CONFIG), 15.75);
  assert.equal(DEFAULT_SALARY_GENERATOR_CONFIG.da2AnnouncementMonth, 'Jun');
  assert.equal(DEFAULT_SALARY_GENERATOR_CONFIG.da2HikePercent, 2.25);
  assert.equal(getDa2TotalPercent(DEFAULT_SALARY_GENERATOR_CONFIG), 18);
  assert.equal(DEFAULT_SALARY_GENERATOR_CONFIG.ma, 0);
  assert.equal(DEFAULT_SALARY_GENERATOR_CONFIG.gis, 480);

  // 11. Verify Previous-Year FA Recovery Start Month (only Mar onward shown in table + remaining installments)
  const prevYearFaConfig = {
    ...biAnnualConfig,
    faAmountTaken: 25000,
    faRecoveryStartMonth: 'PrevOct' as const, // Oct..Feb (5 inst before Mar) + Mar..Jul (5 inst in FY) -> 0 remaining
  };
  const prevYearFaRows = generateAnnualSalaryRows(prevYearFaConfig, 2026, 2027);
  for (let m = 0; m < 5; m += 1) {
    assert.equal(prevYearFaRows[m].festivalAdvance, 2500); // Mar..Jul
  }
  for (let m = 5; m < 12; m += 1) {
    assert.equal(prevYearFaRows[m].festivalAdvance, 0); // Aug..Feb
  }
  const prevSummary = computeFaRecoverySummary(25000, 'PrevOct', 2026, 2027);
  assert.equal(prevSummary.recoveredBeforeFy, 5);
  assert.equal(prevSummary.recoveredInThisFy, 5);
  assert.equal(prevSummary.remainingAfterThisFy, 0);
  assert.equal(prevSummary.remainingAmountAfterFy, 0);

  // Mid-year FA taken in Nov -> 0 before Mar, 4 in FY (Nov..Feb), 6 remaining (Rs. 15,000 balance)
  const midYearFaConfig = {
    ...biAnnualConfig,
    faAmountTaken: 25000,
    faRecoveryStartMonth: 'Nov' as const,
  };
  const midYearFaRows = generateAnnualSalaryRows(midYearFaConfig, 2026, 2027);
  assert.equal(midYearFaRows[8].festivalAdvance, 2500); // Nov-2026
  const midSummary = computeFaRecoverySummary(25000, 'Nov', 2026, 2027);
  assert.equal(midSummary.recoveredBeforeFy, 0);
  assert.equal(midSummary.recoveredInThisFy, 4);
  assert.equal(midSummary.remainingAfterThisFy, 6);
  assert.equal(midSummary.remainingAmountAfterFy, 15000);

  // 12. Verify Mid-Year Transfer & HRA Zone Change (Zone C 7.5% -> Zone B 15% from Aug-2026)
  const transferConfig = {
    ...biAnnualConfig,
    hraPercent: 7.5, // Zone C initially (Mar..Jul)
    transferMonth: 'Aug' as const, // Transferred effective Aug-2026
    transferHraPercent: 15, // Zone B from Aug..Feb
    transferNewPlace: 'GHS Belagavi City',
    elEncashmentMonth: 'Sep' as const, // Post-transfer EL uses new 15% HRA
  };
  const transferRows = generateAnnualSalaryRows(transferConfig, 2026, 2027);
  // Mar..Jun (Basic 60,000 @ 7.5% = 4,500), Jul (Basic 62,000 @ 7.5% = 4,650)
  assert.equal(transferRows[0].hra, 4500); // Mar (Zone C)
  assert.equal(transferRows[3].hra, 4500); // Jun (Zone C)
  assert.equal(transferRows[4].hra, 4650); // Jul (Zone C after increment)
  // Aug..Feb (Basic 62,000 @ 15% = 9,300)
  assert.equal(transferRows[5].hra, 9300); // Aug (Zone B - transfer month)
  assert.equal(transferRows[11].hra, 9300); // Feb (Zone B)

  const transferElRow = transferRows.find((r) => r.key === 'Encashment')!;
  assert.equal(transferElRow.hra, 4650); // Half of Sep Zone B HRA (9,300 / 2)
  assert.equal(transferElRow.totalDed, 0);

  const transferSummary = computeTransferHraSummary(transferConfig, 2026, 2027);
  assert.equal(transferSummary.isTransferred, true);
  assert.equal(transferSummary.transferMonthLabel, 'Aug-2026');
  assert.equal(transferSummary.fromZoneCode, 'Zone C');
  assert.equal(transferSummary.toZoneCode, 'Zone B');
  assert.equal(transferSummary.monthsInFromZone, 5);
  assert.equal(transferSummary.monthsInToZone, 7);

  // 13. Verify Official Karnataka 7th Pay Commission (G.O. FD 21 SRP 2024) 92-Stage Auto-Increment Matrix
  assert.equal(SEVENTH_PAY_STAGES.length, 92);
  assert.equal(SEVENTH_PAY_STAGES[0], 27000);
  assert.equal(SEVENTH_PAY_STAGES[91], 241200);

  const stageChecks: Array<[number, number, number, boolean]> = [
    [27000, 650, 27650, false],
    [29600, 725, 30325, true],
    [32500, 800, 33300, true],
    [35700, 900, 36600, true],
    [39300, 1000, 40300, true],
    [43300, 1125, 44425, true],
    [47800, 1250, 49050, true],
    [52800, 1375, 54175, true],
    [54175, 1375, 55550, false],
    [58300, 1500, 59800, true],
    [64300, 1650, 65950, true],
    [74200, 1900, 76100, true],
    [85600, 2300, 87900, true],
    [99400, 2700, 102100, true],
    [115600, 3100, 118700, true],
    [134200, 3500, 137700, true],
    [155200, 4000, 159200, true],
    [179200, 4500, 183700, true],
    [206200, 5000, 211200, true],
    [236200, 5000, 241200, false],
  ];

  for (const [basic, expectedInc, expectedNext, expectedJump] of stageChecks) {
    const res = lookupSeventhPayIncrement(basic);
    assert.ok(res, `Expected lookup result for ₹${basic}`);
    assert.equal(res.incrementAmount, expectedInc, `Increment mismatch at ₹${basic}`);
    assert.equal(res.nextBasic, expectedNext, `Next basic mismatch at ₹${basic}`);
    assert.equal(res.isSlabJump, expectedJump, `Slab jump mismatch at ₹${basic}`);
    assert.equal(res.matchedExactStage, true);
  }

  const maxStage = lookupSeventhPayIncrement(241200);
  assert.ok(maxStage);
  assert.equal(maxStage.incrementAmount, 0);
  assert.equal(maxStage.nextBasic, 241200);
  assert.equal(maxStage.isMaxStage, true);
  assert.equal(lookupSeventhPayIncrement(20000), null);

  // Verify generateAnnualSalaryRows automatically applies 7th Pay increment (58,300 + 1,500 -> 59,800) when incrementHikeAmount is 0
  const autoIncRows = generateAnnualSalaryRows(
    {
      ...DEFAULT_SALARY_GENERATOR_CONFIG,
      startingBasicPay: 58300,
      incrementMonth: 'Jul',
      incrementHikeAmount: 0,
    },
    2026,
    2027,
  );
  assert.equal(autoIncRows[0].basicPay, 58300); // Mar
  assert.equal(autoIncRows[3].basicPay, 58300); // Jun
  assert.equal(autoIncRows[4].basicPay, 59800); // Jul (automatic slab jump +1,500!)
  assert.equal(autoIncRows[11].basicPay, 59800); // Feb

  console.log('ALL SALARY & TAX ENGINE TESTS PASSED');
}

runTests();
