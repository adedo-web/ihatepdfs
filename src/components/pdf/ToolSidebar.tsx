import { ArrowUpRight, Lightbulb } from "lucide-react";
import type { PdfOperation } from "@/lib/pdf/operations";
import { ToolIcon, tools } from "./tool-config";

export function ToolSidebar({
  activeOperation,
  onSelect,
}: {
  activeOperation: PdfOperation;
  onSelect: (operation: PdfOperation) => void;
}) {
  return (
    <aside className="tool-sidebar" aria-label="PDF tools">
      {tools.map((tool, index) => (
        <button className={`tool-option${activeOperation === tool.id ? " active" : ""}`} key={tool.id} onClick={() => onSelect(tool.id)} type="button" aria-pressed={activeOperation === tool.id}>
          <span className={`tool-icon tool-color-${index}`}><ToolIcon icon={tool.icon} /></span>
          <span className="tool-copy"><strong>{tool.label}</strong><small>{tool.description}</small></span>
          <ArrowUpRight className="tool-chevron" aria-hidden="true" size={14} strokeWidth={1.7} />
        </button>
      ))}
      <div className="sidebar-tip"><Lightbulb aria-hidden="true" className="tip-spark" size={15} strokeWidth={1.7} /><p><strong>Small tip</strong><br />For merging, drag your files into the order you want them.</p></div>
    </aside>
  );
}
