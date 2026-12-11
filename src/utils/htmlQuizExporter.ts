import { Cuestionario } from "../types/quiz";
import { buildQuizDataJson, HtmlQuizConfig } from "./htmlExporter/prepareQuizData";
import { buildQuizRuntimeScript } from "./htmlExporter/quizRuntimeScript";
import { buildQuizHtmlDocument } from "./htmlExporter/htmlTemplate";

export type { HtmlQuizConfig };

/**
 * Genera una página HTML interactiva autocontenida basada en el examen/cuestionario.
 */
export function generarCuestionarioHtml(cuestionario: Cuestionario, config: HtmlQuizConfig): string {
  const quizDataJson = buildQuizDataJson(cuestionario, config);
  const runtimeScript = buildQuizRuntimeScript(quizDataJson);
  return buildQuizHtmlDocument(cuestionario.encabezado, runtimeScript);
}

// Alias de compatibilidad
export const generateHtmlQuiz = generarCuestionarioHtml;
