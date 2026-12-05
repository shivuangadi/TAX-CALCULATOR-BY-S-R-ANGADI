import type { SalaryTotals } from './salaryEngine';
import { getTaxRule, type TaxRegime, type TaxRuleConfig, type TaxSlab } from './taxRules';

export interface TaxAdditionalInputs {
  pensionIncome: number;
  exemptionsUs10: number; // HRA, Conveyance Allowance (PH) and Others
  phExemption: number;
  otherIncome: number; // Income from other than 'Salaries' including House Property
  sec24HomeLoanInterest: number; // Max Rs 2,00,000 (Old Regime)
  sec80GDonations: number;
  sec80CCD1B: number; // Max Rs 50,000 (Old Regime)
  sec80DMedical: number; // Optional medical insurance (Old Regime)
  // Manual 80C investments supplementing salary-linked GIS, GPF, NPS, LIC, KGID
  nsc: number;
  tuitionFee: number;
  otherInsurance: number;
  houseLoanPrincipal: number;
  pli: number;
  licByHand: number;
  ppfAndOther: number;
  extraAdvanceTax: number; // Optional advance/self-assessment tax paid outside monthly IT column
  interestUs234C: number;
}

export const DEFAULT_TAX_ADDITIONAL_INPUTS: TaxAdditionalInputs = {
  pensionIncome: 0,
  exemptionsUs10: 0,
  phExemption: 0,
  otherIncome: 0,
  sec24HomeLoanInterest: 0,
  sec80GDonations: 0,
  sec80CCD1B: 0,
  sec80DMedical: 0,
  nsc: 0,
  tuitionFee: 0,
  otherInsurance: 0,
  houseLoanPrincipal: 0,
  pli: 0,
  licByHand: 0,
  ppfAndOther: 0,
  extraAdvanceTax: 0,
  interestUs234C: 0,
};

export interface SlabCalculationRow {
  slab: TaxSlab;
  taxableInSlab: number;
  taxAmount: number;
}

export interface Investment80CSummary {
  gis: number;
  gpf: number;
  nps: number;
  nsc: number;
  lic: number;
  tuitionFee: number;
  otherInsurance: number;
  houseLoanPrincipal: number;
  kgid: number;
  pli: number;
  licByHand: number;
  ppfAndOther: number;
  grossTotal80C: number;
  eligible80CCE: number; // Capped at 1,50,000 under Old Regime; 0 under New Regime
}

export interface IncomeTaxComputationResult {
  rule: TaxRuleConfig;
  salaryAsPerForm16: number;
  pensionIncome: number;
  ptDeductionApplied: number;
  exemptionsUs10Applied: number;
  phExemptionApplied: number;
  standardDeductionApplied: number;
  incomeChargeableUnderSalaries: number;
  otherIncome: number;
  grossTotalIncome: number;
  sec24Applied: number;
  sec80GApplied: number;
  sec80CCD1BApplied: number;
  sec80DApplied: number;
  investments80C: Investment80CSummary;
  totalChapterVIADeductions: number;
  taxableTotalIncome: number;
  slabBreakdown: SlabCalculationRow[];
  taxBeforeRebate: number;
  rebate87A: number;
  marginalRelief87A: number;
  taxAfterRebate: number;
  healthAndEducationCess: number;
  taxWithCess: number;
  advanceTaxPaid: number;
  interestUs234C: number;
  balanceTaxPayable: number; // Positive = payable, Negative = refund due
  estimatedMonthlyTds: number;
}

export interface TaxRegimeComparison {
  financialYearId: string;
  newRegime: IncomeTaxComputationResult;
  oldRegime: IncomeTaxComputationResult;
  taxDifference: number; // Positive means New Regime saves more; Negative means Old saves more
  recommendedRegime: TaxRegime;
  savingsAmount: number;
}

function cleanNonNegative(val: number): number {
  if (!Number.isFinite(val) || val < 0) return 0;
  return Math.round(val);
}

/**
 * Computes deterministic Indian Income Tax matching official Income Tax Act rules
 * and the exact line-by-line format of the Karnataka Govt Employee Tax Statement.
 */
export function computeIncomeTax(
  salaryTotals: SalaryTotals,
  inputs: TaxAdditionalInputs,
  rule: TaxRuleConfig,
): IncomeTaxComputationResult {
  const salaryAsPerForm16 = cleanNonNegative(salaryTotals.grossSalary);
  const pensionIncome = cleanNonNegative(inputs.pensionIncome);

  const ptDeductionApplied = rule.allowProfessionalTaxDeduction
    ? cleanNonNegative(salaryTotals.pt)
    : 0;

  const exemptionsUs10Applied = rule.allowSection10Exemptions
    ? cleanNonNegative(inputs.exemptionsUs10)
    : 0;

  const phExemptionApplied = rule.allowSection10Exemptions
    ? cleanNonNegative(inputs.phExemption)
    : 0;

  const grossSalaryAndPension = salaryAsPerForm16 + pensionIncome;
  const standardDeductionApplied =
    grossSalaryAndPension > 0
      ? Math.min(rule.standardDeduction, Math.max(0, grossSalaryAndPension - ptDeductionApplied - exemptionsUs10Applied - phExemptionApplied))
      : 0;

  const incomeChargeableUnderSalaries = Math.max(
    0,
    grossSalaryAndPension -
      ptDeductionApplied -
      exemptionsUs10Applied -
      phExemptionApplied -
      standardDeductionApplied,
  );

  const otherIncome = cleanNonNegative(inputs.otherIncome);
  const grossTotalIncome = incomeChargeableUnderSalaries + otherIncome;

  // Deductions u/s 24(b), 80G, 80CCD(1B), 80D, and 80CCE (Old Regime only)
  const sec24Applied = rule.allowChapterVIADeductions
    ? Math.min(rule.section24bLimit, cleanNonNegative(inputs.sec24HomeLoanInterest))
    : 0;

  const sec80GApplied = rule.allowChapterVIADeductions
    ? cleanNonNegative(inputs.sec80GDonations)
    : 0;

  const sec80CCD1BApplied = rule.allowChapterVIADeductions
    ? Math.min(rule.section80CCD1BLimit, cleanNonNegative(inputs.sec80CCD1B))
    : 0;

  const sec80DApplied = rule.allowChapterVIADeductions
    ? cleanNonNegative(inputs.sec80DMedical)
    : 0;

  const gis = cleanNonNegative(salaryTotals.gis);
  const gpf = cleanNonNegative(salaryTotals.gpf);
  const nps = cleanNonNegative(salaryTotals.nps + salaryTotals.npsArr);
  const lic = cleanNonNegative(salaryTotals.lic);
  const kgid = cleanNonNegative(salaryTotals.kgid);
  const nsc = cleanNonNegative(inputs.nsc);
  const tuitionFee = cleanNonNegative(inputs.tuitionFee);
  const otherInsurance = cleanNonNegative(inputs.otherInsurance);
  const houseLoanPrincipal = cleanNonNegative(inputs.houseLoanPrincipal);
  const pli = cleanNonNegative(inputs.pli);
  const licByHand = cleanNonNegative(inputs.licByHand);
  const ppfAndOther = cleanNonNegative(inputs.ppfAndOther);

  const grossTotal80C =
    gis +
    gpf +
    nps +
    nsc +
    lic +
    tuitionFee +
    otherInsurance +
    houseLoanPrincipal +
    kgid +
    pli +
    licByHand +
    ppfAndOther;

  const eligible80CCE = rule.allowChapterVIADeductions
    ? Math.min(rule.section80CCELimit, grossTotal80C)
    : 0;

  const totalChapterVIADeductions =
    sec24Applied + sec80GApplied + sec80CCD1BApplied + sec80DApplied + eligible80CCE;

  const rawTaxable = Math.max(0, grossTotalIncome - totalChapterVIADeductions);
  const taxableTotalIncome =
    rule.roundingRule === 'sec_288A_nearest_10'
      ? Math.round(rawTaxable / 10) * 10
      : Math.round(rawTaxable);

  // Slab-by-slab computation
  const slabBreakdown: SlabCalculationRow[] = rule.slabs.map((slab) => {
    const upperBound = slab.max ?? Number.POSITIVE_INFINITY;
    const taxableInSlab =
      taxableTotalIncome > slab.slabFloor
        ? Math.min(taxableTotalIncome, upperBound) - slab.slabFloor
        : 0;

    // For display parity with official sheet: first Nil slab shows 0 taxable in slab
    const displayTaxableInSlab = slab.ratePercent === 0 ? 0 : Math.max(0, taxableInSlab);
    const taxAmount = Math.round((displayTaxableInSlab * slab.ratePercent) / 100);

    return {
      slab,
      taxableInSlab: displayTaxableInSlab,
      taxAmount,
    };
  });

  const taxBeforeRebate = slabBreakdown.reduce((sum, item) => sum + item.taxAmount, 0);

  // Section 87A Rebate & Marginal Relief
  let rebate87A = 0;
  let marginalRelief87A = 0;

  if (taxableTotalIncome <= rule.rebate87AThreshold) {
    rebate87A = Math.min(taxBeforeRebate, rule.rebate87AMaxAmount);
  } else if (rule.hasMarginalRelief87A) {
    // Under New Regime Section 87A proviso: tax payable cannot exceed income in excess of threshold
    const excessIncome = taxableTotalIncome - rule.rebate87AThreshold;
    if (taxBeforeRebate > excessIncome) {
      marginalRelief87A = taxBeforeRebate - excessIncome;
      rebate87A = marginalRelief87A;
    }
  }

  const taxAfterRebate = Math.max(0, taxBeforeRebate - rebate87A);
  const healthAndEducationCess = Math.round((taxAfterRebate * rule.cessRatePercent) / 100);
  const taxWithCess = taxAfterRebate + healthAndEducationCess;

  const advanceTaxPaid = cleanNonNegative(salaryTotals.it) + cleanNonNegative(inputs.extraAdvanceTax);
  const interestUs234C = cleanNonNegative(inputs.interestUs234C);
  const balanceTaxPayable = taxWithCess - advanceTaxPaid + interestUs234C;
  const estimatedMonthlyTds = taxWithCess > 0 ? Math.round(taxWithCess / 12) : 0;

  return {
    rule,
    salaryAsPerForm16,
    pensionIncome,
    ptDeductionApplied,
    exemptionsUs10Applied,
    phExemptionApplied,
    standardDeductionApplied,
    incomeChargeableUnderSalaries,
    otherIncome,
    grossTotalIncome,
    sec24Applied,
    sec80GApplied,
    sec80CCD1BApplied,
    sec80DApplied,
    investments80C: {
      gis,
      gpf,
      nps,
      nsc,
      lic,
      tuitionFee,
      otherInsurance,
      houseLoanPrincipal,
      kgid,
      pli,
      licByHand,
      ppfAndOther,
      grossTotal80C,
      eligible80CCE,
    },
    totalChapterVIADeductions,
    taxableTotalIncome,
    slabBreakdown,
    taxBeforeRebate,
    rebate87A,
    marginalRelief87A,
    taxAfterRebate,
    healthAndEducationCess,
    taxWithCess,
    advanceTaxPaid,
    interestUs234C,
    balanceTaxPayable,
    estimatedMonthlyTds,
  };
}

/**
 * Compares both Old and New tax regimes for a given Financial Year.
 */
export function compareTaxRegimes(
  salaryTotals: SalaryTotals,
  inputs: TaxAdditionalInputs,
  financialYearId: string,
): TaxRegimeComparison {
  const newRule = getTaxRule(financialYearId, 'new');
  const oldRule = getTaxRule(financialYearId, 'old');

  const newRegime = computeIncomeTax(salaryTotals, inputs, newRule);
  const oldRegime = computeIncomeTax(salaryTotals, inputs, oldRule);

  const taxDifference = oldRegime.taxWithCess - newRegime.taxWithCess;
  const recommendedRegime: TaxRegime =
    newRegime.taxWithCess <= oldRegime.taxWithCess ? 'new' : 'old';
  const savingsAmount = Math.abs(taxDifference);

  return {
    financialYearId,
    newRegime,
    oldRegime,
    taxDifference,
    recommendedRegime,
    savingsAmount,
  };
}
