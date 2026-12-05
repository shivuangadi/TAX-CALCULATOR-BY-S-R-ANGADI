import {
  exportElementToA4Pdf,
  shareElementAsWhatsAppImage,
  type WhatsAppShareResult,
} from './pdfCore';

export interface SalarySheetExportMeta {
  employeeName: string;
  kgidNo: string;
  financialYear: string;
}

function buildSalaryFilename(meta: SalarySheetExportMeta): string {
  const idPart = meta.kgidNo.trim() || meta.employeeName.trim() || 'Employee';
  return `Annual_Salary_Sheet_${idPart}_FY_${meta.financialYear}`;
}

/**
 * Dedicated A4 Landscape PDF helper for the Annual Salary Sheet (ವೇತನ ಪಟ್ಟಿ).
 * Renders full-width on A4 Landscape with 1cm (10mm) left/right margins.
 */
export async function downloadAnnualSalarySheetA4Pdf(
  sheetElement: HTMLElement,
  meta: SalarySheetExportMeta,
): Promise<string> {
  return exportElementToA4Pdf(sheetElement, {
    filename: buildSalaryFilename(meta),
    orientation: 'landscape',
    marginXMm: 10,
    marginYMm: 8,
    fitSinglePage: true,
  });
}

/**
 * Separate WhatsApp Image Share helper for the Annual Salary Sheet.
 */
export async function shareAnnualSalarySheetWhatsAppImage(
  sheetElement: HTMLElement,
  meta: SalarySheetExportMeta,
): Promise<WhatsAppShareResult> {
  return shareElementAsWhatsAppImage(sheetElement, {
    filename: buildSalaryFilename(meta),
    title: `Annual Salary Sheet — FY ${meta.financialYear}`,
    text: `Annual Salary Particulars (${meta.employeeName || 'Govt Employee'}) — FY ${meta.financialYear}`,
  });
}
