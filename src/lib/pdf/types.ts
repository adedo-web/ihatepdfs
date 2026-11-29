export type PdfOperation = "merge" | "extract" | "reorder" | "rotate" | "delete" | "watermark";

export type PageOperation = Extract<PdfOperation, "extract" | "reorder" | "delete">;
export type DocumentOperation = Extract<PdfOperation, "rotate" | "watermark">;

export type PdfOperationOptions = {
  pages?: string;
  rotation?: 90 | 180 | 270;
  watermark?: string;
};
