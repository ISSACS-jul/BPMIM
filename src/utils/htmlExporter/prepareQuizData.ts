import { parseImageAlt } from "../imageSize";
import { Cuestionario } from "../../types/quiz";
import { getImageSync } from "../imageStore";
import { obtenerDerechaEmparejamientoMezclada } from "../matchingHelper";
import { parseVideoUrl } from "../markdownRenderer";
import { ensureQuestionBlocks, blocksToExportText } from "../blockRenderer";

export interface HtmlQuizConfig {
  timerMinutes: number; // 0 para sin límite
  shuffleQuestions: boolean;
}

function embedImagesInMarkdown(text: string): string {
  if (!text) return "";
  return text.replace(
    /!\[(.*?)\]\(((?:imagenes\/|images\/|\.\/imagenes\/)[^)\s]+)\)/g,
    (_match, altRaw, path) => {
      const cached = getImageSync(path);
      const { alt, widthPercent } = parseImageAlt(altRaw);
      const src = cached || path;
      return `<img src="${src}" alt="${alt}" style="max-width:${widthPercent}%;height:auto;margin:0.75rem auto;display:block;border-radius:0.5rem;" />`;
    }
  );
}

export function buildQuizDataJson(quiz: Cuestionario, config: HtmlQuizConfig): string {
  const preparedQuestions = quiz.elementos.map((item, idx) => {
    const q = ensureQuestionBlocks(item.pregunta);
    const isChoice =
      q.tipo === "multiple_choice" ||
      q.tipo === "multiple_response" ||
      q.tipo === "true_false";

    const blockVideos = q.bloques
      .filter((b): b is Extract<typeof b, { tipo: "video" }> => b.tipo === "video")
      .map((b) => b.video);
    const allVideos = blockVideos.length > 0 ? blockVideos : q.videos || [];

    const nonVideoBlocks = q.bloques.filter((b) => b.tipo !== "video");
    let fullPrompt = blocksToExportText(nonVideoBlocks, { mostrarRespuestasHuecos: false });
    if (q.tipo === "stimulus" && q.tituloEstimulo) {
      fullPrompt = `**${q.tituloEstimulo}**\n\n${fullPrompt}`;
    }
    if (q.videos && q.videos.length > 0) {
      const videoMd = q.videos
        .map((v) => {
          const cuesNote =
            v.puntosControl && v.puntosControl.length > 0
              ? `\n` +
                [...v.puntosControl]
                  .sort((a, b) => a.segundos - b.segundos)
                  .map((cp, cpI) => {
                    const mm = Math.floor(cp.segundos / 60);
                    const ss = Math.floor(cp.segundos % 60).toString().padStart(2, "0");
                    return `  - ⏸ **Pausa ${cpI + 1} (${mm}:${ss})**: ${cp.enunciado}`;
                  })
                  .join("\n")
              : "";
          return `\n\n📺 **Video${v.leyenda ? `: ${v.leyenda}` : ""}**: [${v.url}](${v.url})${cuesNote}`;
        })
        .join("");
      fullPrompt += videoMd;
    }
    if (q.tipo === "matching" && q.paresEmparejamiento) {
      const rightCol = obtenerDerechaEmparejamientoMezclada(q);
      const maxLen = Math.max(q.paresEmparejamiento.length, rightCol.length);
      const rows: string[] = [];
      for (let i = 0; i < maxLen; i++) {
        const l = q.paresEmparejamiento[i]
          ? `${i + 1}. ${q.paresEmparejamiento[i].izquierda}`
          : "";
        const r = rightCol[i] ? `${String.fromCharCode(65 + i)}. ${rightCol[i].texto}` : "";
        rows.push(`${l}   |   ${r}`);
      }
      fullPrompt += `\n\n${rows.join("\n")}`;
    }
    if (q.tipo === "ordering" && q.elementosOrdenamiento) {
      const ordMd = q.elementosOrdenamiento.map((o) => `- [ ] ${o.texto}`).join("\n");
      fullPrompt += `\n\n${ordMd}`;
    }
    fullPrompt = fullPrompt.replace(/\{\{([^}]+?)\}\}/g, "________");

    const promptProcessed = embedImagesInMarkdown(fullPrompt);
    const explanationProcessed = embedImagesInMarkdown(
      q.explicacion ||
        (q.tipo === "numeric" && q.respuestaNumerica
          ? `Respuesta: ${q.respuestaNumerica} ${q.unidadNumerica || ""}`
          : "")
    );

    const options = isChoice
      ? q.opciones.map((opt) => {
          const textPart = embedImagesInMarkdown(opt.texto || "");
          const imgPart = opt.imagen
            ? `\n${embedImagesInMarkdown(`![opcion|${opt.anchoImagen || 80}%](${opt.imagen})`)}`
            : "";
          return `${textPart}${imgPart}`.trim();
        })
      : [];
    const correctOptionIndex = isChoice
      ? q.opciones.findIndex((opt) => opt.esCorrecta)
      : -1;

    let keywords: string[] = [];
    const refText = q.explicacion || q.respuestaNumerica || "";
    if (!isChoice && refText) {
      keywords = refText
        .replace(/[^\w\sáéíóúÁÉÍÓÚñÑ]/g, " ")
        .split(/\s+/)
        .filter((w) => w.length > 4)
        .slice(0, 8);
    }

    return {
      id: `q_${idx + 1}`,
      type: q.tipo === "video_quiz" ? "video_quiz" : isChoice ? "multiple" : "open",
      text: promptProcessed,
      points: q.tipo === "stimulus" ? 0 : item.puntos || 1.0,
      options,
      correctOption: correctOptionIndex >= 0 ? correctOptionIndex : 0,
      keywords,
      modelAnswer: !isChoice ? explanationProcessed : "",
      explanation: explanationProcessed,
      videos: allVideos.map((v) => {
        const p = parseVideoUrl(v.url);
        return {
          id: v.id,
          url: v.url,
          kind: p.kind,
          embedUrl: p.embedUrl,
          youtubeId: p.youtubeId || null,
          caption: v.leyenda || "",
          playbackScope: v.alcanceReproduccion || "full",
          startSeconds: v.segundoInicio || 0,
          endSeconds: v.segundoFin,
          feedbackMode: v.modoRetroalimentacion || "at_end",
          feedbackAtSeconds: v.retroalimentacionEnSegundos,
          cuePoints: [...(v.puntosControl || [])]
            .sort((a, b) => a.segundos - b.segundos)
            .map((cp) => ({
              id: cp.id,
              timeSeconds: cp.segundos,
              prompt: cp.enunciado,
              options: cp.opciones,
              explanation: cp.explicacion,
            })),
        };
      }),
    };
  });

  const quizData = {
    institution: quiz.encabezado.institucion || "Institución Educativa",
    course: quiz.encabezado.curso || "Curso",
    title: quiz.encabezado.titulo || "Evaluación de Conocimientos",
    teacher: quiz.encabezado.docente || "",
    date: quiz.encabezado.fecha || "",
    instructions: quiz.encabezado.instrucciones || "Lea atentamente y responda cada pregunta.",
    timerMinutes: config.timerMinutes,
    shuffleQuestions: config.shuffleQuestions,
    questions: preparedQuestions,
  };

  const quizDataJson = JSON.stringify(quizData).replace(/<\/script>/gi, "<\\/script>");
  return quizDataJson;
}
