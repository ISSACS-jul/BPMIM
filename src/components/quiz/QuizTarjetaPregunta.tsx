import React from "react";
import { ElementoCuestionario, ETIQUETAS_TIPO_PREGUNTA } from "../../types/quiz";
import { ensureQuestionBlocks, renderInlineRichText } from "../../utils/blockRenderer";
import { getImageSync } from "../../utils/imageStore";
import { obtenerDerechaEmparejamientoMezclada } from "../../utils/matchingHelper";
import { BlocksView } from "../BlocksView";
import { ChevronUp, ChevronDown, Trash2 } from "lucide-react";

interface QuizTarjetaPreguntaProps {
  item: ElementoCuestionario;
  index: number;
  totalItems: number;
  questionNumber: number | null;
  isSolutions: boolean;
  onMoveItem: (index: number, direction: "up" | "down") => void;
  onUpdatePoints: (instanceId: string, points: number) => void;
  onRemoveItem: (instanceId: string) => void;
}

const OPTION_LABELS = ["A", "B", "C", "D", "E", "F"];

export const QuizTarjetaPregunta: React.FC<QuizTarjetaPreguntaProps> = ({
  item,
  index,
  totalItems,
  questionNumber,
  isSolutions,
  onMoveItem,
  onUpdatePoints,
  onRemoveItem,
}) => {
  const q = item.pregunta;
  const normalized = ensureQuestionBlocks(q);
  const isStimulus = q.tipo === "stimulus";
  const isOpenType = q.tipo === "open";
  const isChoiceType =
    q.tipo === "multiple_choice" ||
    q.tipo === "multiple_response" ||
    q.tipo === "true_false";

  const layoutClass =
    q.disposicionOpciones === "horizontal"
      ? "grid grid-cols-2 sm:grid-cols-4 gap-2"
      : q.disposicionOpciones === "vertical"
      ? "flex flex-col gap-2"
      : "grid grid-cols-1 sm:grid-cols-2 gap-2";

  return (
    <div
      className={`group relative rounded-xl p-5 transition-all shadow-sm border ${
        isStimulus
          ? "bg-amber-500/5 border-amber-500/40"
          : "bg-slate-850 border-slate-750 hover:border-slate-600"
      }`}
    >
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-750">
        <div className="flex items-center space-x-2">
          {isStimulus ? (
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400 font-bold text-[11px] border border-amber-500/40 uppercase tracking-wide">
              {q.tituloEstimulo || "Estímulo Compartido"}
              {q.notaRangoEstimulo ? ` (${q.notaRangoEstimulo})` : ""}
            </span>
          ) : (
            <>
              <span className="w-6 h-6 rounded-full bg-sky-600/20 text-sky-400 font-bold text-xs flex items-center justify-center border border-sky-500/30">
                {questionNumber}
              </span>
              <span className="text-xs font-semibold text-slate-200">
                Pregunta #{questionNumber}
              </span>
              <span className="text-[10px] text-slate-400 px-2 py-0.5 rounded bg-slate-800 border border-slate-700">
                {ETIQUETAS_TIPO_PREGUNTA[q.tipo as keyof typeof ETIQUETAS_TIPO_PREGUNTA] || q.tipo}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-0.5 bg-slate-800 rounded border border-slate-700">
            <button
              onClick={() => onMoveItem(index, "up")}
              disabled={index === 0}
              title="Subir posición"
              className="p-1 text-slate-400 hover:text-white disabled:opacity-30"
            >
              <ChevronUp className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onMoveItem(index, "down")}
              disabled={index === totalItems - 1}
              title="Bajar posición"
              className="p-1 text-slate-400 hover:text-white disabled:opacity-30"
            >
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
          </div>

          {!isStimulus && (
            <div className="flex items-center space-x-1 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
              <input
                type="number"
                min="0"
                step="0.5"
                value={item.puntos || 1}
                onChange={(e) =>
                  onUpdatePoints(item.idInstancia, parseFloat(e.target.value) || 0)
                }
                className="w-10 bg-transparent text-xs text-right text-sky-400 font-semibold focus:outline-none"
              />
              <span className="text-[10px] text-slate-400">pts</span>
            </div>
          )}

          <button
            onClick={() => onRemoveItem(item.idInstancia)}
            title="Quitar del examen"
            className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-950/30 rounded transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="mb-4">
        <BlocksView blocks={normalized.bloques} showBlankAnswers={isSolutions} />
      </div>

      {isOpenType && (
        <div
          style={{
            height: `${(q.altoRespuestaAbierta || 3.5) * 26}px`,
            minHeight: "70px",
          }}
          className="w-full bg-slate-900/60 border border-slate-700 border-l-[3.5px] border-l-amber-500 rounded-lg p-2.5 text-[11px] text-slate-400 italic select-none"
        >
          [Espacio asignado para procedimiento y respuesta escrita del estudiante]
        </div>
      )}

      {isChoiceType && (
        <div className="space-y-2.5">
          <div className={layoutClass}>
            {q.opciones.map((opt, optIdx) => {
              const renderedOpt = renderInlineRichText(opt.texto);
              const highlightCorrect = isSolutions && opt.esCorrecta;
              const optImg = opt.imagen
                ? opt.imagen.startsWith("imagenes/") || opt.imagen.startsWith("images/")
                  ? getImageSync(opt.imagen) || opt.imagen
                  : opt.imagen
                : null;

              return (
                <div
                  key={opt.id || optIdx}
                  className={`flex flex-col gap-1.5 text-xs p-2.5 rounded-lg border transition-colors ${
                    highlightCorrect
                      ? "bg-emerald-950/30 border-emerald-700 text-emerald-200 font-medium"
                      : "bg-slate-900/60 border-slate-750 text-slate-300"
                  }`}
                >
                  <div className="flex items-start space-x-2">
                    <span
                      className={`font-bold shrink-0 text-xs font-mono ${
                        highlightCorrect ? "text-emerald-400" : "text-sky-400"
                      }`}
                    >
                      {OPTION_LABELS[optIdx]}.
                    </span>
                    <div
                      className="flex-1 break-words [&>p]:inline"
                      dangerouslySetInnerHTML={{ __html: renderedOpt }}
                    />
                    {highlightCorrect && (
                      <span className="text-[10px] bg-emerald-600 text-white font-bold px-1.5 py-0.5 rounded shrink-0">
                        Correcta
                      </span>
                    )}
                  </div>
                  {optImg && (
                    <img
                      src={optImg}
                      alt={`Opción ${OPTION_LABELS[optIdx]}`}
                      style={{ maxWidth: `${opt.anchoImagen || 80}%` }}
                      className="rounded-lg mx-auto border border-slate-700"
                    />
                  )}
                </div>
              );
            })}
          </div>
          {q.tipo === "true_false" && q.requiereJustificacion && (
            <div className="p-2.5 rounded-lg border border-slate-700 border-l-[3.5px] border-l-amber-500 bg-slate-900/60 text-[11px] text-slate-400 italic">
              Justificación: __________________________________________________________________
            </div>
          )}
        </div>
      )}

      {q.tipo === "matching" && q.paresEmparejamiento && (() => {
        const rightCol = obtenerDerechaEmparejamientoMezclada(q);
        return (
          <div className="p-3.5 rounded-xl bg-slate-900/50 border border-slate-750">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-stretch text-xs">
              <div className="flex flex-col h-full">
                <div className="font-bold text-slate-400 uppercase text-[10px] tracking-wider mb-2 text-center">
                  Columna A (Premisas)
                </div>
                <div className="flex-1 flex flex-col justify-evenly gap-2">
                  {q.paresEmparejamiento.map((pair, pIdx) => {
                    const matchedIdx = rightCol.findIndex((r) => r.idPar === pair.id);
                    const correctLetter =
                      matchedIdx >= 0 ? String.fromCharCode(65 + matchedIdx) : "?";
                    return (
                      <div
                        key={pair.id || pIdx}
                        className="p-2.5 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-between gap-2 shadow-sm"
                      >
                        <span className="flex-1">
                          <strong className="text-sky-400 font-mono mr-1.5">{pIdx + 1}.</strong>
                          {pair.izquierda}
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-mono text-slate-300 bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700">
                            {isSolutions ? `[ ${correctLetter} ]` : "[   ]"}
                          </span>
                          <span className="w-2 h-2 rounded-full bg-sky-400/70 hidden sm:inline-block" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="flex flex-col h-full">
                <div className="font-bold text-slate-400 uppercase text-[10px] tracking-wider mb-2 text-center">
                  Columna B (Respuestas)
                </div>
                <div className="flex-1 flex flex-col justify-evenly gap-2">
                  {rightCol.map((itemB, rIdx) => (
                    <div
                      key={rIdx}
                      className="p-2.5 rounded-lg bg-slate-900 border border-slate-700 flex items-center gap-2 shadow-sm"
                    >
                      <span className="w-2 h-2 rounded-full bg-amber-400/70 shrink-0 hidden sm:inline-block" />
                      <span className="flex-1">
                        <strong className="text-amber-400 font-mono mr-1.5">
                          {String.fromCharCode(65 + rIdx)}.
                        </strong>
                        {itemB.texto}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {q.tipo === "ordering" && q.elementosOrdenamiento && (
        <div className="space-y-1.5 text-xs">
          {q.elementosOrdenamiento.map((ord, oIdx) => (
            <div
              key={ord.id || oIdx}
              className="p-2 rounded-lg bg-slate-900 border border-slate-750 flex items-center gap-2.5"
            >
              <span className="w-6 h-6 rounded bg-slate-800 border border-slate-700 text-center leading-6 font-mono font-bold text-sky-400">
                {isSolutions ? oIdx + 1 : " "}
              </span>
              <span className="text-slate-200">{ord.texto}</span>
            </div>
          ))}
        </div>
      )}

      {q.tipo === "numeric" && (
        <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-900 border border-slate-750 text-xs">
          <span className="text-slate-400 font-medium">Respuesta:</span>
          <span className="min-w-[110px] border-b-2 border-sky-500/70 pb-0.5 text-center font-mono font-bold text-emerald-400">
            {isSolutions ? q.respuestaNumerica || "—" : "\u00A0"}
          </span>
          {q.unidadNumerica && (
            <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 font-medium">
              {q.unidadNumerica}
            </span>
          )}
          {isSolutions && q.toleranciaNumerica && (
            <span className="text-[11px] text-slate-400">({q.toleranciaNumerica})</span>
          )}
        </div>
      )}

      {isSolutions && q.explicacion && (
        <div className="mt-3 p-2.5 bg-sky-950/30 border border-sky-800/40 rounded-lg text-xs text-sky-200">
          <span className="font-semibold text-sky-300">
            {isOpenType ? "Criterio de Evaluación / Solución: " : "Solución / Justificación: "}
          </span>
          <div
            className="inline"
            dangerouslySetInnerHTML={{
              __html: renderInlineRichText(q.explicacion),
            }}
          />
        </div>
      )}
    </div>
  );
};
