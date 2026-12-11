import React from "react";
import { PuntoControlVideo } from "../../types/quiz";
import { formatSeconds } from "./youtubePlayer";
import {
  Play,
  Pause,
  CheckCircle2,
  Circle,
  ArrowRight,
  Award,
  XCircle,
} from "lucide-react";

interface VideoCueOverlayProps {
  activeCue: PuntoControlVideo | null;
  showSummary: boolean;
  cuePoints: PuntoControlVideo[];
  answers: Record<string, number | string>;
  feedbackMode: "immediate" | "at_timestamp" | "at_end";
  feedbackAtSec?: number;
  onSelectOption: (cueId: string, idx: number) => void;
  onChangeTextAnswer: (cueId: string, value: string) => void;
  onResumeVideo: () => void;
  onCloseSummary: () => void;
}

export const VideoCueOverlay: React.FC<VideoCueOverlayProps> = ({
  activeCue,
  showSummary,
  cuePoints,
  answers,
  feedbackMode,
  feedbackAtSec,
  onSelectOption,
  onChangeTextAnswer,
  onResumeVideo,
  onCloseSummary,
}) => {
  return (
    <>
      {activeCue && (
        <div className="p-4 bg-slate-950/95 border-t-2 border-amber-500 space-y-3 animate-in fade-in duration-150">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
              <Pause className="w-3 h-3" />
              Pausa en {formatSeconds(activeCue.segundos)}
            </span>
            <span className="text-[10px] text-slate-400">
              {feedbackMode === "immediate"
                ? "Corrección inmediata"
                : feedbackMode === "at_timestamp" && feedbackAtSec !== undefined
                ? `Respuestas se mostrarán en ${formatSeconds(feedbackAtSec)}`
                : "Respuestas se mostrarán al final del video"}
            </span>
          </div>

          <p className="text-xs font-semibold text-slate-100 leading-relaxed">
            {activeCue.enunciado}
          </p>

          {activeCue.opciones && activeCue.opciones.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {activeCue.opciones.map((opt, idx) => {
                const chosen = answers[activeCue.id] === idx;
                const revealNow =
                  feedbackMode === "immediate" && answers[activeCue.id] !== undefined;

                let styleClass =
                  "bg-slate-900 border-slate-700 text-slate-200 hover:border-sky-500/50";
                if (revealNow) {
                  if (opt.esCorrecta) {
                    styleClass = "bg-emerald-950/40 border-emerald-500 text-emerald-200";
                  } else if (chosen) {
                    styleClass = "bg-rose-950/40 border-rose-500 text-rose-200";
                  }
                } else if (chosen) {
                  styleClass = "bg-sky-500/20 border-sky-500 text-sky-200 font-semibold";
                }

                return (
                  <button
                    key={opt.id || idx}
                    type="button"
                    onClick={() => onSelectOption(activeCue.id, idx)}
                    className={`p-2 rounded-lg border text-left text-xs flex items-center gap-2 transition-colors ${styleClass}`}
                  >
                    {chosen ? (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <Circle className="w-3.5 h-3.5 shrink-0 text-slate-500" />
                    )}
                    <span>{opt.texto}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <textarea
              rows={2}
              value={(answers[activeCue.id] as string) || ""}
              onChange={(e) => onChangeTextAnswer(activeCue.id, e.target.value)}
              placeholder="Escribe tu respuesta aquí..."
              className="w-full rounded-lg p-2 text-xs bg-slate-900 border border-slate-700 text-slate-100"
            />
          )}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={onResumeVideo}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Continuar Video</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {showSummary && cuePoints.length > 0 && (
        <div className="p-4 bg-slate-950/95 border-t-2 border-emerald-500 space-y-3 animate-in fade-in duration-150">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400">
              <Award className="w-4 h-4" />
              Revisión de Respuestas del Video
            </span>
            <button
              type="button"
              onClick={onCloseSummary}
              className="text-[11px] text-slate-400 hover:text-white"
            >
              Cerrar
            </button>
          </div>

          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {cuePoints.map((cp, idx) => {
              const userAns = answers[cp.id];
              const hasOpts = cp.opciones && cp.opciones.length > 0;
              const correctIdx = hasOpts
                ? cp.opciones!.findIndex((o) => o.esCorrecta)
                : -1;
              const isCorrect = hasOpts && userAns === correctIdx;

              return (
                <div
                  key={cp.id}
                  className="p-2.5 rounded-lg bg-slate-900 border border-slate-750 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-200">
                      #{idx + 1} ({formatSeconds(cp.segundos)}): {cp.enunciado}
                    </span>
                    {hasOpts &&
                      (isCorrect ? (
                        <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1 shrink-0">
                          <CheckCircle2 className="w-3 h-3" /> Correcta
                        </span>
                      ) : (
                        <span className="text-[10px] text-rose-400 font-bold flex items-center gap-1 shrink-0">
                          <XCircle className="w-3 h-3" /> Incorrecta
                        </span>
                      ))}
                  </div>
                  {hasOpts ? (
                    <div className="text-[11px] text-slate-400">
                      Tu respuesta:{" "}
                      <strong className="text-slate-200">
                        {typeof userAns === "number"
                          ? cp.opciones![userAns]?.texto || "—"
                          : "Sin responder"}
                      </strong>{" "}
                      &bull; Correcta:{" "}
                      <strong className="text-emerald-400">
                        {correctIdx >= 0 ? cp.opciones![correctIdx]?.texto : "—"}
                      </strong>
                    </div>
                  ) : (
                    <div className="text-[11px] text-slate-400">
                      Tu respuesta:{" "}
                      <strong className="text-slate-200">{userAns || "Sin responder"}</strong>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
};
