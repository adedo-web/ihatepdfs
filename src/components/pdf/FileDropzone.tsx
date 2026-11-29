import type { ChangeEvent, DragEvent, RefObject } from "react";
import { ArrowUpRight, Upload } from "lucide-react";

export function FileDropzone({
  inputRef,
  allowsMultiple,
  isDragging,
  onDragStateChange,
  onFilesSelected,
}: {
  inputRef: RefObject<HTMLInputElement | null>;
  allowsMultiple: boolean;
  isDragging: boolean;
  onDragStateChange: (dragging: boolean) => void;
  onFilesSelected: (files: File[]) => void;
}) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onFilesSelected(Array.from(event.target.files ?? []));
    event.target.value = "";
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    onDragStateChange(false);
    onFilesSelected(Array.from(event.dataTransfer.files));
  }

  return (
    <>
      <input ref={inputRef} accept="application/pdf,.pdf" multiple={allowsMultiple} onChange={handleChange} type="file" className="visually-hidden" />
      <div className={`drop-zone${isDragging ? " dragging" : ""}`} onDragEnter={(event) => { event.preventDefault(); onDragStateChange(true); }} onDragOver={(event) => event.preventDefault()} onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node)) onDragStateChange(false); }} onDrop={handleDrop}>
        <div className="upload-icon"><Upload aria-hidden="true" size={21} strokeWidth={1.7} /></div>
        <div className="drop-copy"><strong>{isDragging ? "Drop them right here" : "Drop your PDF files here"}</strong><span>or <button className="browse-link" onClick={() => inputRef.current?.click()} type="button">browse files</button> from your device</span></div>
        <span className="pdf-chip">PDF <ArrowUpRight aria-hidden="true" size={11} strokeWidth={1.7} /></span>
      </div>
    </>
  );
}
