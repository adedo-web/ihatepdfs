import { PDFDocument } from "pdf-lib";
import { loadPdf } from "./load-pdf";

export async function mergePdfs(files: File[]): Promise<Uint8Array> {
  if (files.length < 2) throw new Error("Choose at least two PDFs to merge.");
  const merged = await PDFDocument.create();

  for (const file of files) {
    const source = await loadPdf(file);
    const pages = await merged.copyPages(source, source.getPageIndices());
    pages.forEach((page) => merged.addPage(page));
  }
  return merged.save();
}
