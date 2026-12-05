export type TaxRegime = 'new' | 'old';

export interface TaxSlab {
  min: number; // inclusive lower bound for display (e.g., 0, 400001)
  max: number | null; // inclusive upper bound (e.g., 400000), null for unbounded top slab
  slabFloor: number; // arithmetic lower bound (0, 400000, 800000...)
  ratePercent: number;
  labelEn: string;
  labelKn: string;
}

export interface TaxRuleConfig {
  id: string;
  financialYearId: string;
  financialYear: string;
  assessmentYear: string;
  startYear: number;
  endYear: number;
  regime: TaxRegime;
  slabs: TaxSlab[];
  standardDeduction: number;
  allowProfessionalTaxDeduction: boolean;
  allowSection10Exemptions: boolean;
  allowChapterVIADeductions: boolean;
  section80CCELimit: number;
  section24bLimit: number;
  section80CCD1BLimit: number;
  rebate87AThreshold: number;
  rebate87AMaxAmount: number;
  hasMarginalRelief87A: boolean;
  cessRatePercent: number;
  roundingRule: 'sec_288A_nearest_10' | 'exact_rupee';
  sourceReference: string;
  sourceUrl: string;
  verificationStatus: 'verified' | 'unverified';
  verifiedDate: string;
}

const OLD_REGIME_SLABS_BELOW_60: TaxSlab[] = [
  {
    min: 0,
    max: 250000,
    slabFloor: 0,
    ratePercent: 0,
    labelEn: 'Rs 0 to Rs 250000',
    labelKn: 'ರೂ. 0 ರಿಂದ ರೂ. 2,50,000',
  },
  {
    min: 250001,
    max: 500000,
    slabFloor: 250000,
    ratePercent: 5,
    labelEn: 'Rs 250001 to Rs 500000',
    labelKn: 'ರೂ. 2,50,001 ರಿಂದ ರೂ. 5,00,000',
  },
  {
    min: 500001,
    max: 1000000,
    slabFloor: 500000,
    ratePercent: 20,
    labelEn: 'Rs 500001 to Rs 1000000',
    labelKn: 'ರೂ. 5,00,001 ರಿಂದ ರೂ. 10,00,000',
  },
  {
    min: 1000001,
    max: null,
    slabFloor: 1000000,
    ratePercent: 30,
    labelEn: 'Rs 1000000 Above',
    labelKn: 'ರೂ. 10,00,000 ಮೇಲ್ಪಟ್ಟು',
  },
];

const NEW_REGIME_SLABS_FY25_26_ONWARDS: TaxSlab[] = [
  {
    min: 0,
    max: 400000,
    slabFloor: 0,
    ratePercent: 0,
    labelEn: 'Rs 0 to Rs 400000',
    labelKn: 'ರೂ. 0 ರಿಂದ ರೂ. 4,00,000',
  },
  {
    min: 400001,
    max: 800000,
    slabFloor: 400000,
    ratePercent: 5,
    labelEn: 'Rs 400001 to Rs 800000',
    labelKn: 'ರೂ. 4,00,001 ರಿಂದ ರೂ. 8,00,000',
  },
  {
    min: 800001,
    max: 1200000,
    slabFloor: 800000,
    ratePercent: 10,
    labelEn: 'Rs 800001 to Rs 1200000',
    labelKn: 'ರೂ. 8,00,001 ರಿಂದ ರೂ. 12,00,000',
  },
  {
    min: 1200001,
    max: 1600000,
    slabFloor: 1200000,
    ratePercent: 15,
    labelEn: 'Rs 1200001 to Rs 1600000',
    labelKn: 'ರೂ. 12,00,001 ರಿಂದ ರೂ. 16,00,000',
  },
  {
    min: 1600001,
    max: 2000000,
    slabFloor: 1600000,
    ratePercent: 20,
    labelEn: 'Rs 1600001 to Rs 2000000',
    labelKn: 'ರೂ. 16,00,001 ರಿಂದ ರೂ. 20,00,000',
  },
  {
    min: 2000001,
    max: 2400000,
    slabFloor: 2000000,
    ratePercent: 25,
    labelEn: 'Rs 2000001 to Rs 2400000',
    labelKn: 'ರೂ. 20,00,001 ರಿಂದ ರೂ. 24,00,000',
  },
  {
    min: 2400001,
    max: null,
    slabFloor: 2400000,
    ratePercent: 30,
    labelEn: 'Rs 2400000 Above',
    labelKn: 'ರೂ. 24,00,000 ಮೇಲ್ಪಟ್ಟು',
  },
];

const NEW_REGIME_SLABS_FY24_25: TaxSlab[] = [
  {
    min: 0,
    max: 300000,
    slabFloor: 0,
    ratePercent: 0,
    labelEn: 'Rs 0 to Rs 300000',
    labelKn: 'ರೂ. 0 ರಿಂದ ರೂ. 3,00,000',
  },
  {
    min: 300001,
    max: 700000,
    slabFloor: 300000,
    ratePercent: 5,
    labelEn: 'Rs 300001 to Rs 700000',
    labelKn: 'ರೂ. 3,00,001 ರಿಂದ ರೂ. 7,00,000',
  },
  {
    min: 700001,
    max: 1000000,
    slabFloor: 700000,
    ratePercent: 10,
    labelEn: 'Rs 700001 to Rs 1000000',
    labelKn: 'ರೂ. 7,00,001 ರಿಂದ ರೂ. 10,00,000',
  },
  {
    min: 1000001,
    max: 1200000,
    slabFloor: 1000000,
    ratePercent: 15,
    labelEn: 'Rs 1000001 to Rs 1200000',
    labelKn: 'ರೂ. 10,00,001 ರಿಂದ ರೂ. 12,00,000',
  },
  {
    min: 1200001,
    max: 1500000,
    slabFloor: 1200000,
    ratePercent: 20,
    labelEn: 'Rs 1200001 to Rs 1500000',
    labelKn: 'ರೂ. 12,00,001 ರಿಂದ ರೂ. 15,00,000',
  },
  {
    min: 1500001,
    max: null,
    slabFloor: 1500000,
    ratePercent: 30,
    labelEn: 'Rs 1500000 Above',
    labelKn: 'ರೂ. 15,00,000 ಮೇಲ್ಪಟ್ಟು',
  },
];

export const TAX_RULES_BY_FY: Record<string, Record<TaxRegime, TaxRuleConfig>> = {
  'FY2026-27': {
    new: {
      id: 'FY2026-27-new',
      financialYearId: 'FY2026-27',
      financialYear: '2026-27',
      assessmentYear: '2027-28',
      startYear: 2026,
      endYear: 2027,
      regime: 'new',
      slabs: NEW_REGIME_SLABS_FY25_26_ONWARDS,
      standardDeduction: 75000,
      allowProfessionalTaxDeduction: false,
      allowSection10Exemptions: false,
      allowChapterVIADeductions: false,
      section80CCELimit: 150000,
      section24bLimit: 200000,
      section80CCD1BLimit: 50000,
      rebate87AThreshold: 1200000,
      rebate87AMaxAmount: 60000,
      hasMarginalRelief87A: true,
      cessRatePercent: 4,
      roundingRule: 'exact_rupee',
      sourceReference: 'Income Tax Department of India — New Tax Regime (FY 2026-27 / AY 2027-28)',
      sourceUrl: 'https://www.incometax.gov.in/',
      verificationStatus: 'verified',
      verifiedDate: '2026-12-01',
    },
    old: {
      id: 'FY2026-27-old',
      financialYearId: 'FY2026-27',
      financialYear: '2026-27',
      assessmentYear: '2027-28',
      startYear: 2026,
      endYear: 2027,
      regime: 'old',
      slabs: OLD_REGIME_SLABS_BELOW_60,
      standardDeduction: 50000,
      allowProfessionalTaxDeduction: true,
      allowSection10Exemptions: true,
      allowChapterVIADeductions: true,
      section80CCELimit: 150000,
      section24bLimit: 200000,
      section80CCD1BLimit: 50000,
      rebate87AThreshold: 500000,
      rebate87AMaxAmount: 12500,
      hasMarginalRelief87A: false,
      cessRatePercent: 4,
      roundingRule: 'exact_rupee',
      sourceReference: 'Income Tax Department of India — Old Tax Regime (FY 2026-27 / AY 2027-28)',
      sourceUrl: 'https://www.incometax.gov.in/',
      verificationStatus: 'verified',
      verifiedDate: '2026-12-01',
    },
  },
  'FY2025-26': {
    new: {
      id: 'FY2025-26-new',
      financialYearId: 'FY2025-26',
      financialYear: '2025-26',
      assessmentYear: '2026-27',
      startYear: 2025,
      endYear: 2026,
      regime: 'new',
      slabs: NEW_REGIME_SLABS_FY25_26_ONWARDS,
      standardDeduction: 75000,
      allowProfessionalTaxDeduction: false,
      allowSection10Exemptions: false,
      allowChapterVIADeductions: false,
      section80CCELimit: 150000,
      section24bLimit: 200000,
      section80CCD1BLimit: 50000,
      rebate87AThreshold: 1200000,
      rebate87AMaxAmount: 60000,
      hasMarginalRelief87A: true,
      cessRatePercent: 4,
      roundingRule: 'exact_rupee',
      sourceReference: 'Finance Act, 2025 — Section 115BAC New Tax Regime (FY 2025-26 / AY 2026-27)',
      sourceUrl: 'https://www.incometax.gov.in/',
      verificationStatus: 'verified',
      verifiedDate: '2026-12-01',
    },
    old: {
      id: 'FY2025-26-old',
      financialYearId: 'FY2025-26',
      financialYear: '2025-26',
      assessmentYear: '2026-27',
      startYear: 2025,
      endYear: 2026,
      regime: 'old',
      slabs: OLD_REGIME_SLABS_BELOW_60,
      standardDeduction: 50000,
      allowProfessionalTaxDeduction: true,
      allowSection10Exemptions: true,
      allowChapterVIADeductions: true,
      section80CCELimit: 150000,
      section24bLimit: 200000,
      section80CCD1BLimit: 50000,
      rebate87AThreshold: 500000,
      rebate87AMaxAmount: 12500,
      hasMarginalRelief87A: false,
      cessRatePercent: 4,
      roundingRule: 'exact_rupee',
      sourceReference: 'Income Tax Act, 1961 — Old Tax Regime (FY 2025-26 / AY 2026-27)',
      sourceUrl: 'https://www.incometax.gov.in/',
      verificationStatus: 'verified',
      verifiedDate: '2026-12-01',
    },
  },
  'FY2024-25': {
    new: {
      id: 'FY2024-25-new',
      financialYearId: 'FY2024-25',
      financialYear: '2024-25',
      assessmentYear: '2025-26',
      startYear: 2024,
      endYear: 2025,
      regime: 'new',
      slabs: NEW_REGIME_SLABS_FY24_25,
      standardDeduction: 75000,
      allowProfessionalTaxDeduction: false,
      allowSection10Exemptions: false,
      allowChapterVIADeductions: false,
      section80CCELimit: 150000,
      section24bLimit: 200000,
      section80CCD1BLimit: 50000,
      rebate87AThreshold: 700000,
      rebate87AMaxAmount: 25000,
      hasMarginalRelief87A: true,
      cessRatePercent: 4,
      roundingRule: 'exact_rupee',
      sourceReference: 'Finance (No. 2) Act, 2024 — Section 115BAC New Tax Regime (FY 2024-25 / AY 2025-26)',
      sourceUrl: 'https://www.incometax.gov.in/',
      verificationStatus: 'verified',
      verifiedDate: '2026-12-01',
    },
    old: {
      id: 'FY2024-25-old',
      financialYearId: 'FY2024-25',
      financialYear: '2024-25',
      assessmentYear: '2025-26',
      startYear: 2024,
      endYear: 2025,
      regime: 'old',
      slabs: OLD_REGIME_SLABS_BELOW_60,
      standardDeduction: 50000,
      allowProfessionalTaxDeduction: true,
      allowSection10Exemptions: true,
      allowChapterVIADeductions: true,
      section80CCELimit: 150000,
      section24bLimit: 200000,
      section80CCD1BLimit: 50000,
      rebate87AThreshold: 500000,
      rebate87AMaxAmount: 12500,
      hasMarginalRelief87A: false,
      cessRatePercent: 4,
      roundingRule: 'exact_rupee',
      sourceReference: 'Income Tax Act, 1961 — Old Tax Regime (FY 2024-25 / AY 2025-26)',
      sourceUrl: 'https://www.incometax.gov.in/',
      verificationStatus: 'verified',
      verifiedDate: '2026-12-01',
    },
  },
};

export function getTaxRule(financialYearId: string, regime: TaxRegime): TaxRuleConfig {
  const fyRules = TAX_RULES_BY_FY[financialYearId] ?? TAX_RULES_BY_FY['FY2026-27'];
  return fyRules[regime];
}
