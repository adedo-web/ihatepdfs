"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { usePdfWorkspace } from "@/hooks/usePdfWorkspace";
import { formatFileSize, ToolIcon as Icon, tools } from "./tool-config";
import { FileDropzone } from "./FileDropzone";
import { ToolSidebar } from "./ToolSidebar";

export default function PdfWorkspace() {
  const [isDragging, setIsDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const {
    files, operation, pages, rotation, watermark, error, isProcessing, download,
    addFiles, removeFile, clearFiles, moveFile, chooseOperation, processPdf,
    setPages, setRotation, setWatermark,
  } = usePdfWorkspace();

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
          <ToolSidebar activeOperation={operation} onSelect={chooseOperation} />

          <section className="editor-card" aria-labelledby="tool-heading">
            <div className="editor-heading">
              <div className="active-tool-icon"><Icon size={22}>{currentTool.icon}</Icon></div>
              <div><p className="section-kicker">READY WHEN YOU ARE</p><h2 id="tool-heading">{currentTool.label}</h2></div>
              <span className="local-badge"><span className="secure-dot" /> LOCAL</span>
            </div>
            <p className="editor-description">{currentTool.description}. Everything runs right here in your browser.</p>

            <FileDropzone
              inputRef={fileInput}
              allowsMultiple={!needsSingleFile}
              isDragging={isDragging}
              onDragStateChange={setIsDragging}
              onFilesSelected={addFiles}
            />

            {files.length > 0 && (
              <section className="file-section" aria-label="Selected files">
                <div className="file-section-heading"><div><strong>Your files</strong><span>{files.length} {files.length === 1 ? "file" : "files"} <i>·</i> {formatFileSize(totalSize)}</span></div><button className="text-button" onClick={clearFiles} type="button">Clear all</button></div>
                <ol className="file-list">
                  {files.map((file, index) => (
                    <li className="file-row" key={`${file.name}-${file.lastModified}-${index}`}>
                      <span className="file-type-icon"><Icon size={18}><path d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" /><path d="M14 3v5h5M8 14h7m-7 3h7" /></Icon></span>
                      <span className="file-details"><strong title={file.name}>{file.name}</strong><small>{formatFileSize(file.size)} <i>·</i> PDF document</small></span>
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
