import katex from "katex";

function escapeHtml(str: string): string {
  return (str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function createMathPillHtml(latex: string): string {
  let rendered = escapeHtml(latex);
  try {
    rendered = katex.renderToString(latex, { displayMode: false, throwOnError: false });
  } catch {}
  return `<span contenteditable="false" data-latex="${escapeHtml(latex)}" class="inline-flex items-center px-1.5 py-0.5 mx-0.5 rounded-md bg-sky-500/15 border border-sky-500/40 text-sky-200 align-middle cursor-pointer hover:border-sky-400 select-none" title="Haz clic para editar fórmula">${rendered}</span>`;
}

function createBlankPillHtml(answer: string): string {
  return `<span contenteditable="false" data-blank="${escapeHtml(answer)}" class="inline-flex items-center px-2 py-0.5 mx-0.5 rounded border-b-2 border-amber-400 bg-amber-500/15 text-amber-200 font-semibold align-middle cursor-pointer select-none" title="Espacio para completar">${escapeHtml(answer)}</span>`;
}

export function textToEditorHtml(text: string): string {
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

export function editorDomToText(root: HTMLElement): string {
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
