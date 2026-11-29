import { degrees, PDFDocument, rgb, StandardFonts } from "pdf-lib";

export type PdfOperation = "merge" | "extract" | "reorder" | "rotate" | "delete" | "watermark";

export type PdfOperationOptions = {
  pages?: string;
  rotation?: 90 | 180 | 270;
  watermark?: string;
};

function parsePageList(value: string, pageCount: number): number[] {
  const tokens = value.split(",").map((token) => token.trim()).filter(Boolean);
  if (tokens.length === 0) throw new Error("Enter at least one page number.");

  const pages: number[] = [];
  for (const token of tokens) {
    const range = /^(\d+)(?:\s*-\s*(\d+))?$/.exec(token);
    if (!range) throw new Error(`“${token}” is not a page number or range.`);

    const start = Number(range[1]);
    const end = Number(range[2] ?? range[1]);
    if (start < 1 || end < start || end > pageCount) {
      throw new Error(`Pages must be between 1 and ${pageCount}; ranges must go forwards.`);
    }
    for (let page = start; page <= end; page += 1) pages.push(page - 1);
  }
  return pages;
}

async function loadPdf(file: File): Promise<PDFDocument> {
  return PDFDocument.load(await file.arrayBuffer());
}

export async function runPdfOperation(
  files: File[],
  operation: PdfOperation,
  options: PdfOperationOptions = {},
): Promise<Uint8Array> {
  if (files.length === 0) throw new Error("Choose a PDF to get started.");

  if (operation === "merge") {
    if (files.length < 2) throw new Error("Choose at least two PDFs to merge.");
    const merged = await PDFDocument.create();
    for (const file of files) {
      const source = await loadPdf(file);
      const pages = await merged.copyPages(source, source.getPageIndices());
      pages.forEach((page) => merged.addPage(page));
    }
    return merged.save();
  }

  if (files.length !== 1) throw new Error("Choose exactly one PDF for this tool.");
  const pdf = await loadPdf(files[0]);
  const pageCount = pdf.getPageCount();
  if (pageCount === 0) throw new Error("This PDF does not contain any pages.");

  if (operation === "extract" || operation === "reorder") {
    const pageIndexes = parsePageList(options.pages ?? "", pageCount);
    if (operation === "reorder") {
      const uniquePages = new Set(pageIndexes);
      if (uniquePages.size !== pageCount || pageIndexes.length !== pageCount) {
        throw new Error(`List every page from 1 to ${pageCount} exactly once to reorder the document.`);
      }
    }
    const result = await PDFDocument.create();
    const copiedPages = await result.copyPages(pdf, pageIndexes);
    copiedPages.forEach((page) => result.addPage(page));
    return result.save();
  }

  if (operation === "delete") {
    const removedPages = new Set(parsePageList(options.pages ?? "", pageCount));
    const remainingPages = pdf.getPageIndices().filter((index) => !removedPages.has(index));
    if (remainingPages.length === 0) throw new Error("Keep at least one page in the PDF.");
    const result = await PDFDocument.create();
    const copiedPages = await result.copyPages(pdf, remainingPages);
    copiedPages.forEach((page) => result.addPage(page));
    return result.save();
  }

  if (operation === "rotate") {
    const rotation = options.rotation ?? 90;
    pdf.getPages().forEach((page) => {
      page.setRotation(degrees((page.getRotation().angle + rotation) % 360));
    });
    return pdf.save();
  }

  const text = options.watermark?.trim();
  if (!text) throw new Error("Enter watermark text.");
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  for (const page of pdf.getPages()) {
    const { width, height } = page.getSize();
    const size = Math.min(42, Math.max(18, width / 12));
    const textWidth = font.widthOfTextAtSize(text, size);
    page.drawText(text, {
      x: Math.max(12, (width - textWidth) / 2),
      y: height / 2,
      size,
      font,
      color: rgb(0.42, 0.42, 0.46),
      opacity: 0.28,
      rotate: degrees(-35),
    });
  }
  return pdf.save();
}
