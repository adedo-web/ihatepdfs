import type { ReactNode } from "react";
import type { PdfOperation } from "@/lib/pdf/operations";

export type Tool = { id: PdfOperation; label: string; description: string; icon: ReactNode };

const toolIcons: Record<PdfOperation, ReactNode> = {
  merge: <><rect x="3" y="4" width="13" height="16" rx="2" /><path d="M8 8h3M8 12h3" /><path d="M16 8h5v12a2 2 0 0 1-2 2h-9" /><path d="M18 12v5m-2.5-2.5h5" /></>,
  extract: <><path d="M7 3h7l5 5v5" /><path d="M14 3v5h5M7 8v13h10" /><path d="M14 15h7m-3-3 3 3-3 3" /></>,
  reorder: <><path d="M8 6h13M8 12h13M8 18h13" /><path d="m4 4-2 2 2 2m-2-2h4m-2 8 2 2-2 2m2-2H2" /></>,
  rotate: <><path d="M20 7v5h-5" /><path d="M20 12a8 8 0 1 0 2 5" /></>,
  delete: <><path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3" /></>,
  watermark: <><path d="M4 6h16M4 12h10M4 18h7" /><path d="m18 12 1 2 2 1-2 1-1 2-1-2-2-1 2-1 1-2Z" /></>,
};

export const tools: Tool[] = [
  { id: "merge", label: "Merge PDFs", description: "Join files together", icon: toolIcons.merge },
  { id: "extract", label: "Extract pages", description: "Save the pages you need", icon: toolIcons.extract },
  { id: "reorder", label: "Reorder pages", description: "Put pages in order", icon: toolIcons.reorder },
  { id: "rotate", label: "Rotate pages", description: "Fix sideways pages", icon: toolIcons.rotate },
  { id: "delete", label: "Delete pages", description: "Remove pages from a copy", icon: toolIcons.delete },
  { id: "watermark", label: "Add watermark", description: "Stamp every page", icon: toolIcons.watermark },
];

export function ToolIcon({ children, size = 20 }: { children: ReactNode; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{children}</svg>;
}

export function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
