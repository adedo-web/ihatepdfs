"use client";

import Link from "next/link";
import type { ChangeEvent, DragEvent, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import {
  PdfOperation,
  runPdfOperation,
} from "@/lib/pdf/operations";

type Tool = { id: PdfOperation; label: string; description: string; icon: ReactNode };

const toolIcons: Record<PdfOperation, ReactNode> = {
  merge: <><rect x="3" y="4" width="13" height="16" rx="2" /><path d="M8 8h3M8 12h3" /><path d="M16 8h5v12a2 2 0 0 1-2 2h-9" /><path d="M18 12v5m-2.5-2.5h5" /></>,
  extract: <><path d="M7 3h7l5 5v5" /><path d="M14 3v5h5M7 8v13h10" /><path d="M14 15h7m-3-3 3 3-3 3" /></>,
  reorder: <><path d="M8 6h13M8 12h13M8 18h13" /><path d="m4 4-2 2 2 2m-2-2h4m-2 8 2 2-2 2m2-2H2" /></>,
  rotate: <><path d="M20 7v5h-5" /><path d="M20 12a8 8 0 1 0 2 5" /></>,
  delete: <><path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3" /></>,
  watermark: <><path d="M4 6h16M4 12h10M4 18h7" /><path d="m18 12 1 2 2 1-2 1-1 2-1-2-2-1 2-1 1-2Z" /></>,
};

const tools: Tool[] = [
  { id: "merge", label: "Merge PDFs", description: "Join files together", icon: toolIcons.merge },
  { id: "extract", label: "Extract pages", description: "Save the pages you need", icon: toolIcons.extract },
  { id: "reorder", label: "Reorder pages", description: "Put pages in order", icon: toolIcons.reorder },
  { id: "rotate", label: "Rotate pages", description: "Fix sideways pages", icon: toolIcons.rotate },
  { id: "delete", label: "Delete pages", description: "Remove pages from a copy", icon: toolIcons.delete },
  { id: "watermark", label: "Add watermark", description: "Stamp every page", icon: toolIcons.watermark },
];

function Icon({ children, size = 20 }: { children: ReactNode; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{children}</svg>;
}

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function Home() {
  const [files, setFiles] = useState<File[]>([]);
  const [operation, setOperation] = useState<PdfOperation>("merge");
  const [pages, setPages] = useState("");
  const [rotation, setRotation] = useState<90 | 180 | 270>(90);
  const [watermark, setWatermark] = useState("");
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [download, setDownload] = useState<{ href: string; name: string } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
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
    if (valid.length !== selectedFiles.length) setError("Only PDF files can be added here.");
    else setError("");
    if (valid.length === 0) return;
    clearDownload();
    setFiles((current) => operation === "merge" ? [...current, ...valid] : [valid[0]]);
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    addFiles(Array.from(event.target.files ?? []));
    event.target.value = "";
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    addFiles(Array.from(event.dataTransfer.files));
  }

  function removeFile(index: number) {
    clearDownload();
    setFiles((current) => current.filter((_, fileIndex) => fileIndex !== index));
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

  const currentTool = tools.find((tool) => tool.id === operation)!;
  const needsSingleFile = operation !== "merge";
  const needsPages = operation === "extract" || operation === "reorder" || operation === "delete";
  const totalSize = files.reduce((total, file) => total + file.size, 0);

  return (
    <div className="app-shell">
      <header className="site-header">
        <Link className="brand" href="/" aria-label="iHatePDFs home"><span className="brand-mark">i.</span>hate<span className="brand-light">pdfs</span></Link>
        <div className="header-note"><span className="secure-dot" /> Private by design <span className="header-divider">·</span> Files stay on your device</div>
        <a className="header-link" href="#tools">Explore tools <span aria-hidden="true">↘</span></a>
      </header>

      <main className="page-content" id="tools">
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow"><span /> YOUR PDF SIDEKICK</p>
            <h1>PDFs are a pain.<br /><em>Let’s fix that.</em></h1>
            <p className="hero-description">The little tools that make document busywork disappear. No account. No upload. Just done.</p>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="orbit orbit-one" /><div className="orbit orbit-two" />
            <div className="paper paper-back"><span /><span /><span /></div>
            <div className="paper paper-front"><b>PDF</b><span /><span /><i>✦</i></div>
            <div className="spark spark-a">✳</div><div className="spark spark-b">✦</div>
          </div>
        </section>

        <div className="workspace-heading">
          <div><span className="section-kicker">THE TOOLBOX</span><h2>What do you need to do?</h2></div>
          <span className="tool-count">06 <span>TOOLS</span></span>
        </div>

        <div className="workspace-grid">
          <aside className="tool-sidebar" aria-label="PDF tools">
            {tools.map((tool, index) => (
              <button className={`tool-option${operation === tool.id ? " active" : ""}`} key={tool.id} onClick={() => chooseOperation(tool.id)} type="button" aria-pressed={operation === tool.id}>
                <span className={`tool-icon tool-color-${index}`}><Icon>{tool.icon}</Icon></span>
                <span className="tool-copy"><strong>{tool.label}</strong><small>{tool.description}</small></span>
                <span className="tool-chevron" aria-hidden="true">↗</span>
              </button>
            ))}
            <div className="sidebar-tip"><span className="tip-spark">✦</span><p><strong>Small tip</strong><br />For merging, drag your files into the order you want them.</p></div>
          </aside>

          <section className="editor-card" aria-labelledby="tool-heading">
            <div className="editor-heading">
              <div className="active-tool-icon"><Icon size={22}>{currentTool.icon}</Icon></div>
              <div><p className="section-kicker">READY WHEN YOU ARE</p><h2 id="tool-heading">{currentTool.label}</h2></div>
              <span className="local-badge"><span className="secure-dot" /> LOCAL</span>
            </div>
            <p className="editor-description">{currentTool.description}. Everything runs right here in your browser.</p>

            <input ref={fileInput} accept="application/pdf,.pdf" multiple={!needsSingleFile} onChange={handleFileChange} type="file" className="visually-hidden" />
            <div className={`drop-zone${isDragging ? " dragging" : ""}`} onDragEnter={(event) => { event.preventDefault(); setIsDragging(true); }} onDragOver={(event) => event.preventDefault()} onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setIsDragging(false); }} onDrop={handleDrop}>
              <div className="upload-icon"><Icon size={25}><path d="M12 16V4m-4 4 4-4 4 4" /><path d="M20 16.5v3A1.5 1.5 0 0 1 18.5 21h-13A1.5 1.5 0 0 1 4 19.5v-3" /></Icon></div>
              <div className="drop-copy"><strong>{isDragging ? "Drop them right here" : "Drop your PDF files here"}</strong><span>or <button className="browse-link" onClick={() => fileInput.current?.click()} type="button">browse files</button> from your device</span></div>
              <span className="pdf-chip">PDF <span>↗</span></span>
            </div>

            {files.length > 0 && (
              <section className="file-section" aria-label="Selected files">
                <div className="file-section-heading"><div><strong>Your files</strong><span>{files.length} {files.length === 1 ? "file" : "files"} <i>·</i> {formatSize(totalSize)}</span></div><button className="text-button" onClick={() => { setFiles([]); clearDownload(); }} type="button">Clear all</button></div>
                <ol className="file-list">
                  {files.map((file, index) => (
                    <li className="file-row" key={`${file.name}-${file.lastModified}-${index}`}>
                      <span className="file-type-icon"><Icon size={18}><path d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" /><path d="M14 3v5h5M8 14h7m-7 3h7" /></Icon></span>
                      <span className="file-details"><strong title={file.name}>{file.name}</strong><small>{formatSize(file.size)} <i>·</i> PDF document</small></span>
                      {operation === "merge" && <span className="sort-controls"><button aria-label={`Move ${file.name} up`} disabled={index === 0} onClick={() => moveFile(index, -1)} type="button">↑</button><button aria-label={`Move ${file.name} down`} disabled={index === files.length - 1} onClick={() => moveFile(index, 1)} type="button">↓</button></span>}
                      <button className="remove-file" aria-label={`Remove ${file.name}`} onClick={() => removeFile(index)} type="button"><Icon size={17}><path d="m6 6 12 12M18 6 6 18" /></Icon></button>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {needsPages && <label className="field-label">Pages <input onChange={(event) => setPages(event.target.value)} placeholder={operation === "reorder" ? "3, 1, 2, 4" : "1, 3-5"} value={pages} /><small>{operation === "reorder" ? "List every page once, in the new order." : "Use commas and ranges, for example 1, 3-5."}</small></label>}
            {operation === "rotate" && <label className="field-label">Rotation <select onChange={(event) => setRotation(Number(event.target.value) as 90 | 180 | 270)} value={rotation}><option value={90}>90° clockwise</option><option value={180}>180°</option><option value={270}>270° clockwise</option></select></label>}
            {operation === "watermark" && <label className="field-label">Watermark text <input maxLength={80} onChange={(event) => setWatermark(event.target.value)} placeholder="For review" value={watermark} /></label>}

            {error && <p className="error-message" role="alert"><span aria-hidden="true">!</span>{error}</p>}
            {download && <div className="success-message" role="status"><span className="success-check">✓</span><span><strong>Your PDF is ready</strong><small>{download.name}</small></span><a download={download.name} href={download.href}>Download <span aria-hidden="true">↓</span></a></div>}
            <div className="editor-actions"><button className="primary-button" disabled={isProcessing || files.length === 0} onClick={processPdf} type="button">{isProcessing ? <><span className="spinner" /> Working on it…</> : <>{currentTool.label}<span aria-hidden="true">↗</span></>}</button><span className="action-note">No uploads. No account. No fuss.</span></div>
            <div className="editor-footnote"><span className="lock-icon"><Icon size={15}><rect x="5" y="10" width="14" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></Icon></span>Your documents never leave this browser.</div>
          </section>
        </div>

        <footer className="page-footer"><span>i.hate.pdfs <span>✳</span></span><span>Less file drama, more getting on with it.</span></footer>
      </main>
    </div>
  );
}
