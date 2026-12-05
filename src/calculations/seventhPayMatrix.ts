/**
 * Official Karnataka 7th Pay Commission Master Scale — Pay Stages & Annual Increments
 * Source: 7th Pay Fitment Details As Per G.O. FD 21 SRP 2024, Bangalore Dated: 22nd July 2024
 *
 * Master Scale:
 * 27000 - 650 - 29600 - 725 - 32500 - 800 - 35700 - 900 - 39300 - 1000 - 43300 -
 * 1125 - 47800 - 1250 - 52800 - 1375 - 58300 - 1500 - 64300 - 1650 - 74200 -
 * 1900 - 85600 - 2300 - 99400 - 2700 - 115600 - 3100 - 134200 - 3500 - 155200 -
 * 4000 - 179200 - 4500 - 206200 - 5000 - 241200
 */

export interface SeventhPaySlab {
  fromBasic: number;
  toBasicExclusive: number;
  increment: number;
  firstStageAfterJump: number;
}

export interface SeventhPayStageRow {
  stageNumber: number;
  basicPay: number;
  nextIncrement: number;
  nextBasicPay: number;
  isSlabTransition: boolean;
}

export interface SeventhPayIncrementLookup {
  currentBasic: number;
  incrementAmount: number;
  nextBasic: number;
  matchedExactStage: boolean;
  stageNumber: number | null;
  isMaxStage: boolean;
  isSlabJump: boolean;
  slabLabel: string;
}

export const SEVENTH_PAY_GO_REFERENCE = 'G.O. FD 21 SRP 2024 (Dated 22nd July 2024)';

export const SEVENTH_PAY_SLABS: SeventhPaySlab[] = [
  { fromBasic: 27000, toBasicExclusive: 29600, increment: 650, firstStageAfterJump: 27000 },
  { fromBasic: 29600, toBasicExclusive: 32500, increment: 725, firstStageAfterJump: 30325 },
  { fromBasic: 32500, toBasicExclusive: 35700, increment: 800, firstStageAfterJump: 33300 },
  { fromBasic: 35700, toBasicExclusive: 39300, increment: 900, firstStageAfterJump: 36600 },
  { fromBasic: 39300, toBasicExclusive: 43300, increment: 1000, firstStageAfterJump: 40300 },
  { fromBasic: 43300, toBasicExclusive: 47800, increment: 1125, firstStageAfterJump: 44425 },
  { fromBasic: 47800, toBasicExclusive: 52800, increment: 1250, firstStageAfterJump: 49050 },
  { fromBasic: 52800, toBasicExclusive: 58300, increment: 1375, firstStageAfterJump: 54175 },
  { fromBasic: 58300, toBasicExclusive: 64300, increment: 1500, firstStageAfterJump: 59800 },
  { fromBasic: 64300, toBasicExclusive: 74200, increment: 1650, firstStageAfterJump: 65950 },
  { fromBasic: 74200, toBasicExclusive: 85600, increment: 1900, firstStageAfterJump: 76100 },
  { fromBasic: 85600, toBasicExclusive: 99400, increment: 2300, firstStageAfterJump: 87900 },
  { fromBasic: 99400, toBasicExclusive: 115600, increment: 2700, firstStageAfterJump: 102100 },
  { fromBasic: 115600, toBasicExclusive: 134200, increment: 3100, firstStageAfterJump: 118700 },
  { fromBasic: 134200, toBasicExclusive: 155200, increment: 3500, firstStageAfterJump: 137700 },
  { fromBasic: 155200, toBasicExclusive: 179200, increment: 4000, firstStageAfterJump: 159200 },
  { fromBasic: 179200, toBasicExclusive: 206200, increment: 4500, firstStageAfterJump: 183700 },
  { fromBasic: 206200, toBasicExclusive: 241200, increment: 5000, firstStageAfterJump: 211200 },
];

/**
 * Complete verified list of all 92 official Pay Stages from the Karnataka 7th Pay Fitment Chart.
 */
export const SEVENTH_PAY_STAGES: readonly number[] = [
  // Column 1 (33 stages)
  27000, 27650, 28300, 28950, 29600,
  30325, 31050, 31775, 32500,
  33300, 34100, 34900, 35700,
  36600, 37500, 38400, 39300,
  40300, 41300, 42300, 43300,
  44425, 45550, 46675, 47800,
  49050, 50300, 51550, 52800,
  54175, 55550, 56925, 58300,
  // Column 2 (34 stages)
  59800, 61300, 62800, 64300,
  65950, 67600, 69250, 70900, 72550, 74200,
  76100, 78000, 79900, 81800, 83700, 85600,
  87900, 90200, 92500, 94800, 97100, 99400,
  102100, 104800, 107500, 110200, 112900, 115600,
  118700, 121800, 124900, 128000, 131100, 134200,
  // Column 3 (25 stages)
  137700, 141200, 144700, 148200, 151700, 155200,
  159200, 163200, 167200, 171200, 175200, 179200,
  183700, 188200, 192700, 197200, 201700, 206200,
  211200, 216200, 221200, 226200, 231200, 236200, 241200,
] as const;

export const SEVENTH_PAY_MIN_BASIC = SEVENTH_PAY_STAGES[0]; // 27,000
export const SEVENTH_PAY_MAX_BASIC = SEVENTH_PAY_STAGES[SEVENTH_PAY_STAGES.length - 1]; // 2,41,200

const STAGE_INDEX_MAP = new Map<number, number>(
  SEVENTH_PAY_STAGES.map((stage, idx) => [stage, idx]),
);

/**
 * Full structured stage table for reference display in the UI.
 */
export const SEVENTH_PAY_STAGE_ROWS: SeventhPayStageRow[] = SEVENTH_PAY_STAGES.map(
  (basicPay, idx) => {
    const isLast = idx === SEVENTH_PAY_STAGES.length - 1;
    const nextBasicPay = isLast ? basicPay : SEVENTH_PAY_STAGES[idx + 1];
    const nextIncrement = isLast ? 0 : nextBasicPay - basicPay;
    const prevIncrement = idx > 0 ? basicPay - SEVENTH_PAY_STAGES[idx - 1] : nextIncrement;
    return {
      stageNumber: idx + 1,
      basicPay,
      nextIncrement,
      nextBasicPay,
      isSlabTransition: idx === 0 || (!isLast && nextIncrement !== prevIncrement),
    };
  },
);

/**
 * Resolves the exact Karnataka 7th Pay Commission annual increment for a given Basic Pay:
 * - For any exact stage (27,000 .. 2,36,200): returns the exact next stage jump
 *   (including automatic rate transitions at 29,600 -> +725, 58,300 -> +1,500, 64,300 -> +1,650, etc.).
 * - For the top stage (2,41,200): returns 0 with isMaxStage = true.
 * - For any intermediate custom value within 27,000..2,41,199: resolves the active slab increment rate.
 * - For values < 27,000 or invalid: returns null.
 */
export function lookupSeventhPayIncrement(basicPay: number): SeventhPayIncrementLookup | null {
  if (!Number.isFinite(basicPay) || basicPay < SEVENTH_PAY_MIN_BASIC) {
    return null;
  }

  const cleanBasic = Math.round(basicPay);

  // Exact stage match in the 92-stage official chart
  const exactIdx = STAGE_INDEX_MAP.get(cleanBasic);
  if (exactIdx !== undefined) {
    if (exactIdx === SEVENTH_PAY_STAGES.length - 1) {
      return {
        currentBasic: cleanBasic,
        incrementAmount: 0,
        nextBasic: cleanBasic,
        matchedExactStage: true,
        stageNumber: exactIdx + 1,
        isMaxStage: true,
        isSlabJump: false,
        slabLabel: `₹${SEVENTH_PAY_MAX_BASIC.toLocaleString('en-IN')} (Max Stage)`,
      };
    }

    const nextBasic = SEVENTH_PAY_STAGES[exactIdx + 1];
    const incrementAmount = nextBasic - cleanBasic;
    const prevIncrement = exactIdx > 0 ? cleanBasic - SEVENTH_PAY_STAGES[exactIdx - 1] : incrementAmount;
    const slab = SEVENTH_PAY_SLABS.find(
      (s) => cleanBasic >= s.fromBasic && cleanBasic < s.toBasicExclusive,
    );

    return {
      currentBasic: cleanBasic,
      incrementAmount,
      nextBasic,
      matchedExactStage: true,
      stageNumber: exactIdx + 1,
      isMaxStage: false,
      isSlabJump: exactIdx > 0 && incrementAmount !== prevIncrement,
      slabLabel: slab
        ? `₹${slab.fromBasic.toLocaleString('en-IN')} – ₹${slab.toBasicExclusive.toLocaleString('en-IN')} (+₹${slab.increment.toLocaleString('en-IN')})`
        : `+₹${incrementAmount.toLocaleString('en-IN')}`,
    };
  }

  // Intermediate Basic Pay inside the 7th Pay range -> use active slab rate
  const matchedSlab = SEVENTH_PAY_SLABS.find(
    (s) => cleanBasic >= s.fromBasic && cleanBasic < s.toBasicExclusive,
  );
  if (matchedSlab) {
    return {
      currentBasic: cleanBasic,
      incrementAmount: matchedSlab.increment,
      nextBasic: cleanBasic + matchedSlab.increment,
      matchedExactStage: false,
      stageNumber: null,
      isMaxStage: false,
      isSlabJump: false,
      slabLabel: `₹${matchedSlab.fromBasic.toLocaleString('en-IN')} – ₹${matchedSlab.toBasicExclusive.toLocaleString('en-IN')} (+₹${matchedSlab.increment.toLocaleString('en-IN')})`,
    };
  }

  // Above 2,41,200 (rare custom/stagnation case)
  return {
    currentBasic: cleanBasic,
    incrementAmount: 5000,
    nextBasic: cleanBasic + 5000,
    matchedExactStage: false,
    stageNumber: null,
    isMaxStage: false,
    isSlabJump: false,
    slabLabel: `Above ₹${SEVENTH_PAY_MAX_BASIC.toLocaleString('en-IN')} (+₹5,000)`,
  };
}
