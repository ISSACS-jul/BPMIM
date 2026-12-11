import React from "react";
import { Pregunta } from "../../types/quiz";
import { renderInlineRichText } from "../../utils/blockRenderer";
import { getImageSync } from "../../utils/imageStore";
import { obtenerDerechaEmparejamientoMezclada } from "../../utils/matchingHelper";
import { CheckCircle2 } from "lucide-react";

interface QuestionCardBodyProps {
  question: Pregunta;
}

const OPTION_LABELS = ["A", "B", "C", "D", "E", "F"];

export const QuestionCardBody: React.FC<QuestionCardBodyProps> = ({ question }) => {
  const isChoiceType =
    question.tipo === "multiple_choice" ||
    question.tipo === "multiple_response" ||
    question.tipo === "true_false";

  const layoutClass =
    question.disposicionOpciones === "horizontal"
      ? "grid grid-cols-2 sm:grid-cols-4 gap-1.5"
      : question.disposicionOpciones === "vertical"
      ? "flex flex-col gap-1.5"
      : "grid grid-cols-1 sm:grid-cols-2 gap-1.5";

  return (
    <>
      {question.tipo === "open" && (
        <div className="mb-3 p-3 rounded-md text-[11px] italic bg-slate-900 border border-slate-750 border-l-[3.5px] border-l-amber-500 text-slate-400">
          [Espacio para respuesta escrita del estudiante: {question.altoRespuestaAbierta || 3.5} cm]
        </div>
      )}

      {isChoiceType && (
        <div className={`${layoutClass} mb-3`}>
          {question.opciones.map((opt, i) => {
            const renderedOpt = renderInlineRichText(opt.texto);
            const optImg = opt.imagen
              ? opt.imagen.startsWith("imagenes/") || opt.imagen.startsWith("images/")
                ? getImageSync(opt.imagen) || opt.imagen
                : opt.imagen
              : null;
            return (
              <div
                key={opt.id || i}
                className={`flex flex-col gap-1 text-xs p-2 rounded-lg transition-colors border ${
                  opt.esCorrecta
                    ? "bg-emerald-950/25 border-emerald-800/40 text-emerald-300"
                    : "bg-slate-900 border-slate-750 text-slate-300"
                }`}
              >
                <div className="flex items-start gap-2">
                  <span
                    className={`font-bold shrink-0 text-[11px] px-1 rounded font-mono ${
                      opt.esCorrecta ? "text-emerald-400" : "text-slate-400"
                    }`}
                  >
                    {OPTION_LABELS[i]}.
                  </span>
                  <div
                    className="flex-1 break-words [&>p]:inline"
                    dangerouslySetInnerHTML={{ __html: renderedOpt }}
                  />
                  {opt.esCorrecta && (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-400" />
                  )}
                </div>
                {optImg && (
                  <img
                    src={optImg}
                    alt={`Opción ${OPTION_LABELS[i]}`}
                    style={{ maxWidth: `${opt.anchoImagen || 80}%` }}
                    className="rounded max-h-24 object-contain mx-auto border border-slate-700"
                  />
                )}
              </div>
            );
          })}
        </div>
      )}

      {question.tipo === "matching" &&
        question.paresEmparejamiento &&
        (() => {
          const rightCol = obtenerDerechaEmparejamientoMezclada(question);
          return (
            <div className="mb-3 space-y-1 text-[11px]">
              {question.paresEmparejamiento.map((p, idx) => (
                <div
                  key={p.id || idx}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded bg-slate-900 border border-slate-750 text-slate-300"
                >
                  <span className="font-mono text-sky-400 font-bold">{idx + 1}.</span>
                  <span className="flex-1 truncate">{p.izquierda}</span>
                  <span className="text-slate-500">↔</span>
                  <span className="flex-1 truncate text-amber-300">
                    {rightCol[idx] ? `${String.fromCharCode(65 + idx)}. ${rightCol[idx].texto}` : "—"}
                  </span>
                </div>
              ))}
            </div>
          );
        })()}

      {question.tipo === "ordering" && question.elementosOrdenamiento && (
        <div className="mb-3 space-y-1 text-[11px]">
          {question.elementosOrdenamiento.map((o, idx) => (
            <div
              key={o.id || idx}
              className="flex items-center gap-2 px-2.5 py-1 rounded bg-slate-900 border border-slate-750 text-slate-300"
            >
              <span className="font-mono text-sky-400 font-bold">{idx + 1}.</span>
              <span className="truncate">{o.texto}</span>
            </div>
          ))}
        </div>
      )}

      {question.tipo === "numeric" && (
        <div className="mb-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-750 text-xs">
          <span className="text-slate-400">Respuesta esperada:</span>
          <strong className="font-mono text-emerald-400">
            {question.respuestaNumerica || "—"} {question.unidadNumerica || ""}
          </strong>
        </div>
      )}
    </>
  );
};
