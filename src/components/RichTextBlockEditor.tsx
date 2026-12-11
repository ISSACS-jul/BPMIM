import React, { useEffect, useRef } from "react";
import { Bold, Italic, Sigma, Sparkles } from "lucide-react";
import {
  createMathPillHtml,
  textToEditorHtml,
  editorDomToText,
} from "./blocks/richTextCodec";

interface RichTextBlockEditorProps {
  blockId: string;
  value: string;
  onChange: (nextValue: string) => void;
  onOpenInlineMath: (initialLatex: string, replaceSpan?: HTMLElement) => void;
  onPasteImage: (file: File) => void;
  showBlankButton?: boolean;
  registerInsertFn?: (fn: (latex: string, replaceSpan?: HTMLElement) => void) => void;
}

export const RichTextBlockEditor: React.FC<RichTextBlockEditorProps> = ({
  blockId,
  value,
  onChange,
  onOpenInlineMath,
  onPasteImage,
  showBlankButton = false,
  registerInsertFn,
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const lastSerializedRef = useRef<string>(value);

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (value !== lastSerializedRef.current || el.innerHTML === "") {
      el.innerHTML = textToEditorHtml(value);
      lastSerializedRef.current = value;
    }
  }, [blockId, value]);

  const syncToParent = () => {
    const el = editorRef.current;
    if (!el) return;
    const next = editorDomToText(el);
    lastSerializedRef.current = next;
    onChange(next);
  };

  const saveSelection = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && editorRef.current?.contains(sel.anchorNode)) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
    }
  };

  const insertHtmlAtCursor = (html: string, replaceSpan?: HTMLElement) => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();

    if (replaceSpan && el.contains(replaceSpan)) {
      const temp = document.createElement("span");
      temp.innerHTML = html;
      const newNode = temp.firstChild;
      if (newNode) {
        replaceSpan.replaceWith(newNode);
      }
      syncToParent();
      return;
    }

    const sel = window.getSelection();
    if (sel) {
      if (savedRangeRef.current) {
        sel.removeAllRanges();
        sel.addRange(savedRangeRef.current);
      } else if (sel.rangeCount === 0 || !el.contains(sel.anchorNode)) {
        const range = document.createRange();
        range.selectNodeContents(el);
        range.collapse(false);
        sel.removeAllRanges();
        sel.addRange(range);
      }

      const range = sel.getRangeAt(0);
      range.deleteContents();
      const frag = range.createContextualFragment(`${html}&nbsp;`);
      const lastNode = frag.lastChild;
      range.insertNode(frag);
      if (lastNode) {
        const nextRange = document.createRange();
        nextRange.setStartAfter(lastNode);
        nextRange.collapse(true);
        sel.removeAllRanges();
        sel.addRange(nextRange);
      }
    }
    syncToParent();
  };

  useEffect(() => {
    registerInsertFn?.((latex: string, replaceSpan?: HTMLElement) => {
      insertHtmlAtCursor(createMathPillHtml(latex), replaceSpan);
    });
  });

  const handleFormat = (cmd: "bold" | "italic") => {
    editorRef.current?.focus();
    document.execCommand(cmd, false);
    syncToParent();
  };

  const handleInsertBlank = () => {
    const sel = window.getSelection();
    const selectedText =
      sel && editorRef.current?.contains(sel.anchorNode) ? sel.toString().trim() : "";
    saveSelection();
    insertHtmlAtCursor(
      `<span contenteditable="false" data-blank="${(selectedText || "respuesta").replace(/"/g, "&quot;")}" class="inline-flex items-center px-2 py-0.5 mx-0.5 rounded border-b-2 border-amber-400 bg-amber-500/15 text-amber-200 font-semibold align-middle cursor-pointer select-none" title="Espacio para completar">${selectedText || "respuesta"}</span>`
    );
  };

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    const mathPill = target.closest("[data-latex]") as HTMLElement | null;
    if (mathPill) {
      e.preventDefault();
      e.stopPropagation();
      const latex = mathPill.getAttribute("data-latex") || "";
      onOpenInlineMath(latex, mathPill);
      return;
    }
    saveSelection();
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    const items = e.clipboardData?.items;
    if (items) {
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith("image/")) {
          e.preventDefault();
          const f = items[i].getAsFile();
          if (f) onPasteImage(f);
          return;
        }
      }
    }
    e.preventDefault();
    const text = e.clipboardData.getData("text/plain");
    document.execCommand("insertText", false, text);
    syncToParent();
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => handleFormat("bold")}
          className="p-1.5 rounded bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-200"
          title="Negrita"
        >
          <Bold className="w-3 h-3" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => handleFormat("italic")}
          className="p-1.5 rounded bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-200"
          title="Cursiva"
        >
          <Italic className="w-3 h-3" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            saveSelection();
            onOpenInlineMath("");
          }}
          className="flex items-center gap-1 px-2.5 py-1 rounded bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/40 text-sky-300 text-[11px] font-semibold"
        >
          <Sigma className="w-3 h-3" /> Fórmula en línea
        </button>
        {showBlankButton && (
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={handleInsertBlank}
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-[11px] font-semibold"
          >
            <Sparkles className="w-3 h-3" /> Espacio en blanco
          </button>
        )}
      </div>

      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={syncToParent}
        onKeyUp={saveSelection}
        onMouseUp={saveSelection}
        onClick={handleClick}
        onPaste={handlePaste}
        data-placeholder="Escribe el enunciado aquí... Las fórmulas se verán renderizadas directamente."
        className="min-h-[84px] w-full rounded-lg p-3 text-xs leading-relaxed bg-slate-950/60 border border-slate-700 focus:border-sky-500 text-slate-100 outline-none empty:before:content-[attr(data-placeholder)] empty:before:text-slate-500 empty:before:italic"
      />
    </div>
  );
};
