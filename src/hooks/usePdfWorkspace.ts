"use client";

import { useEffect, useRef, useState } from "react";
import { runPdfOperation, type PdfOperation } from "@/lib/pdf/operations";

export function usePdfWorkspace() {
  const [files, setFiles] = useState<File[]>([]);
  const [operation, setOperation] = useState<PdfOperation>("merge");
  const [pages, setPages] = useState("");
  const [rotation, setRotation] = useState<90 | 180 | 270>(90);
  const [watermark, setWatermark] = useState("");
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [download, setDownload] = useState<{ href: string; name: string } | null>(null);
  const downloadUrl = useRef<string | null>(null);

  useEffect(() => () => {
    if (downloadUrl.current) URL.revokeObjectURL(downloadUrl.current);
  }, []);

  function clearDownload() {
    if (downloadUrl.current) URL.revokeObjectURL(downloadUrl.current);
    downloadUrl.current = null;
    setDownload(null);
  }

  function addFiles(selectedFiles: File[]) {
    const valid = selectedFiles.filter((file) => file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf"));
    setError(valid.length === selectedFiles.length ? "" : "Only PDF files can be added here.");
    if (valid.length === 0) return;
    clearDownload();
    setFiles((current) => operation === "merge" ? [...current, ...valid] : [valid[0]]);
  }

  function removeFile(index: number) {
    clearDownload();
    setFiles((current) => current.filter((_, fileIndex) => fileIndex !== index));
  }

  function clearFiles() {
    clearDownload();
    setFiles([]);
  }

  function moveFile(index: number, direction: -1 | 1) {
    clearDownload();
    setFiles((current) => {
      const nextIndex = index + direction;
      if (nextIndex < 0 || nextIndex >= current.length) return current;
      const next = [...current];
      [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
      return next;
    });
  }

  function chooseOperation(nextOperation: PdfOperation) {
    setOperation(nextOperation);
    setError("");
    clearDownload();
    if (nextOperation !== "merge") setFiles((current) => current.slice(0, 1));
  }

  async function processPdf() {
    setError("");
    clearDownload();
    setIsProcessing(true);
    try {
      const bytes = await runPdfOperation(files, operation, { pages, rotation, watermark });
      const blob = new Blob([bytes.buffer as ArrayBuffer], { type: "application/pdf" });
      const href = URL.createObjectURL(blob);
      downloadUrl.current = href;
      const baseName = files[0]?.name.replace(/\.pdf$/i, "") || "document";
      setDownload({ href, name: `${baseName}-${operation}.pdf` });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The PDF could not be processed.");
    } finally {
      setIsProcessing(false);
    }
  }

  return {
    files,
    operation,
    pages,
    rotation,
    watermark,
    error,
    isProcessing,
    download,
    addFiles,
    removeFile,
    clearFiles,
    moveFile,
    chooseOperation,
    processPdf,
    setPages,
    setRotation,
    setWatermark,
  };
}
