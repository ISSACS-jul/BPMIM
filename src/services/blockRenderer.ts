import katex from "katex";
import { ContentBlock, Question } from "../types/quiz";
import { getImageSync } from "../utils/imageStore";

/**
 * Escapa caracteres HTML básicos para evitar inyección en texto plano.
 */
function escapeHtml(str: string): string {
  return (str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Renderiza texto con formato ligero (negritas **...**, cursivas *...*, saltos de línea),
 * fórmulas inline $...$ y huecos {{respuesta}}.
 */
export function renderInlineRichText(
  text: string,
  options: { showBlankAnswers?: boolean } = {}
): string {
  if (!text) return "";

  // 1. Extraer fórmulas inline $...$
  const mathTokens: string[] = [];
  let safe = text.replace(/(?<!\\)\$([^\$\n]+?)\$/g, (_, math) => {
    try {
      const rendered = katex.renderToString(math.trim(), {
        displayMode: false,
        throwOnError: false,
      });
      mathTokens.push(rendered);
      return `%%MATH_I_${mathTokens.length - 1}%%`;
    } catch {
      return `$${math}$`;
    }
  });

  // 2. Extraer huecos {{respuesta}}
  const blankTokens: string[] = [];
  safe = safe.replace(/\{\{([^}]+?)\}\}/g, (_, ans) => {
    const clean = escapeHtml(ans.trim());
    if (options.showBlankAnswers) {
      blankTokens.push(
        `<span class="inline-block px-2 py-0.5 mx-0.5 rounded bg-emerald-600/20 border border-emerald-500/50 text-emerald-400 font-semibold text-[0.92em]">${clean}</span>`
      );
    } else {
      const minW = Math.max(5, Math.min(16, clean.length + 2));
      blankTokens.push(
        `<span class="inline-block border-b-2 border-sky-400/70 bg-sky-500/10 rounded-t px-1.5 mx-0.5 text-transparent select-none" style="min-width:${minW}ch;">${clean}</span>`
      );
    }
    return `%%BLANK_I_${blankTokens.length - 1}%%`;
  });

  // 3. Escapar HTML restante y aplicar negrita/cursiva simples + saltos de línea
  let html = escapeHtml(safe)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/\n/g, "<br/>");

  // 4. Restaurar tokens
  html = html.replace(/%%MATH_I_(\d+)%%/g, (_, idx) => mathTokens[Number(idx)] || "");
  html = html.replace(/%%BLANK_I_(\d+)%%/g, (_, idx) => blankTokens[Number(idx)] || "");

  return html;
}

/**
 * Extrae el texto plano buscable de todos los bloques de una pregunta.
 */
export function getQuestionPlainText(q: Question): string {
  if (q.blocks && q.blocks.length > 0) {
    return q.blocks
      .map((b) => {
        if (b.type === "text") return b.text;
        if (b.type === "math") return b.latex;
        if (b.type === "image") return b.caption || "";
        if (b.type === "table") {
          return b.rows.map((r) => r.map((c) => c.text).join(" ")).join(" ");
        }
        if (b.type === "video") return b.video.caption || b.video.url;
        return "";
      })
      .filter(Boolean)
      .join(" ");
  }
  return q.prompt || "";
}

/**
 * Migra una pregunta antigua (que usaba solo `prompt` en Markdown) al modelo de bloques
 * para garantizar 100% de compatibilidad con datos guardados en localStorage.
 */
export function ensureQuestionBlocks(q: Question): Question {
  const modality =
    q.modality ||
    (q.type === "video_quiz" || (q.videos && q.videos.length > 0)
      ? "digital"
      : "printable");

  if (q.blocks && q.blocks.length > 0) {
    return { ...q, modality };
  }

  const blocks: ContentBlock[] = [];
  const raw = q.prompt || "";

  if (raw.trim()) {
    // Separar bloques $$...$$ o imágenes ![...](...) simples si existen
    const parts = raw.split(/(\$\$[\s\S]+?\$\$|!\[.*?\]\([^)\s]+\))/g);
    parts.forEach((part, idx) => {
      const trimmed = part.trim();
      if (!trimmed) return;

      if (trimmed.startsWith("$$") && trimmed.endsWith("$$")) {
        blocks.push({
          id: `blk-m-${idx}-${Date.now()}`,
          type: "math",
          latex: trimmed.slice(2, -2).trim(),
        });
      } else if (trimmed.startsWith("![")) {
        const match = trimmed.match(/^!\[(.*?)\]\(([^)\s]+)\)$/);
        if (match) {
          const rawAlt = match[1] || "";
          const src = match[2] || "";
          const pipeIdx = rawAlt.lastIndexOf("|");
          let widthPercent = 50;
          let caption = rawAlt;
          if (pipeIdx !== -1) {
            caption = rawAlt.slice(0, pipeIdx);
            const n = parseInt(rawAlt.slice(pipeIdx + 1).replace("%", ""), 10);
            if (!isNaN(n) && n > 0) widthPercent = n;
          }
          blocks.push({
            id: `blk-i-${idx}-${Date.now()}`,
            type: "image",
            src,
            widthPercent,
            caption: caption || undefined,
          });
        }
      } else {
        blocks.push({
          id: `blk-t-${idx}-${Date.now()}`,
          type: "text",
          text: trimmed,
        });
      }
    });
  }

  if (q.videos && q.videos.length > 0) {
    q.videos.forEach((v, idx) => {
      blocks.push({
        id: `blk-v-${idx}-${Date.now()}`,
        type: "video",
        video: v,
      });
    });
  }

  return {
    ...q,
    modality,
    blocks,
  };
}

/**
 * Resuelve la URL real de una imagen (disco/IndexedDB o dataURL).
 */
export function resolveBlockImageSrc(src: string): string {
  if (!src) return "";
  if (src.startsWith("imagenes/") || src.startsWith("images/")) {
    return getImageSync(src) || src;
  }
  return src;
}

/**
 * Convierte bloques estructurados en una representación Markdown/LaTeX limpia para los exportadores.
 */
export function blocksToExportText(
  blocks: ContentBlock[],
  options: { showBlankAnswers?: boolean } = {}
): string {
  if (!blocks || blocks.length === 0) return "";
  return blocks
    .map((b) => {
      if (b.type === "text") {
        return b.text.replace(/\{\{([^}]+?)\}\}/g, (_, ans) =>
          options.showBlankAnswers ? `**${ans.trim()}**` : "________"
        );
      }
      if (b.type === "math") {
        return `$$${b.latex}$$`;
      }
      if (b.type === "image") {
        return `![${b.caption || "imagen"}|${b.widthPercent || 50}%](${b.src})`;
      }
      if (b.type === "table") {
        if (!b.rows || b.rows.length === 0) return "";
        const formatCell = (c: { text: string; isBlank?: boolean }) => {
          if (c.isBlank) {
            return options.showBlankAnswers ? `**${c.text || "—"}**` : "________";
          }
          return c.text || " ";
        };
        const header = `| ${b.rows[0].map(formatCell).join(" | ")} |`;
        const sep = `| ${b.rows[0].map(() => "---").join(" | ")} |`;
        const body = b.rows
          .slice(1)
          .map((r) => `| ${r.map(formatCell).join(" | ")} |`)
          .join("\n");
        return `${header}\n${sep}\n${body}`;
      }
      if (b.type === "video") {
        return `📺 **Video${b.video.caption ? `: ${b.video.caption}` : ""}**: ${b.video.url}`;
      }
      return "";
    })
    .filter(Boolean)
    .join("\n\n");
}

