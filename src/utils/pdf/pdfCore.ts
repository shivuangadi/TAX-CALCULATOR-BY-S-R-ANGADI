import { toBlob, toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';

export type A4Orientation = 'portrait' | 'landscape';

export interface A4ExportOptions {
  filename: string;
  orientation?: A4Orientation;
  /** Uniform margin fallback when marginXMm / marginYMm are not specified */
  marginMm?: number;
  /** Left and right margin in mm (default 10mm = 1cm) */
  marginXMm?: number;
  /** Top and bottom margin in mm (default 8mm) */
  marginYMm?: number;
  fitSinglePage?: boolean;
}

export interface MixedA4PageSpec {
  element: HTMLElement;
  orientation: A4Orientation;
  marginXMm?: number;
  marginYMm?: number;
}

export interface WhatsAppShareResult {
  method: 'web_share' | 'downloaded';
  filename: string;
}

function sanitizeFilename(name: string, ext: string): string {
  const clean = name
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '');
  const base = clean || 'document';
  return base.toLowerCase().endsWith(`.${ext}`) ? base : `${base}.${ext}`;
}

function triggerFileDownload(blobOrDataUrl: Blob | string, filename: string): void {
  const link = document.createElement('a');
  if (typeof blobOrDataUrl === 'string') {
    link.href = blobOrDataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } else {
    const objectUrl = URL.createObjectURL(blobOrDataUrl);
    link.href = objectUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 4000);
  }
}

function loadImageDimensions(dataUrl: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = (err) => reject(err);
    img.src = dataUrl;
  });
}

/**
 * Captures a DOM element to a crisp high-DPI PNG Data URL.
 * Strips screen card chrome (border, borderRadius, boxShadow, margin) so PDF pages sit cleanly edge-to-edge inside margins.
 * Uses skipFonts: true so html-to-image does not attempt cross-origin CSSStyleSheet.cssRules reads
 * or remote Google Fonts stylesheet fetches (which throw SecurityError / TypeError in sandboxed iframes).
 */
export async function captureElementToPng(element: HTMLElement): Promise<string> {
  return toPng(element, {
    backgroundColor: '#FFFFFF',
    pixelRatio: 2.2,
    skipFonts: true,
    fontEmbedCSS: '',
    style: {
      margin: '0',
      boxShadow: 'none',
      border: 'none',
      borderRadius: '0',
    },
  });
}

/**
 * Captures a DOM element to a crisp high-DPI PNG Blob.
 */
export async function captureElementToBlob(element: HTMLElement): Promise<Blob> {
  const blob = await toBlob(element, {
    backgroundColor: '#FFFFFF',
    pixelRatio: 2.2,
    skipFonts: true,
    fontEmbedCSS: '',
    style: {
      margin: '0',
      boxShadow: 'none',
      border: 'none',
      borderRadius: '0',
    },
  });

  if (!blob) {
    throw new Error('Failed to generate PNG image from document.');
  }
  return blob;
}

function drawPngFittedOnCurrentPage(
  pdf: jsPDF,
  pngDataUrl: string,
  imgPxW: number,
  imgPxH: number,
  marginXMm: number,
  marginYMm: number,
): void {
  const pageWidthMm = pdf.internal.pageSize.getWidth();
  const pageHeightMm = pdf.internal.pageSize.getHeight();
  const usableWidthMm = pageWidthMm - marginXMm * 2;
  const usableHeightMm = pageHeightMm - marginYMm * 2;

  const scale = Math.min(usableWidthMm / imgPxW, usableHeightMm / imgPxH);
  const drawW = imgPxW * scale;
  const drawH = imgPxH * scale;
  const offsetX = (pageWidthMm - drawW) / 2;
  pdf.addImage(pngDataUrl, 'PNG', offsetX, marginYMm, drawW, drawH, undefined, 'FAST');
}

/**
 * Exports a single DOM element into an exact A4 PDF file (default 1cm = 10mm L/R margins).
 * Works reliably inside iFrames where window.print() may be restricted.
 */
export async function exportElementToA4Pdf(
  element: HTMLElement,
  options: A4ExportOptions,
): Promise<string> {
  const orientation = options.orientation ?? 'portrait';
  const marginXMm = options.marginXMm ?? options.marginMm ?? 10;
  const marginYMm = options.marginYMm ?? options.marginMm ?? 8;
  const fitSinglePage = options.fitSinglePage ?? true;
  const filename = sanitizeFilename(options.filename, 'pdf');

  const pngDataUrl = await captureElementToPng(element);
  const { width: imgPxW, height: imgPxH } = await loadImageDimensions(pngDataUrl);

  const pdf = new jsPDF({
    orientation,
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  if (fitSinglePage) {
    drawPngFittedOnCurrentPage(pdf, pngDataUrl, imgPxW, imgPxH, marginXMm, marginYMm);
  } else {
    const pageWidthMm = pdf.internal.pageSize.getWidth();
    const pageHeightMm = pdf.internal.pageSize.getHeight();
    const usableWidthMm = pageWidthMm - marginXMm * 2;
    const usableHeightMm = pageHeightMm - marginYMm * 2;
    const drawW = usableWidthMm;
    const totalDrawH = (imgPxH * drawW) / imgPxW;
    let remainingH = totalDrawH;
    let yPosition = marginYMm;
    let pageIndex = 0;

    while (remainingH > 0) {
      if (pageIndex > 0) {
        pdf.addPage('a4', orientation);
      }
      pdf.addImage(pngDataUrl, 'PNG', marginXMm, yPosition, drawW, totalDrawH, undefined, 'FAST');
      remainingH -= usableHeightMm;
      yPosition -= usableHeightMm;
      pageIndex += 1;
    }
  }

  const pdfBlob = pdf.output('blob');
  triggerFileDownload(pdfBlob, filename);
  return filename;
}

/**
 * Exports multiple explicit A4 page sections (e.g., 2-page Tax Statement or 2-page Form 16)
 * into a single clean A4 PDF with exact 1cm (10mm) left & right margins.
 */
export async function exportPagesToA4Pdf(
  pageElements: HTMLElement[],
  options: Omit<A4ExportOptions, 'fitSinglePage'>,
): Promise<string> {
  const orientation = options.orientation ?? 'portrait';
  const marginXMm = options.marginXMm ?? options.marginMm ?? 10;
  const marginYMm = options.marginYMm ?? options.marginMm ?? 8;

  return exportMixedPagesToA4Pdf(
    pageElements.map((element) => ({
      element,
      orientation,
      marginXMm,
      marginYMm,
    })),
    options.filename,
  );
}

/**
 * Exports an ordered array of mixed-orientation A4 pages (e.g., Page 1 Landscape Salary Sheet +
 * Pages 2-3 Portrait Income Tax Statement + Pages 4-5 Portrait Form No. 16) into ONE single A4 PDF file.
 */
export async function exportMixedPagesToA4Pdf(
  pages: MixedA4PageSpec[],
  rawFilename: string,
): Promise<string> {
  if (pages.length === 0) {
    throw new Error('No pages supplied for PDF export.');
  }
  const filename = sanitizeFilename(rawFilename, 'pdf');

  const pdf = new jsPDF({
    orientation: pages[0].orientation,
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  for (let i = 0; i < pages.length; i++) {
    const spec = pages[i];
    if (i > 0) {
      pdf.addPage('a4', spec.orientation);
    }
    const pngDataUrl = await captureElementToPng(spec.element);
    const { width: imgPxW, height: imgPxH } = await loadImageDimensions(pngDataUrl);
    drawPngFittedOnCurrentPage(
      pdf,
      pngDataUrl,
      imgPxW,
      imgPxH,
      spec.marginXMm ?? 10,
      spec.marginYMm ?? 8,
    );
  }

  const pdfBlob = pdf.output('blob');
  triggerFileDownload(pdfBlob, filename);
  return filename;
}

/**
 * Exports a document node as a crisp PNG image for WhatsApp sharing.
 * Uses native Web Share API with image file when supported (mobile Android/iOS -> direct WhatsApp share),
 * and automatically downloads the PNG file on desktop/iframe browsers.
 */
export async function shareElementAsWhatsAppImage(
  element: HTMLElement,
  options: { filename: string; title: string; text: string },
): Promise<WhatsAppShareResult> {
  const filename = sanitizeFilename(options.filename, 'png');
  const blob = await captureElementToBlob(element);
  const file = new File([blob], filename, { type: 'image/png' });

  try {
    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.share === 'function' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [file] })
    ) {
      await navigator.share({
        title: options.title,
        text: options.text,
        files: [file],
      });
      return { method: 'web_share', filename };
    }
  } catch (err) {
    // If user canceled native share, stop cleanly; otherwise fall back to PNG download
    if (err instanceof Error && err.name === 'AbortError') {
      return { method: 'web_share', filename };
    }
  }

  triggerFileDownload(blob, filename);
  return { method: 'downloaded', filename };
}
