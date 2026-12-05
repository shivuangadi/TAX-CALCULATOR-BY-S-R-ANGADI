const ONES = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
];

const TENS = [
  '',
  '',
  'Twenty',
  'Thirty',
  'Forty',
  'Fifty',
  'Sixty',
  'Seventy',
  'Eighty',
  'Ninety',
];

function convertBelowThousand(n: number): string {
  const parts: string[] = [];
  const hundreds = Math.floor(n / 100);
  const remainder = n % 100;

  if (hundreds > 0) {
    parts.push(`${ONES[hundreds]} Hundred`);
  }
  if (remainder > 0) {
    if (remainder < 20) {
      parts.push(ONES[remainder]);
    } else {
      const tens = Math.floor(remainder / 10);
      const units = remainder % 10;
      parts.push(units > 0 ? `${TENS[tens]} ${ONES[units]}` : TENS[tens]);
    }
  }
  return parts.join(' ');
}

/**
 * Converts a non-negative integer into Indian Numbering System words
 * (Crore, Lakh, Thousand, Hundred).
 */
export function numberToIndianWords(amount: number): string {
  const value = Math.round(Math.abs(amount));
  if (!Number.isFinite(value) || value === 0) {
    return 'Zero';
  }

  const parts: string[] = [];
  const crores = Math.floor(value / 10000000);
  const lakhs = Math.floor((value % 10000000) / 100000);
  const thousands = Math.floor((value % 100000) / 1000);
  const remainder = value % 1000;

  if (crores > 0) {
    parts.push(`${numberToIndianWords(crores)} Crore`);
  }
  if (lakhs > 0) {
    parts.push(`${convertBelowThousand(lakhs)} Lakh`);
  }
  if (thousands > 0) {
    parts.push(`${convertBelowThousand(thousands)} Thousand`);
  }
  if (remainder > 0) {
    parts.push(convertBelowThousand(remainder));
  }

  return parts.join(' ').trim();
}

/**
 * Formats an amount in parenthesized Indian Rupees words:
 * - 0     -> "(Zero Rupees)"
 * - 2000  -> "(Two Thousand Rupees Only)"
 */
export function formatRupeesInWords(amount: number): string {
  const value = Math.round(Math.abs(amount));
  if (!Number.isFinite(value) || value === 0) {
    return '(Zero Rupees)';
  }
  return `(${numberToIndianWords(value)} Rupees Only)`;
}

/**
 * Formats an amount with figures and words together:
 * - 0     -> "Rs. 0 (Zero Rupees)"
 * - 2000  -> "Rs. 2,000 (Two Thousand Rupees Only)"
 */
export function formatRupeesWithWords(amount: number): string {
  const value = Math.round(Math.abs(amount));
  if (!Number.isFinite(value) || value === 0) {
    return 'Rs. 0 (Zero Rupees)';
  }
  return `Rs. ${value.toLocaleString('en-IN')} (${numberToIndianWords(value)} Rupees Only)`;
}
