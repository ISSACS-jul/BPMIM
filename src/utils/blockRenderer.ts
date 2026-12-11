import katex from "katex";
import { BloqueContenido, CeldaTabla, Pregunta } from "../types/quiz";
import { getImageSync } from "./imageStore";

function escaparHtml(cadena: string): string {
  return (cadena || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function renderInlineRichText(
  texto: string,
  opciones: { mostrarRespuestasHuecos?: boolean; showBlankAnswers?: boolean } = {}
): string {
  if (!texto) return "";
  const mostrarRespuestas =
    opciones.mostrarRespuestasHuecos ?? opciones.showBlankAnswers ?? false;

  const tokensMatematicos: string[] = [];
  let seguro = texto.replace(/(?<!\\)\$([^\$\n]+?)\$/g, (_, formula) => {
    try {
      const renderizado = katex.renderToString(formula.trim(), {
        displayMode: false,
        throwOnError: false,
      });
      tokensMatematicos.push(renderizado);
      return `%%MATH_I_${tokensMatematicos.length - 1}%%`;
    } catch {
      return `$${formula}$`;
    }
  });

  const tokensHuecos: string[] = [];
  seguro = seguro.replace(/\{\{([^}]+?)\}\}/g, (_, respuesta) => {
    const limpio = escaparHtml(respuesta.trim());
    if (mostrarRespuestas) {
      tokensHuecos.push(
        `<span class="inline-block px-2 py-0.5 mx-0.5 rounded bg-emerald-600/20 border border-emerald-500/50 text-emerald-400 font-semibold text-[0.92em]">${limpio}</span>`
      );
    } else {
      const anchoMin = Math.max(5, Math.min(16, limpio.length + 2));
      tokensHuecos.push(
        `<span class="inline-block border-b-2 border-sky-400/70 bg-sky-500/10 rounded-t px-1.5 mx-0.5 text-transparent select-none" style="min-width:${anchoMin}ch;">${limpio}</span>`
      );
    }
    return `%%BLANK_I_${tokensHuecos.length - 1}%%`;
  });

  let html = escaparHtml(seguro)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/\n/g, "<br/>");

  html = html.replace(
    /%%MATH_I_(\d+)%%/g,
    (_, indice) => tokensMatematicos[Number(indice)] || ""
  );
  html = html.replace(
    /%%BLANK_I_(\d+)%%/g,
    (_, indice) => tokensHuecos[Number(indice)] || ""
  );

  return html;
}

export function getQuestionPlainText(pregunta: Pregunta): string {
  if (pregunta.bloques && pregunta.bloques.length > 0) {
    return pregunta.bloques
      .map((bloque) => {
        if (bloque.tipo === "text") return bloque.texto;
        if (bloque.tipo === "math") return bloque.latex;
        if (bloque.tipo === "image") return bloque.leyenda || "";
        if (bloque.tipo === "table") {
          return bloque.filas.map((fila) => fila.map((celda) => celda.texto).join(" ")).join(" ");
        }
        if (bloque.tipo === "video") return bloque.video.leyenda || bloque.video.url;
        return "";
      })
      .filter(Boolean)
      .join(" ");
  }
  return pregunta.enunciado || "";
}

export function ensureQuestionBlocks(pregunta: Pregunta): Pregunta {
  const modalidad =
    pregunta.modalidad ||
    (pregunta.tipo === "video_quiz" || (pregunta.videos && pregunta.videos.length > 0)
      ? "digital"
      : "printable");

  if (pregunta.bloques && pregunta.bloques.length > 0) {
    return { ...pregunta, modalidad };
  }

  const bloques: BloqueContenido[] = [];
  const textoCrudo = pregunta.enunciado || "";

  if (textoCrudo.trim()) {
    const fragmentos = textoCrudo.split(/(\$\$[\s\S]+?\$\$|!\[.*?\]\([^)\s]+\))/g);
    fragmentos.forEach((fragmento, indice) => {
      const limpio = fragmento.trim();
      if (!limpio) return;

      if (limpio.startsWith("$$") && limpio.endsWith("$$")) {
        bloques.push({
          id: `blk-m-${indice}-${Date.now()}`,
          tipo: "math",
          latex: limpio.slice(2, -2).trim(),
        });
      } else if (limpio.startsWith("![")) {
        const coincidencia = limpio.match(/^!\[(.*?)\]\(([^)\s]+)\)$/);
        if (coincidencia) {
          const altCrudo = coincidencia[1] || "";
          const src = coincidencia[2] || "";
          const indicePipe = altCrudo.lastIndexOf("|");
          let anchoPorcentaje = 50;
          let leyenda = altCrudo;
          if (indicePipe !== -1) {
            leyenda = altCrudo.slice(0, indicePipe);
            const valor = parseInt(altCrudo.slice(indicePipe + 1).replace("%", ""), 10);
            if (!isNaN(valor) && valor > 0) anchoPorcentaje = valor;
          }
          bloques.push({
            id: `blk-i-${indice}-${Date.now()}`,
            tipo: "image",
            src,
            anchoPorcentaje,
            leyenda: leyenda || undefined,
          });
        }
      } else {
        bloques.push({
          id: `blk-t-${indice}-${Date.now()}`,
          tipo: "text",
          texto: limpio,
        });
      }
    });
  }

  if (pregunta.videos && pregunta.videos.length > 0) {
    pregunta.videos.forEach((video, indice) => {
      bloques.push({
        id: `blk-v-${indice}-${Date.now()}`,
        tipo: "video",
        video,
      });
    });
  }

  return {
    ...pregunta,
    modalidad,
    bloques,
  };
}

export function resolveBlockImageSrc(src: string): string {
  if (!src) return "";
  if (src.startsWith("imagenes/") || src.startsWith("images/")) {
    return getImageSync(src) || src;
  }
  return src;
}

export function blocksToExportText(
  bloques: BloqueContenido[],
  opciones: { mostrarRespuestasHuecos?: boolean; showBlankAnswers?: boolean } = {}
): string {
  if (!bloques || bloques.length === 0) return "";
  const mostrarRespuestas =
    opciones.mostrarRespuestasHuecos ?? opciones.showBlankAnswers ?? false;

  return bloques
    .map((bloque) => {
      if (bloque.tipo === "text") {
        return bloque.texto.replace(/\{\{([^}]+?)\}\}/g, (_, respuesta) =>
          mostrarRespuestas ? `**${respuesta.trim()}**` : "________"
        );
      }
      if (bloque.tipo === "math") {
        return `$$${bloque.latex}$$`;
      }
      if (bloque.tipo === "image") {
        return `![${bloque.leyenda || "imagen"}|${bloque.anchoPorcentaje || 50}%](${bloque.src})`;
      }
      if (bloque.tipo === "table") {
        if (!bloque.filas || bloque.filas.length === 0) return "";
        const formatearCelda = (celda: CeldaTabla) => {
          if (celda.esHueco) {
            return mostrarRespuestas ? `**${celda.texto || "—"}**` : "________";
          }
          return celda.texto || " ";
        };
        const encabezado = `| ${bloque.filas[0].map(formatearCelda).join(" | ")} |`;
        const separador = `| ${bloque.filas[0].map(() => "---").join(" | ")} |`;
        const cuerpo = bloque.filas
          .slice(1)
          .map((fila) => `| ${fila.map(formatearCelda).join(" | ")} |`)
          .join("\n");
        return `${encabezado}\n${separador}\n${cuerpo}`;
      }
      if (bloque.tipo === "video") {
        return `📺 **Video${bloque.video.leyenda ? `: ${bloque.video.leyenda}` : ""}**: ${
          bloque.video.url
        }`;
      }
      return "";
    })
    .filter(Boolean)
    .join("\n\n");
}
