import { PDFDocument } from "pdf-lib";
import type { PageOperation } from "./types";
import { loadPdf } from "./load-pdf";
import { parsePageList } from "./page-selection";

export async function runPageOperation(
  file: File,
  operation: PageOperation,
  pageInput: string,
): Promise<Uint8Array> {
  const pdf = await loadPdf(file);
  const pageCount = pdf.getPageCount();
  if (pageCount === 0) throw new Error("This PDF does not contain any pages.");

  const selectedPages = parsePageList(pageInput, pageCount);
  if (operation === "delete") {
    const removedPages = new Set(selectedPages);
    const remainingPages = pdf.getPageIndices().filter((index) => !removedPages.has(index));
    if (remainingPages.length === 0) throw new Error("Keep at least one page in the PDF.");
    return copyPages(pdf, remainingPages);
  }

  if (operation === "reorder") {
    const uniquePages = new Set(selectedPages);
    if (uniquePages.size !== pageCount || selectedPages.length !== pageCount) {
      throw new Error(`List every page from 1 to ${pageCount} exactly once to reorder the document.`);
    }
  }
  return copyPages(pdf, selectedPages);
}

async function copyPages(source: PDFDocument, indexes: number[]): Promise<Uint8Array> {
  const result = await PDFDocument.create();
  const pages = await result.copyPages(source, indexes);
  pages.forEach((page) => result.addPage(page));
  return result.save();
}
