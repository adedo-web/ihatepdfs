import {
  FileOutput,
  Files,
  ListOrdered,
  RotateCw,
  Stamp,
  Trash2,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { PdfOperation } from "@/lib/pdf/operations";

export type Tool = { id: PdfOperation; label: string; description: string; icon: LucideIcon };

export const tools: Tool[] = [
  { id: "merge", label: "Merge PDFs", description: "Join files together", icon: Files },
  { id: "extract", label: "Extract pages", description: "Save the pages you need", icon: FileOutput },
  { id: "reorder", label: "Reorder pages", description: "Put pages in order", icon: ListOrdered },
  { id: "rotate", label: "Rotate pages", description: "Fix sideways pages", icon: RotateCw },
  { id: "delete", label: "Delete pages", description: "Remove pages from a copy", icon: Trash2 },
  { id: "watermark", label: "Add watermark", description: "Stamp every page", icon: Stamp },
];

export function ToolIcon({ icon, size = 20 }: { icon: LucideIcon; size?: number }) {
  const Icon = icon;
  return <Icon aria-hidden="true" size={size} strokeWidth={1.7} />;
}

export function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
