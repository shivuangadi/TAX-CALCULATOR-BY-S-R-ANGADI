import {
  exportPagesToA4Pdf,
  shareElementAsWhatsAppImage,
  type WhatsAppShareResult,
} from './pdfCore';

export interface IncomeTaxExportMeta {
  employeeName: string;
  kgidNo: string;
  financialYear: string;
  regime: 'old' | 'new';
}

function buildTaxFilename(meta: IncomeTaxExportMeta): string {
  const idPart = meta.kgidNo.trim() || meta.employeeName.trim() || 'Employee';
  return `Income_Tax_Statement_${idPart}_FY_${meta.financialYear}_${meta.regime.toUpperCase()}`;
}

/**
 * Dedicated 2-Page A4 Portrait PDF helper for the Official Income Tax Calculation Statement.
 * Fits Page 1 (Salary Particulars) and Page 2 (Tax Computation & Declaration) with 1cm (10mm) L/R margins.
 */
export async function downloadIncomeTaxStatementA4Pdf(
  pageElements: HTMLElement[],
  meta: IncomeTaxExportMeta,
): Promise<string> {
  return exportPagesToA4Pdf(pageElements, {
    filename: buildTaxFilename(meta),
    orientation: 'portrait',
    marginXMm: 10,
    marginYMm: 8,
  });
}

/**
 * Separate WhatsApp Image Share helper for the Official Income Tax Calculation Statement.
 */
export async function shareIncomeTaxStatementWhatsAppImage(
  statementElement: HTMLElement,
  meta: IncomeTaxExportMeta,
): Promise<WhatsAppShareResult> {
  return shareElementAsWhatsAppImage(statementElement, {
    filename: buildTaxFilename(meta),
    title: `Income Tax Calculation — FY ${meta.financialYear}`,
    text: `Income Tax Statement (${meta.employeeName || 'Govt Employee'}) — FY ${meta.financialYear}`,
  });
}
