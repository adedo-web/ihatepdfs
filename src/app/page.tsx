"use client";

import { ChangeEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  PdfOperation,
  runPdfOperation,
} from "@/lib/pdf/operations";

const operations: { id: PdfOperation; label: string; description: string }[] = [
  { id: "merge", label: "Merge PDFs", description: "Combine documents in the order shown." },
  { id: "extract", label: "Extract pages", description: "Save selected pages to a new PDF." },
  { id: "reorder", label: "Reorder pages", description: "Arrange every page in a new order." },
  { id: "rotate", label: "Rotate pages", description: "Rotate every page in the document." },
  { id: "delete", label: "Delete pages", description: "Remove selected pages from a copy." },
  { id: "watermark", label: "Add watermark", description: "Stamp text across every page." },
];

export default function Home() {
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

  function addFiles(event: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? []);
    if (selected.length > 0) {
      clearDownload();
      setFiles((current) => [...current, ...selected]);
      setError("");
    }
    event.target.value = "";
  }

  function removeFile(index: number) {
    clearDownload();
    setFiles((current) => current.filter((_, fileIndex) => fileIndex !== index));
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

  const currentOperation = operations.find((item) => item.id === operation)!;
  const needsSingleFile = operation !== "merge";
  const needsPages = operation === "extract" || operation === "reorder" || operation === "delete";

  return (
    <main className="workspace">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="iHatePDFs home">iHate<span>PDFs</span></Link>
        <p>PDF tools that stay on your device</p>
      </header>

      <section className="intro">
        <p className="eyebrow">THE PDF TOOLBOX</p>
        <h1>Less fighting with PDFs.</h1>
        <p>Pick a tool, add your files, and get back to what you were doing.</p>
      </section>

      <div className="editor">
        <nav className="tool-list" aria-label="PDF tools">
          {operations.map((item) => (
            <button
              className={`tool-option${operation === item.id ? " selected" : ""}`}
              key={item.id}
              onClick={() => chooseOperation(item.id)}
              type="button"
            >
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <section className="tool-panel" aria-labelledby="tool-heading">
          <div>
            <h2 id="tool-heading">{currentOperation.label}</h2>
            <p className="muted">{currentOperation.description} Your files are processed in this browser.</p>
          </div>

          <label className="file-picker">
            <input accept="application/pdf,.pdf" multiple={!needsSingleFile} onChange={addFiles} type="file" />
            <span className="picker-icon" aria-hidden="true">+</span>
            <span><strong>{files.length ? "Add more PDFs" : "Choose PDF files"}</strong><small>PDF files only</small></span>
          </label>

          {files.length > 0 && (
            <ul className="file-list" aria-label="Selected files">
              {files.map((file, index) => (
                <li key={`${file.name}-${file.lastModified}-${index}`}>
                  <span aria-hidden="true">PDF</span>
                  <span className="file-name">{file.name}</span>
                  <small>{(file.size / 1024 / 1024).toFixed(1)} MB</small>
                  <button aria-label={`Remove ${file.name}`} onClick={() => removeFile(index)} type="button">Remove</button>
                </li>
              ))}
            </ul>
          )}

          {needsPages && (
            <label className="field-label">
              Pages
              <input
                onChange={(event) => setPages(event.target.value)}
                placeholder={operation === "reorder" ? "3, 1, 2, 4" : "1, 3-5"}
                value={pages}
              />
              <small>{operation === "reorder" ? "List every page once, in the new order." : "Use commas and ranges, for example 1, 3-5."}</small>
            </label>
          )}

          {operation === "rotate" && (
            <label className="field-label">
              Rotation
              <select onChange={(event) => setRotation(Number(event.target.value) as 90 | 180 | 270)} value={rotation}>
                <option value={90}>90° clockwise</option>
                <option value={180}>180°</option>
                <option value={270}>270° clockwise</option>
              </select>
            </label>
          )}

          {operation === "watermark" && (
            <label className="field-label">
              Watermark text
              <input maxLength={80} onChange={(event) => setWatermark(event.target.value)} placeholder="For review" value={watermark} />
            </label>
          )}

          {error && <p className="error-message" role="alert">{error}</p>}
          <button className="primary-button" disabled={isProcessing || files.length === 0} onClick={processPdf} type="button">
            {isProcessing ? "Working…" : currentOperation.label}
          </button>
          {download && <a className="download-link" download={download.name} href={download.href}>Download {download.name}</a>}
          <p className="privacy-note">Files stay on your device and are not uploaded.</p>
        </section>
      </div>
    </main>
  );
}
