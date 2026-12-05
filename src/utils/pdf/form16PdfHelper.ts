import {
  exportPagesToA4Pdf,
  shareElementAsWhatsAppImage,
  type WhatsAppShareResult,
} from './pdfCore';

export interface Form16ExportMeta {
  employeeName: string;
  kgidNo: string;
  assessmentYear: string;
}

function buildForm16Filename(meta: Form16ExportMeta): string {
  const idPart = meta.kgidNo.trim() || meta.employeeName.trim() || 'Employee';
  return `Form_16_${idPart}_AY_${meta.assessmentYear}`;
}

/**
 * Dedicated 2-Page A4 Portrait PDF helper for Official Form No. 16 (Part A + Part B).
 * Uses exact 1cm (10mm) left & right margins for edge-to-edge readability.
 */
export async function downloadForm16A4Pdf(
  pageElements: HTMLElement[],
  meta: Form16ExportMeta,
): Promise<string> {
  return exportPagesToA4Pdf(pageElements, {
    filename: buildForm16Filename(meta),
    orientation: 'portrait',
    marginXMm: 10,
    marginYMm: 10,
  });
}

/**
 * Separate WhatsApp Image Share helper for Form No. 16.
 */
export async function shareForm16WhatsAppImage(
  form16Container: HTMLElement,
  meta: Form16ExportMeta,
): Promise<WhatsAppShareResult> {
  return shareElementAsWhatsAppImage(form16Container, {
    filename: buildForm16Filename(meta),
    title: `Form No. 16 — AY ${meta.assessmentYear}`,
    text: `Form No. 16 (${meta.employeeName || 'Govt Employee'}) — AY ${meta.assessmentYear}`,
  });
}
