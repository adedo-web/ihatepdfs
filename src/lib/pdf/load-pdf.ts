import { PDFDocument } from "pdf-lib";

export async function loadPdf(file: File): Promise<PDFDocument> {
  return PDFDocument.load(await file.arrayBuffer());
}
