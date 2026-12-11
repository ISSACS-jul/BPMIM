import React from "react";
import { BloqueContenido, ModoRetroalimentacionVideo } from "../../types/quiz";
import { formatSeconds, parseTimeInput } from "../VideoEmbedList";
import { Trash2, Plus, Pause, Clock, CheckCircle2, Circle } from "lucide-react";

interface BloqueVideoProps {
  block: Extract<BloqueContenido, { tipo: "video" }>;
  onUpdate: (updater: (b: BloqueContenido) => BloqueContenido) => void;
}

export const BloqueVideo: React.FC<BloqueVideoProps> = ({ block, onUpdate }) => {
  const v = block.video;
  const updateVideo = (patch: Partial<typeof v>) => {
    onUpdate((b) => (b.tipo === "video" ? { ...b, video: { ...b.video, ...patch } } : b));
  };

  return (
    <div className="space-y-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-semibold text-slate-100 truncate">{v.leyenda || v.url}</span>
        <button
          type="button"
          onClick={() => {
            const nextTime = ((v.puntosControl?.length || 0) + 1) * 30;
            updateVideo({
              puntosControl: [
                ...(v.puntosControl || []),
                {
                  id: `cp-${Date.now()}`,
                  segundos: nextTime,
                  enunciado: "",
                  opciones: [
                    { id: "a", texto: "", esCorrecta: true },
                    { id: "b", texto: "", esCorrecta: false },
                    { id: "c", texto: "", esCorrecta: false },
                    { id: "d", texto: "", esCorrecta: false },
                  ],
                },
              ],
            });
          }}
          className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-[11px] font-semibold"
        >
          <Pause className="w-3 h-3" />
          <span>+ Pausa con Pregunta</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-2.5 rounded-lg bg-slate-950/60 border border-slate-750 text-[11px]">
        <div className="space-y-1.5">
          <span className="font-semibold text-slate-300 block">Reproducción:</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => updateVideo({ alcanceReproduccion: "full" })}
              className={`px-2.5 py-1 rounded border font-medium ${
                (v.alcanceReproduccion || "full") === "full"
                  ? "bg-sky-600 border-sky-500 text-white"
                  : "bg-slate-800 border-slate-700 text-slate-300"
              }`}
            >
              Completo
            </button>
            <button
              type="button"
              onClick={() =>
                updateVideo({
                  alcanceReproduccion: "clip",
                  segundoInicio: v.segundoInicio ?? 0,
                  segundoFin: v.segundoFin ?? 60,
                })
              }
              className={`px-2.5 py-1 rounded border font-medium ${
                v.alcanceReproduccion === "clip"
                  ? "bg-sky-600 border-sky-500 text-white"
                  : "bg-slate-800 border-slate-700 text-slate-300"
              }`}
            >
              Solo una parte
            </button>
          </div>
          {v.alcanceReproduccion === "clip" && (
            <div className="flex items-center gap-2 pt-1">
              <span className="text-slate-400">Desde:</span>
              <input
                type="text"
                defaultValue={formatSeconds(v.segundoInicio || 0)}
                onBlur={(e) => updateVideo({ segundoInicio: parseTimeInput(e.target.value) })}
                className="w-16 px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-100 font-mono text-center"
              />
              <span className="text-slate-400">Hasta:</span>
              <input
                type="text"
                defaultValue={formatSeconds(v.segundoFin || 60)}
                onBlur={(e) => updateVideo({ segundoFin: parseTimeInput(e.target.value) })}
                className="w-16 px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-100 font-mono text-center"
              />
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <span className="font-semibold text-slate-300 block">Mostrar respuestas:</span>
          <select
            value={v.modoRetroalimentacion || "at_end"}
            onChange={(e) =>
              updateVideo({
                modoRetroalimentacion: e.target.value as ModoRetroalimentacionVideo,
                retroalimentacionEnSegundos:
                  e.target.value === "at_timestamp"
                    ? v.retroalimentacionEnSegundos ?? 60
                    : v.retroalimentacionEnSegundos,
              })
            }
            className="w-full rounded-lg px-2 py-1 bg-slate-900 border border-slate-700 text-slate-100 text-[11px]"
          >
            <option value="at_end">Al finalizar el video / fragmento</option>
            <option value="at_timestamp">En un punto específico</option>
            <option value="immediate">Al instante</option>
          </select>
          {v.modoRetroalimentacion === "at_timestamp" && (
            <div className="flex items-center gap-2 pt-1">
              <span className="text-slate-400">Minuto:</span>
              <input
                type="text"
                defaultValue={formatSeconds(v.retroalimentacionEnSegundos || 60)}
                onBlur={(e) =>
                  updateVideo({ retroalimentacionEnSegundos: parseTimeInput(e.target.value) })
                }
                className="w-16 px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-100 font-mono text-center"
              />
            </div>
          )}
        </div>
      </div>

      {v.puntosControl && v.puntosControl.length > 0 && (
        <div className="space-y-2">
          {v.puntosControl.map((cp, cpIdx) => (
            <div
              key={cp.id}
              className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-750 space-y-2"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-400 bg-amber-500/15 px-2 py-0.5 rounded border border-amber-500/30">
                  <Clock className="w-3 h-3" /> Pausa #{cpIdx + 1}
                </span>
                <input
                  type="text"
                  defaultValue={formatSeconds(cp.segundos)}
                  onBlur={(e) =>
                    updateVideo({
                      puntosControl: v.puntosControl?.map((c) =>
                        c.id === cp.id ? { ...c, segundos: parseTimeInput(e.target.value) } : c
                      ),
                    })
                  }
                  className="w-16 px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-100 font-mono text-[11px] text-center"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateVideo({
                      puntosControl: v.puntosControl?.filter((c) => c.id !== cp.id),
                    })
                  }
                  className="ml-auto text-slate-500 hover:text-rose-400 p-0.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <input
                type="text"
                value={cp.enunciado}
                onChange={(e) =>
                  updateVideo({
                    puntosControl: v.puntosControl?.map((c) =>
                      c.id === cp.id ? { ...c, enunciado: e.target.value } : c
                    ),
                  })
                }
                placeholder="Pregunta en esta pausa..."
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 text-xs"
              />
              {cp.opciones && cp.opciones.length > 0 && (
                <div className="space-y-1.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {cp.opciones.map((opt, optI) => (
                      <div key={opt.id || optI} className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            updateVideo({
                              puntosControl: v.puntosControl?.map((c) =>
                                c.id === cp.id
                                  ? {
                                      ...c,
                                      opciones: c.opciones?.map((o, oi) => ({
                                        ...o,
                                        esCorrecta: oi === optI,
                                      })),
                                    }
                                  : c
                              ),
                            })
                          }
                          className={opt.esCorrecta ? "text-emerald-400" : "text-slate-500"}
                        >
                          {opt.esCorrecta ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : (
                            <Circle className="w-4 h-4" />
                          )}
                        </button>
                        <input
                          type="text"
                          value={opt.texto}
                          onChange={(e) =>
                            updateVideo({
                              puntosControl: v.puntosControl?.map((c) =>
                                c.id === cp.id
                                  ? {
                                      ...c,
                                      opciones: c.opciones?.map((o, oi) =>
                                        oi === optI ? { ...o, texto: e.target.value } : o
                                      ),
                                    }
                                  : c
                              ),
                            })
                          }
                          placeholder={`Opción ${String.fromCharCode(65 + optI)}`}
                          className="flex-1 px-2 py-1 rounded bg-slate-900 border border-slate-700 text-[11px] text-slate-200"
                        />
                        {cp.opciones!.length > 2 && (
                          <button
                            type="button"
                            onClick={() =>
                              updateVideo({
                                puntosControl: v.puntosControl?.map((c) =>
                                  c.id === cp.id
                                    ? { ...c, opciones: c.opciones?.filter((_, oi) => oi !== optI) }
                                    : c
                                ),
                              })
                            }
                            className="text-slate-500 hover:text-rose-400"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                  {cp.opciones.length < 6 && (
                    <button
                      type="button"
                      onClick={() =>
                        updateVideo({
                          puntosControl: v.puntosControl?.map((c) =>
                            c.id === cp.id
                              ? {
                                  ...c,
                                  opciones: [
                                    ...(c.opciones || []),
                                    {
                                      id: String.fromCharCode(97 + (c.opciones?.length || 0)),
                                      texto: "",
                                      esCorrecta: false,
                                    },
                                  ],
                                }
                              : c
                          ),
                        })
                      }
                      className="text-[11px] text-sky-400 hover:text-sky-300 font-semibold flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" /> Añadir opción
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
