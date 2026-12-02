import React, { useEffect, useRef } from "react";
import katex from "katex";
import { Bold, Italic, Sigma, Sparkles } from "lucide-react";

interface RichTextBlockEditorProps {
  blockId: string;
  value: string;
  onChange: (nextValue: string) => void;
  onOpenInlineMath: (initialLatex: string, replaceSpan?: HTMLElement) => void;
  onPasteImage: (file: File) => void;
  showBlankButton?: boolean;
  registerInsertFn?: (fn: (latex: string, replaceSpan?: HTMLElement) => void) => void;
}

function escapeHtml(str: string): string {
  return (str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function createMathPillHtml(latex: string): string {
  let rendered = escapeHtml(latex);
  try {
    rendered = katex.renderToString(latex, { displayMode: false, throwOnError: false });
  } catch {}
  return `<span contenteditable="false" data-latex="${escapeHtml(latex)}" class="inline-flex items-center px-1.5 py-0.5 mx-0.5 rounded-md bg-sky-500/15 border border-sky-500/40 text-sky-200 align-middle cursor-pointer hover:border-sky-400 select-none" title="Haz clic para editar fórmula">${rendered}</span>`;
}

function createBlankPillHtml(answer: string): string {
  return `<span contenteditable="false" data-blank="${escapeHtml(answer)}" class="inline-flex items-center px-2 py-0.5 mx-0.5 rounded border-b-2 border-amber-400 bg-amber-500/15 text-amber-200 font-semibold align-middle cursor-pointer select-none" title="Espacio para completar">${escapeHtml(answer)}</span>`;
}

/**
 * Convierte el texto almacenado ($...$, **...**, *...*, {{...}}) a HTML visual para contentEditable.
 */
function textToEditorHtml(text: string): string {
  if (!text) return "";

  const tokens: string[] = [];
  let safe = text.replace(/(?<!\\)\$([^\$\n]+?)\$/g, (_, math) => {
    tokens.push(createMathPillHtml(math.trim()));
    return `%%TOK_${tokens.length - 1}%%`;
  });

  safe = safe.replace(/\{\{([^}]+?)\}\}/g, (_, ans) => {
    tokens.push(createBlankPillHtml(ans.trim()));
    return `%%TOK_${tokens.length - 1}%%`;
  });

  let html = escapeHtml(safe)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/\n/g, "<br>");

  html = html.replace(/%%TOK_(\d+)%%/g, (_, idx) => tokens[Number(idx)] || "");
  return html;
}

/**
 * Serializa el DOM del editor visual de vuelta al formato limpio interno.
 */
function editorDomToText(root: HTMLElement): string {
  let out = "";

  const walk = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      out += (node.textContent || "").replace(/\u00A0/g, " ");
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;

    const el = node as HTMLElement;
    const latex = el.getAttribute("data-latex");
    if (latex !== null) {
      out += `$${latex}$`;
      return;
    }

    const blank = el.getAttribute("data-blank");
    if (blank !== null) {
      out += `{{${blank}}}`;
      return;
    }

    const tag = el.tagName.toLowerCase();
    if (tag === "br") {
      out += "\n";
      return;
    }

    if (tag === "strong" || tag === "b") {
      out += "**";
      el.childNodes.forEach(walk);
      out += "**";
      return;
    }

    if (tag === "em" || tag === "i") {
      out += "*";
      el.childNodes.forEach(walk);
      out += "*";
      return;
    }

    if ((tag === "div" || tag === "p") && out.length > 0 && !out.endsWith("\n")) {
      out += "\n";
    }
    el.childNodes.forEach(walk);
  };

  root.childNodes.forEach(walk);
  return out.replace(/\n+$/g, "");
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
    insertHtmlAtCursor(createBlankPillHtml(selectedText || "respuesta"));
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
    // Pegar como texto plano para evitar HTML basura
    e.preventDefault();
    const text = e.clipboardData.getData("text/plain");
    document.execCommand("insertText", false, text);
    syncToParent();
  };

  return (
    <div className="space-y-2">
      {/* Barra de herramientas visual */}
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

      {/* Área visual editable (muestra las fórmulas y negritas reales, nunca código) */}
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
