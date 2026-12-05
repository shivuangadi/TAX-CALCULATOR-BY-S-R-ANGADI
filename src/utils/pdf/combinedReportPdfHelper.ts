import { exportMixedPagesToA4Pdf, type MixedA4PageSpec } from './pdfCore';

export interface CombinedReportsExportMeta {
  employeeName: string;
  kgidNo: string;
  financialYear: string;
  regime: 'old' | 'new';
}

export interface CombinedReportElements {
  salarySheetEl: HTMLElement;
  form16Page1El: HTMLElement;
  form16Page2El: HTMLElement;
}

/**
 * Exports Annual Salary Sheet + Official Form No. 16 into ONE single 3-page A4 PDF bundle:
 *   - Page 1 (A4 Landscape): Annual Salary Sheet (ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿ)
 *   - Pages 2–3 (A4 Portrait): Official Form No. 16 (2 full-height pages with 1cm margins all around)
 */
export async function downloadCombinedEmployeeReportsPdf(
  elements: CombinedReportElements,
  meta: CombinedReportsExportMeta,
): Promise<string> {
  const idPart = meta.kgidNo.trim() || meta.employeeName.trim() || 'Employee';
  const filename = `Salary_Sheet_and_Form16_${idPart}_FY_${meta.financialYear}_${meta.regime.toUpperCase()}`;

  const pages: MixedA4PageSpec[] = [
    { element: elements.salarySheetEl, orientation: 'landscape', marginXMm: 10, marginYMm: 8 },
    { element: elements.form16Page1El, orientation: 'portrait', marginXMm: 10, marginYMm: 10 },
    { element: elements.form16Page2El, orientation: 'portrait', marginXMm: 10, marginYMm: 10 },
  ];

  return exportMixedPagesToA4Pdf(pages, filename);
}
