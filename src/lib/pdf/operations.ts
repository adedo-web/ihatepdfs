import { mergePdfs } from "./merge";
import { runDocumentOperation } from "./document-operations";
import { runPageOperation } from "./page-operations";
import type { PdfOperation, PdfOperationOptions } from "./types";

export type { PdfOperation, PdfOperationOptions } from "./types";

export async function runPdfOperation(
  files: File[],
  operation: PdfOperation,
  options: PdfOperationOptions = {},
): Promise<Uint8Array> {
  if (files.length === 0) throw new Error("Choose a PDF to get started.");
  if (operation === "merge") return mergePdfs(files);
  if (files.length !== 1) throw new Error("Choose exactly one PDF for this tool.");

  if (operation === "extract" || operation === "reorder" || operation === "delete") {
    return runPageOperation(files[0], operation, options.pages ?? "");
  }
  return runDocumentOperation(files[0], operation, options);
}
