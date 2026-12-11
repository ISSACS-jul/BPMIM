import React from "react";
import {
  BloqueContenido,
  ParEmparejamiento,
  Opcion,
  DisposicionOpciones,
  ElementoOrdenamiento,
  ModalidadPregunta,
  TipoPregunta,
} from "../../types/quiz";
import { renderInlineRichText } from "../../utils/blockRenderer";
import { getImageSync } from "../../utils/imageStore";
import { construirOrdenEmparejamientoMezclado } from "../../utils/matchingHelper";
import { BlocksView } from "../BlocksView";
import { Eye } from "lucide-react";

interface StudioVistaPreviaProps {
  modality: ModalidadPregunta;
  type: TipoPregunta;
  stimulusTitle: string;
  stimulusRangeNote: string;
  blocks: BloqueContenido[];
  options: Opcion[];
  optionLayout: DisposicionOpciones;
  requireJustification: boolean;
  matchingPairs: ParEmparejamiento[];
  matchingDistractors: string[];
  orderingItems: ElementoOrdenamiento[];
  numericAnswer: string;
  numericUnit: string;
  openResponseHeight: number;
  explanation: string;
}

const OPTION_LABELS = ["A", "B", "C", "D", "E", "F"];

export const StudioVistaPrevia: React.FC<StudioVistaPreviaProps> = ({
  modality,
  type,
  stimulusTitle,
  stimulusRangeNote,
  blocks,
  options,
  optionLayout,
  requireJustification,
  matchingPairs,
  matchingDistractors,
  orderingItems,
  numericAnswer,
  numericUnit,
  openResponseHeight,
  explanation,
}) => {
  const layoutGridClass =
    optionLayout === "horizontal"
      ? "grid grid-cols-2 sm:grid-cols-4 gap-2"
      : optionLayout === "vertical"
      ? "flex flex-col gap-2"
      : "grid grid-cols-1 sm:grid-cols-2 gap-2";

  return (
    <div className="w-full lg:w-[44%] h-full overflow-y-auto p-6 bg-slate-950/50 space-y-4">
      <div className="flex items-center justify-between border-b border-slate-750 pb-2.5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-400">
          <Eye className="w-4 h-4" />
          <span>Vista Previa en Vivo</span>
        </div>
        <span
          className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${
            modality === "digital"
              ? "bg-indigo-500/15 text-indigo-300 border-indigo-500/40"
              : "bg-sky-500/15 text-sky-300 border-sky-500/40"
          }`}
        >
          {modality === "digital" ? "Solo Digital" : "Imprimible / Físico"}
        </span>
      </div>

      <div
        className={`rounded-2xl p-5 border space-y-4 ${
          type === "stimulus"
            ? "bg-amber-500/5 border-amber-500/40"
            : "bg-slate-850 border-slate-750"
        }`}
      >
        {type === "stimulus" && (
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-amber-500/30">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-wide">
              {stimulusTitle || "Contexto Compartido"}
            </span>
            {stimulusRangeNote && (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                {stimulusRangeNote}
              </span>
            )}
          </div>
        )}

        <BlocksView blocks={blocks} />

        {(type === "multiple_choice" || type === "multiple_response" || type === "true_false") && (
          <div className="space-y-3">
            <div className={layoutGridClass}>
              {options.map((opt, idx) => {
                const optImg = opt.imagen
                  ? opt.imagen.startsWith("imagenes/") || opt.imagen.startsWith("images/")
                    ? getImageSync(opt.imagen) || opt.imagen
                    : opt.imagen
                  : null;
                return (
                  <div
                    key={opt.id || idx}
                    className={`p-2.5 rounded-xl border text-xs flex flex-col gap-1.5 ${
                      opt.esCorrecta
                        ? "bg-emerald-950/25 border-emerald-700/50 text-emerald-200"
                        : "bg-slate-900 border-slate-750 text-slate-200"
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <span className="font-bold font-mono text-slate-400 shrink-0">
                        {OPTION_LABELS[idx]}.
                      </span>
                      <div
                        className="flex-1 break-words"
                        dangerouslySetInnerHTML={{
                          __html: renderInlineRichText(opt.texto || `Opción ${OPTION_LABELS[idx]}`),
                        }}
                      />
                    </div>
                    {optImg && (
                      <img
                        src={optImg}
                        alt={`Opción ${OPTION_LABELS[idx]}`}
                        style={{ maxWidth: `${opt.anchoImagen || 80}%` }}
                        className="rounded-lg mx-auto border border-slate-700"
                      />
                    )}
                  </div>
                );
              })}
            </div>
            {type === "true_false" && requireJustification && (
              <div className="p-3 rounded-lg border border-slate-700 border-l-[3.5px] border-l-amber-500 bg-slate-900/60 text-[11px] text-slate-400 italic">
                Justifique su respuesta: ____________________________________________
              </div>
            )}
          </div>
        )}

        {type === "matching" && (
          <div className="p-3.5 rounded-xl bg-slate-900/50 border border-slate-750">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-stretch text-xs">
              <div className="flex flex-col h-full">
                <div className="font-bold text-slate-400 uppercase text-[10px] tracking-wider mb-2 text-center">
                  Columna A (Premisas)
                </div>
                <div className="flex-1 flex flex-col justify-evenly gap-2">
                  {matchingPairs.map((p, i) => (
                    <div
                      key={p.id}
                      className="p-2.5 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-between gap-2"
                    >
                      <span className="flex-1">
                        <strong className="text-sky-400 font-mono mr-1.5">{i + 1}.</strong>
                        {p.izquierda || `Premisa ${i + 1}`}
                      </span>
                      <span className="text-slate-400 font-mono bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700">
                        [ &nbsp; ]
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex flex-col h-full">
                <div className="font-bold text-slate-400 uppercase text-[10px] tracking-wider mb-2 text-center">
                  Columna B (Respuestas)
                </div>
                <div className="flex-1 flex flex-col justify-evenly gap-2">
                  {construirOrdenEmparejamientoMezclado(matchingPairs, matchingDistractors).map((itemB, i) => (
                    <div
                      key={i}
                      className="p-2.5 rounded-lg bg-slate-900 border border-slate-700"
                    >
                      <strong className="text-amber-400 font-mono mr-1.5">
                        {String.fromCharCode(65 + i)}.
                      </strong>
                      {itemB.texto || `Opción ${String.fromCharCode(65 + i)}`}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {type === "ordering" && (
          <div className="space-y-2 text-xs">
            {orderingItems.map((item, idx) => (
              <div
                key={item.id}
                className="p-2.5 rounded-lg bg-slate-900 border border-slate-750 flex items-center gap-3"
              >
                <span className="w-6 h-6 rounded bg-slate-800 border border-slate-700 text-center leading-6 font-mono text-slate-400">
                  &nbsp;
                </span>
                <span className="flex-1 text-slate-200">{item.texto || `Paso ${idx + 1}`}</span>
              </div>
            ))}
          </div>
        )}

        {type === "numeric" && (
          <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-900 border border-slate-750 text-xs">
            <span className="text-slate-400 font-medium">Respuesta:</span>
            <div className="w-36 h-8 rounded-lg border-b-2 border-sky-500 bg-slate-850 flex items-center justify-center font-mono text-emerald-400">
              {numericAnswer || "________"}
            </div>
            {numericUnit && (
              <span className="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-slate-200 font-semibold">
                {numericUnit}
              </span>
            )}
          </div>
        )}

        {type === "open" && (
          <div
            style={{ height: `${openResponseHeight * 24}px`, minHeight: "64px" }}
            className="p-3 rounded-lg bg-slate-900/80 border border-slate-700 border-l-[3.5px] border-l-amber-500 text-[11px] text-slate-400 italic"
          >
            [Espacio de respuesta ({openResponseHeight} cm)]
          </div>
        )}

        {explanation && (
          <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-800/40 text-xs text-emerald-200">
            <strong className="text-emerald-400 block mb-1">Solución / Justificación:</strong>
            <div dangerouslySetInnerHTML={{ __html: renderInlineRichText(explanation) }} />
          </div>
        )}
      </div>
    </div>
  );
};
