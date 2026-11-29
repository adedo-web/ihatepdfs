import { degrees, rgb, StandardFonts } from "pdf-lib";
import type { DocumentOperation } from "./types";
import { loadPdf } from "./load-pdf";

export async function runDocumentOperation(
  file: File,
  operation: DocumentOperation,
  options: { rotation?: 90 | 180 | 270; watermark?: string },
): Promise<Uint8Array> {
  const pdf = await loadPdf(file);
  if (pdf.getPageCount() === 0) throw new Error("This PDF does not contain any pages.");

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
