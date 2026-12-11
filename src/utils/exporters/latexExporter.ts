import { saveAs } from "file-saver";
import { Cuestionario } from "../../types/quiz";
import { parseImageAlt } from "../imageSize";
import { getShuffledMatchingRight } from "../matchingHelper";
import { ensureQuestionBlocks, blocksToExportText } from "../blockRenderer";
import { buildLatexPreamble, sanitizeFilename } from "./latexPreamble";

export function generateLatexCode(
  cuestionario: Cuestionario,
  modo: "exam" | "solutions" = "exam"
): string {
  const esSolucionario = modo === "solutions";
  const esSeleccion = (tipo: string) =>
    tipo === "multiple_choice" || tipo === "multiple_response" || tipo === "true_false";
  const totalSeleccion = cuestionario.elementos.filter((elemento) =>
    esSeleccion(elemento.pregunta.tipo)
  ).length;

  let tex = buildLatexPreamble(cuestionario.encabezado);

  if (totalSeleccion > 0 && cuestionario.encabezado.mostrarHojaRespuestas !== false) {
    tex += `
% ============================================================
%  HOJA DE RESPUESTAS (${totalSeleccion} preguntas de opción múltiple)
% ============================================================
\\hojarespuestas{${totalSeleccion}}
\\vspace{6pt}
`;
  }

  tex += `
% ============================================================
%  PREGUNTAS
% ============================================================
`;

  let numPregunta = 0;
  cuestionario.elementos.forEach((elemento) => {
    const pregunta = ensureQuestionBlocks(elemento.pregunta);
    const textoEnunciado = blocksToExportText(pregunta.bloques, {
      mostrarRespuestasHuecos: esSolucionario,
    });
    if (pregunta.tipo !== "stimulus") numPregunta += 1;

    const notasVideo =
      pregunta.videos && pregunta.videos.length > 0
        ? `\n\n{\\footnotesize\\color{azulprincipal}\\textbf{Material audiovisual:} ${pregunta.videos
            .map((v) => `${v.leyenda ? v.leyenda + ": " : ""}${v.url}`)
            .join(" | ")}}`
        : "";

    if (pregunta.tipo === "stimulus") {
      tex += `\\begin{tcolorbox}[enhanced, colback=azulsuave, colframe=dorado, boxrule=0.8pt, arc=2pt]\n`;
      if (pregunta.tituloEstimulo) {
        tex += `{\\sffamily\\small\\bfseries\\color{azulprincipal} ${formatearCuerpoLatex(
          pregunta.tituloEstimulo
        )}${
          pregunta.notaRangoEstimulo
            ? ` (${formatearCuerpoLatex(pregunta.notaRangoEstimulo)})`
            : ""
        }}\\\\[4pt]\n`;
      }
      tex += `${formatearCuerpoLatex(textoEnunciado)}${notasVideo}\n\\end{tcolorbox}\n\\vspace{6pt}\n\n`;
    } else if (pregunta.tipo === "open") {
      const alto = pregunta.altoRespuestaAbierta
        ? `${pregunta.altoRespuestaAbierta}cm`
        : "3.5cm";
      tex += `\\preguntaAbierta{${formatearCuerpoLatex(
        textoEnunciado
      )}${notasVideo}}{${alto}}\n\n`;

      if (esSolucionario && pregunta.explicacion) {
        tex += `{\\footnotesize\\color{azulprincipal}\\textbf{Criterio/Solución Pregunta ${numPregunta}:} ${formatearCuerpoLatex(
          pregunta.explicacion
        )}}\n\\vspace{8pt}\n\n`;
      }
    } else if (pregunta.tipo === "matching" && pregunta.paresEmparejamiento) {
      const pares = pregunta.paresEmparejamiento;
      const columnaDerecha = getShuffledMatchingRight(pregunta);
      const maxFilas = Math.max(pares.length, columnaDerecha.length);
      const filasTex: string[] = [];
      for (let i = 0; i < maxFilas; i++) {
        const parteIzquierda = pares[i]
          ? `${i + 1}. ${formatearCuerpoLatex(pares[i].izquierda)}`
          : "";
        const parteDerecha = columnaDerecha[i]
          ? `${String.fromCharCode(65 + i)}. ${formatearCuerpoLatex(columnaDerecha[i].texto)}`
          : "";
        const cajaRespuesta = pares[i]
          ? esSolucionario
            ? `[ ${String.fromCharCode(
                65 +
                  Math.max(
                    0,
                    columnaDerecha.findIndex((r) => r.idPar === pares[i].id)
                  )
              )} ]`
            : "[ \\quad ]"
          : "";
        filasTex.push(`  ${parteIzquierda} \\hfill ${cajaRespuesta} \\quad ${parteDerecha}`);
      }
      const paresTex = filasTex.join(" \\\\\n");
      tex += `\\preguntaAbierta{${formatearCuerpoLatex(
        textoEnunciado
      )}${notasVideo}\\\\[6pt]\n${paresTex}}{1.2cm}\n\n`;
    } else if (pregunta.tipo === "ordering" && pregunta.elementosOrdenamiento) {
      const pasosTex = pregunta.elementosOrdenamiento
        .map((itemOrden) => `  [ \\quad ] ${formatearCuerpoLatex(itemOrden.texto)}`)
        .join(" \\\\\n");
      tex += `\\preguntaAbierta{${formatearCuerpoLatex(
        textoEnunciado
      )}${notasVideo}\\\\[6pt]\n${pasosTex}}{1.2cm}\n\n`;
    } else if (pregunta.tipo === "numeric" || pregunta.tipo === "fill_blanks") {
      const lineaRespuesta =
        pregunta.tipo === "numeric"
          ? `\\\\[6pt]\\textbf{Respuesta:} ${
              esSolucionario
                ? `${pregunta.respuestaNumerica || ""} ${pregunta.unidadNumerica || ""}`
                : "\\underline{\\hspace{3cm}} " + (pregunta.unidadNumerica || "")
            }`
          : "";
      tex += `\\preguntaAbierta{${formatearCuerpoLatex(
        textoEnunciado
      )}${notasVideo}${lineaRespuesta}}{1.2cm}\n\n`;
    } else {
      const opA = pregunta.opciones[0]?.texto || "";
      const opB = pregunta.opciones[1]?.texto || "";
      const opC = pregunta.opciones[2]?.texto || "";
      const opD = pregunta.opciones[3]?.texto || "";

      tex += `\\preguntaMC{${formatearCuerpoLatex(textoEnunciado)}${notasVideo}}
  {${formatearCuerpoLatex(opA)}}{${formatearCuerpoLatex(opB)}}
  {${formatearCuerpoLatex(opC)}}{${formatearCuerpoLatex(opD)}}\n\n`;

      if (pregunta.tipo === "true_false" && pregunta.requiereJustificacion) {
        tex += `{\\footnotesize\\color{gristexto}\\textit{Justifique su respuesta:} \\hrulefill}\\\\[6pt]\n`;
      }

      if (esSolucionario) {
        const opcionesCorrectas = pregunta.opciones
          .map((op, idx) =>
            op.esCorrecta ? ["A", "B", "C", "D", "E", "F"][idx] : null
          )
          .filter(Boolean)
          .join(", ");
        tex += `{\\footnotesize\\color{azulprincipal}\\textbf{Respuesta Correcta Pregunta ${numPregunta}:} Opción ${
          opcionesCorrectas || "N/A"
        }. ${formatearCuerpoLatex(pregunta.explicacion || "")}}\n\\vspace{8pt}\n\n`;
      }
    }
  });

  tex += `
% ---------- CIERRE ----------
\\vspace{6pt}
\\begin{center}
  \\tikz{\\draw[dorado,line width=0.6pt](0,0)--(2.2,0);}\\quad
  {\\sffamily\\small\\bfseries\\color{azulprincipal}\\textit{Fin del examen}}\\quad
  \\tikz{\\draw[dorado,line width=0.6pt](0,0)--(2.2,0);}\\\\[3pt]
  {\\sffamily\\scriptsize\\color{gristexto}Revise sus respuestas antes de entregar.}
\\end{center}

\\end{document}
`;

  return tex;
}

export function downloadLatexFile(
  cuestionario: Cuestionario,
  modo: "exam" | "solutions" = "exam"
) {
  const tex = generateLatexCode(cuestionario, modo);
  const blob = new Blob([tex], { type: "text/plain;charset=utf-8" });
  const nombreArchivo = `${sanitizeFilename(cuestionario.encabezado.titulo)}_${
    modo === "solutions" ? "Solucionario" : "Examen"
  }.tex`;
  saveAs(blob, nombreArchivo);
}

export function exportToLatex(
  cuestionario: Cuestionario,
  modo: "exam" | "solutions" = "exam"
) {
  downloadLatexFile(cuestionario, modo);
}

function formatearCuerpoLatex(cadena: string): string {
  if (!cadena) return "";
  const formateado = cadena.replace(
    /!\[(.*?)\]\(((?:imagenes\/|images\/|\.\/imagenes\/)[^)\s]+)\)/g,
    (_, altCrudo, ruta) => {
      const { widthPercent } = parseImageAlt(altCrudo);
      const escala = (widthPercent / 100).toFixed(2);
      const rutaLimpia = ruta.replace(/^\.\//, "");
      return `\\begin{center}\\includegraphics[width=${escala}\\linewidth]{${rutaLimpia}}\\end{center}`;
    }
  );
  return formateado.replace(/\n\n/g, "\\par\\vspace{4pt}\\noindent ");
}
