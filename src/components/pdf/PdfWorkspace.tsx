"use client";

import Link from "next/link";
import { ArrowDown, ArrowUp, ArrowUpRight, CircleAlert, CircleCheck, Download, FileText, LockKeyhole, Sparkles, X } from "lucide-react";
import { useRef, useState } from "react";
import { usePdfWorkspace } from "@/hooks/usePdfWorkspace";
import { formatFileSize, ToolIcon, tools } from "./tool-config";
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
        <Link className="brand" href="/" aria-label="iHatePDFs home">iHate<span className="brand-light">PDFs</span></Link>
        <div className="header-note"><span className="secure-dot" /> Private by design <span className="header-divider">·</span> Files stay on your device</div>
        <a className="header-link" href="#tools">Explore tools <ArrowUpRight aria-hidden="true" size={13} strokeWidth={1.7} /></a>
      </header>

      <main className="page-content" id="tools">
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow"><span /> A SMALL STUDIO FOR PDFs</p>
            <h1>Paperwork,<br /><em>back in its place.</em></h1>
            <p className="hero-description">A calmer way to handle the files that get in your way. Choose a tool, make your edit, and carry on.</p>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="art-grid" />
            <div className="art-ring ring-one" /><div className="art-ring ring-two" />
            <div className="art-selection"><i className="corner corner-tl" /><i className="corner corner-tr" /><i className="corner corner-bl" /><i className="corner corner-br" />
              <div className="art-page"><div className="art-page-top"><span>IH / 01</span><span>DOCUMENT STUDY</span></div><div className="art-page-rule" /><b>PDF</b><div className="art-page-lines"><i /><i /><i /></div><div className="art-page-foot">EDITED ON THIS DEVICE <Sparkles aria-hidden="true" size={9} strokeWidth={1.7} /></div></div>
            </div>
            <span className="art-label label-one">01 — EDIT</span><span className="art-label label-two">100% LOCAL</span>
            <span className="art-sticker sticker-coral"><Sparkles aria-hidden="true" size={18} strokeWidth={1.5} /></span><span className="art-sticker sticker-yellow"><Sparkles aria-hidden="true" size={17} strokeWidth={1.5} /></span>
          </div>
        </section>

        <div className="workspace-heading">
          <div><span className="section-kicker">THE TOOLBOX <i>—</i> 01 / 06</span><h2>Make your next move.</h2></div>
          <span className="tool-count">A little less busywork.</span>
        </div>

        <div className="workspace-grid">
          <ToolSidebar activeOperation={operation} onSelect={chooseOperation} />

          <section className="editor-card" aria-labelledby="tool-heading">
            <div className="editor-heading">
              <div className="active-tool-icon"><ToolIcon icon={currentTool.icon} size={21} /></div>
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
                      <span className="file-type-icon"><FileText aria-hidden="true" size={17} strokeWidth={1.7} /></span>
                      <span className="file-details"><strong title={file.name}>{file.name}</strong><small>{formatFileSize(file.size)} <i>·</i> PDF document</small></span>
                      {operation === "merge" && <span className="sort-controls"><button aria-label={`Move ${file.name} up`} disabled={index === 0} onClick={() => moveFile(index, -1)} type="button"><ArrowUp aria-hidden="true" size={14} strokeWidth={1.7} /></button><button aria-label={`Move ${file.name} down`} disabled={index === files.length - 1} onClick={() => moveFile(index, 1)} type="button"><ArrowDown aria-hidden="true" size={14} strokeWidth={1.7} /></button></span>}
                      <button className="remove-file" aria-label={`Remove ${file.name}`} onClick={() => removeFile(index)} type="button"><X aria-hidden="true" size={16} strokeWidth={1.7} /></button>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {needsPages && <label className="field-label">Pages <input onChange={(event) => setPages(event.target.value)} placeholder={operation === "reorder" ? "3, 1, 2, 4" : "1, 3-5"} value={pages} /><small>{operation === "reorder" ? "List every page once, in the new order." : "Use commas and ranges, for example 1, 3-5."}</small></label>}
            {operation === "rotate" && <label className="field-label">Rotation <select onChange={(event) => setRotation(Number(event.target.value) as 90 | 180 | 270)} value={rotation}><option value={90}>90° clockwise</option><option value={180}>180°</option><option value={270}>270° clockwise</option></select></label>}
            {operation === "watermark" && <label className="field-label">Watermark text <input maxLength={80} onChange={(event) => setWatermark(event.target.value)} placeholder="For review" value={watermark} /></label>}

            {error && <p className="error-message" role="alert"><CircleAlert aria-hidden="true" size={17} strokeWidth={1.7} />{error}</p>}
            {download && <div className="success-message" role="status"><CircleCheck aria-hidden="true" className="success-check" size={21} strokeWidth={1.7} /><span><strong>Your PDF is ready</strong><small>{download.name}</small></span><a download={download.name} href={download.href}>Download <Download aria-hidden="true" size={14} strokeWidth={1.7} /></a></div>}
            <div className="editor-actions"><button className="primary-button" disabled={isProcessing || files.length === 0} onClick={processPdf} type="button">{isProcessing ? <><span className="spinner" /> Working on it…</> : <>{currentTool.label}<ArrowUpRight aria-hidden="true" size={15} strokeWidth={1.7} /></>}</button><span className="action-note">No uploads. No account. No fuss.</span></div>
            <div className="editor-footnote"><LockKeyhole aria-hidden="true" className="lock-icon" size={14} strokeWidth={1.7} />Your documents never leave this browser.</div>
          </section>
        </div>

        <footer className="page-footer"><span>i.hate.pdfs <Sparkles aria-hidden="true" size={11} strokeWidth={1.7} /></span><span>Less file drama, more getting on with it.</span></footer>
      </main>
    </div>
  );
}
