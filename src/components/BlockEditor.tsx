import React, { useState, useRef } from "react";
import katex from "katex";
import {
  ContentBlock,
  QuestionModality,
  QuestionType,
  VideoFeedbackMode,
} from "../types/quiz";
import { resolveBlockImageSrc } from "../services/blockRenderer";
import { processAndSaveImage } from "../utils/clipboardImage";
import { MathBuilderModal } from "./MathBuilderModal";
import { RichTextBlockEditor } from "./RichTextBlockEditor";
import { formatSeconds, parseTimeInput } from "./VideoEmbedList";
import {
  Type,
  Sigma,
  Image as ImageIcon,
  Table as TableIcon,
  Video,
  ChevronUp,
  ChevronDown,
  Trash2,
  Sparkles,
  Plus,
  Pause,
  Clock,
  CheckCircle2,
  Circle,
} from "lucide-react";

interface BlockEditorProps {
  blocks: ContentBlock[];
  onChange: (nextBlocks: ContentBlock[]) => void;
  modality: QuestionModality;
  questionType: QuestionType;
  onNotice?: (msg: string) => void;
}

export const BlockEditor: React.FC<BlockEditorProps> = ({
  blocks,
  onChange,
  modality,
  questionType,
  onNotice,
}) => {
  const [mathEditState, setMathEditState] = useState<{
    blockId?: string;
    inlineTextBlockId?: string;
    replaceSpan?: HTMLElement;
    initialLatex: string;
  } | null>(null);

  const [showVideoInput, setShowVideoInput] = useState(false);
  const [videoUrlInput, setVideoUrlInput] = useState("");
  const [videoCaptionInput, setVideoCaptionInput] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const inlineMathInserters = useRef<
    Record<string, (latex: string, replaceSpan?: HTMLElement) => void>
  >({});

  const updateBlock = (id: string, updater: (b: ContentBlock) => ContentBlock) => {
    onChange(blocks.map((b) => (b.id === id ? updater(b) : b)));
  };

  const removeBlock = (id: string) => {
    onChange(blocks.filter((b) => b.id !== id));
  };

  const moveBlock = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= blocks.length) return;
    const copy = [...blocks];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    onChange(copy);
  };

  const addTextBlock = () => {
    onChange([
      ...blocks,
      { id: `blk-t-${Date.now()}`, type: "text", text: "" },
    ]);
  };

  const addTableBlock = () => {
    onChange([
      ...blocks,
      {
        id: `blk-tbl-${Date.now()}`,
        type: "table",
        hasHeader: true,
        rows: [
          [{ text: "Columna 1" }, { text: "Columna 2" }, { text: "Columna 3" }],
          [{ text: "Dato 1" }, { text: "" }, { text: "", isBlank: true }],
          [{ text: "Dato 2" }, { text: "" }, { text: "" }],
        ],
      },
    ]);
  };

  const handleImageFile = async (file: File) => {
    const { path } = await processAndSaveImage(file, undefined, 50);
    if (path) {
      onChange([
        ...blocks,
        {
          id: `blk-img-${Date.now()}`,
          type: "image",
          src: path,
          widthPercent: 50,
        },
      ]);
      onNotice?.(`Imagen "${file.name}" añadida como bloque visual.`);
    }
  };

  const handleAddVideoBlock = () => {
    if (!videoUrlInput.trim()) return;
    onChange([
      ...blocks,
      {
        id: `blk-vid-${Date.now()}`,
        type: "video",
        video: {
          id: `vid-${Date.now()}`,
          url: videoUrlInput.trim(),
          caption: videoCaptionInput.trim() || undefined,
          playbackScope: "full",
          feedbackMode: "at_end",
          cuePoints: [],
        },
      },
    ]);
    setVideoUrlInput("");
    setVideoCaptionInput("");
    setShowVideoInput(false);
  };

  return (
    <div className="space-y-3">
      {/* Lista de Bloques Visuales */}
      {blocks.length === 0 ? (
        <div className="p-6 rounded-xl border border-dashed border-slate-700 text-center text-xs text-slate-400">
          Usa los botones de abajo para añadir texto, fórmulas, imágenes o tablas a tu pregunta.
        </div>
      ) : (
        blocks.map((block, index) => (
          <div
            key={block.id}
            className="rounded-xl border border-slate-700 bg-slate-900/70 overflow-hidden"
          >
            {/* Barra superior del bloque */}
            <div className="px-3 py-1.5 bg-slate-950/60 border-b border-slate-800 flex items-center justify-between text-[11px]">
              <span className="font-bold text-slate-300 flex items-center gap-1.5">
                {block.type === "text" && <><Type className="w-3.5 h-3.5 text-sky-400" /> Texto</>}
                {block.type === "math" && <><Sigma className="w-3.5 h-3.5 text-sky-400" /> Ecuación / Fórmula</>}
                {block.type === "image" && <><ImageIcon className="w-3.5 h-3.5 text-emerald-400" /> Imagen</>}
                {block.type === "table" && <><TableIcon className="w-3.5 h-3.5 text-amber-400" /> Tabla</>}
                {block.type === "video" && <><Video className="w-3.5 h-3.5 text-indigo-400" /> Video Interactivo</>}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => moveBlock(index, -1)}
                  className="p-1 text-slate-400 hover:text-white disabled:opacity-30"
                  title="Subir bloque"
                >
                  <ChevronUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={index === blocks.length - 1}
                  onClick={() => moveBlock(index, 1)}
                  className="p-1 text-slate-400 hover:text-white disabled:opacity-30"
                  title="Bajar bloque"
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => removeBlock(block.id)}
                  className="p-1 text-slate-400 hover:text-rose-400"
                  title="Eliminar bloque"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Contenido editable según el tipo de bloque */}
            <div className="p-3">
              {/* 1. BLOQUE DE TEXTO VISUAL (Sin código LaTeX visible) */}
              {block.type === "text" && (
                <RichTextBlockEditor
                  blockId={block.id}
                  value={block.text}
                  onChange={(nextText) =>
                    updateBlock(block.id, (b) =>
                      b.type === "text" ? { ...b, text: nextText } : b
                    )
                  }
                  showBlankButton={questionType === "fill_blanks"}
                  registerInsertFn={(fn) => {
                    inlineMathInserters.current[block.id] = fn;
                  }}
                  onOpenInlineMath={(initialLatex, replaceSpan) =>
                    setMathEditState({
                      inlineTextBlockId: block.id,
                      initialLatex,
                      replaceSpan,
                    })
                  }
                  onPasteImage={async (file) => {
                    const { path } = await processAndSaveImage(file, undefined, 50);
                    if (path) {
                      const idx = blocks.findIndex((b) => b.id === block.id);
                      const newImg: ContentBlock = {
                        id: `blk-img-${Date.now()}`,
                        type: "image",
                        src: path,
                        widthPercent: 50,
                      };
                      const next = [...blocks];
                      next.splice(idx + 1, 0, newImg);
                      onChange(next);
                      onNotice?.("Imagen pegada del portapapeles como bloque visual.");
                    }
                  }}
                />
              )}

              {/* 2. BLOQUE DE ECUACIÓN / FÓRMULA */}
              {block.type === "math" && (() => {
                let html = block.latex;
                try {
                  html = katex.renderToString(block.latex || "\\square", {
                    displayMode: true,
                    throwOnError: false,
                  });
                } catch {}
                return (
                  <button
                    type="button"
                    onClick={() =>
                      setMathEditState({ blockId: block.id, initialLatex: block.latex })
                    }
                    className="w-full p-3 rounded-lg bg-slate-950/60 border border-slate-750 hover:border-sky-500/60 flex items-center justify-between gap-3 transition-colors"
                  >
                    <div
                      className="flex-1 text-slate-100 overflow-x-auto"
                      dangerouslySetInnerHTML={{ __html: html }}
                    />
                    <span className="text-[11px] font-semibold text-sky-400 shrink-0">
                      Clic para editar
                    </span>
                  </button>
                );
              })()}

              {/* 3. BLOQUE DE IMAGEN */}
              {block.type === "image" && (
                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <div className="w-24 h-24 rounded-lg bg-slate-950 border border-slate-700 shrink-0 flex items-center justify-center overflow-hidden">
                    <img
                      src={resolveBlockImageSrc(block.src)}
                      alt={block.caption || "Imagen"}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="flex-1 w-full space-y-2 text-xs">
                    <input
                      type="text"
                      value={block.caption || ""}
                      onChange={(e) =>
                        updateBlock(block.id, (b) =>
                          b.type === "image" ? { ...b, caption: e.target.value } : b
                        )
                      }
                      placeholder="Pie de figura o título (opcional)"
                      className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950/60 border border-slate-700 text-slate-100 text-xs"
                    />
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] text-slate-400">Tamaño:</span>
                      {[25, 50, 75, 100].map((pct) => (
                        <button
                          key={pct}
                          type="button"
                          onClick={() =>
                            updateBlock(block.id, (b) =>
                              b.type === "image" ? { ...b, widthPercent: pct } : b
                            )
                          }
                          className={`text-[10px] px-2 py-0.5 rounded font-semibold ${
                            block.widthPercent === pct
                              ? "bg-sky-600 text-white"
                              : "bg-slate-800 text-slate-400 hover:text-slate-200"
                          }`}
                        >
                          {pct}%
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* 4. BLOQUE DE TABLA VISUAL DIRECTA */}
              {block.type === "table" && (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="text-slate-400">
                      Haz clic en cualquier celda para escribir o pulsa ✨ para convertirla en hueco:
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateBlock(block.id, (b) => {
                            if (b.type !== "table") return b;
                            const cols = b.rows[0]?.length || 3;
                            return {
                              ...b,
                              rows: [...b.rows, Array.from({ length: cols }, () => ({ text: "" }))],
                            };
                          })
                        }
                        className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-750 border border-slate-700 text-sky-400 font-semibold"
                      >
                        + Fila
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateBlock(block.id, (b) => {
                            if (b.type !== "table") return b;
                            return {
                              ...b,
                              rows: b.rows.map((r, ri) => [
                                ...r,
                                { text: ri === 0 ? `Col ${r.length + 1}` : "" },
                              ]),
                            };
                          })
                        }
                        className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-750 border border-slate-700 text-sky-400 font-semibold"
                      >
                        + Columna
                      </button>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <tbody>
                        {block.rows.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => (
                              <td key={cIdx} className="p-0.5">
                                <div className="relative flex items-center">
                                  <input
                                    type="text"
                                    value={cell.text}
                                    onChange={(e) =>
                                      updateBlock(block.id, (b) => {
                                        if (b.type !== "table") return b;
                                        return {
                                          ...b,
                                          rows: b.rows.map((rw, ri) =>
                                            ri === rIdx
                                              ? rw.map((cl, ci) =>
                                                  ci === cIdx ? { ...cl, text: e.target.value } : cl
                                                )
                                              : rw
                                          ),
                                        };
                                      })
                                    }
                                    placeholder={rIdx === 0 ? `Col ${cIdx + 1}` : "..."}
                                    className={`w-full px-2 py-1 pr-6 rounded text-xs border ${
                                      rIdx === 0
                                        ? "bg-sky-500/10 border-sky-500/30 font-bold text-sky-300"
                                        : cell.isBlank
                                        ? "bg-amber-500/10 border-amber-500/50 text-amber-200"
                                        : "bg-slate-950/60 border-slate-700 text-slate-200"
                                    }`}
                                  />
                                  {rIdx > 0 && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateBlock(block.id, (b) => {
                                          if (b.type !== "table") return b;
                                          return {
                                            ...b,
                                            rows: b.rows.map((rw, ri) =>
                                              ri === rIdx
                                                ? rw.map((cl, ci) =>
                                                    ci === cIdx ? { ...cl, isBlank: !cl.isBlank } : cl
                                                  )
                                                : rw
                                            ),
                                          };
                                        })
                                      }
                                      title="Alternar como espacio para completar"
                                      className={`absolute right-1 p-0.5 ${
                                        cell.isBlank ? "text-amber-400" : "text-slate-500 hover:text-amber-300"
                                      }`}
                                    >
                                      <Sparkles className="w-3 h-3" />
                                    </button>
                                  )}
                                </div>
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* 5. BLOQUE DE VIDEO INTERACTIVO */}
              {block.type === "video" && (() => {
                const v = block.video;
                const updateVideo = (patch: Partial<typeof v>) => {
                  updateBlock(block.id, (b) =>
                    b.type === "video" ? { ...b, video: { ...b.video, ...patch } } : b
                  );
                };

                return (
                  <div className="space-y-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-slate-100 truncate">
                        {v.caption || v.url}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const nextTime = ((v.cuePoints?.length || 0) + 1) * 30;
                          updateVideo({
                            cuePoints: [
                              ...(v.cuePoints || []),
                              {
                                id: `cp-${Date.now()}`,
                                timeSeconds: nextTime,
                                prompt: "",
                                options: [
                                  { id: "a", text: "", isCorrect: true },
                                  { id: "b", text: "", isCorrect: false },
                                  { id: "c", text: "", isCorrect: false },
                                  { id: "d", text: "", isCorrect: false },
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

                    {/* Fragmento & Retroalimentación */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-2.5 rounded-lg bg-slate-950/60 border border-slate-750 text-[11px]">
                      <div className="space-y-1.5">
                        <span className="font-semibold text-slate-300 block">Reproducción:</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => updateVideo({ playbackScope: "full" })}
                            className={`px-2.5 py-1 rounded border font-medium ${
                              (v.playbackScope || "full") === "full"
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
                                playbackScope: "clip",
                                startSeconds: v.startSeconds ?? 0,
                                endSeconds: v.endSeconds ?? 60,
                              })
                            }
                            className={`px-2.5 py-1 rounded border font-medium ${
                              v.playbackScope === "clip"
                                ? "bg-sky-600 border-sky-500 text-white"
                                : "bg-slate-800 border-slate-700 text-slate-300"
                            }`}
                          >
                            Solo una parte
                          </button>
                        </div>
                        {v.playbackScope === "clip" && (
                          <div className="flex items-center gap-2 pt-1">
                            <span className="text-slate-400">Desde:</span>
                            <input
                              type="text"
                              defaultValue={formatSeconds(v.startSeconds || 0)}
                              onBlur={(e) => updateVideo({ startSeconds: parseTimeInput(e.target.value) })}
                              className="w-16 px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-100 font-mono text-center"
                            />
                            <span className="text-slate-400">Hasta:</span>
                            <input
                              type="text"
                              defaultValue={formatSeconds(v.endSeconds || 60)}
                              onBlur={(e) => updateVideo({ endSeconds: parseTimeInput(e.target.value) })}
                              className="w-16 px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-100 font-mono text-center"
                            />
                          </div>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <span className="font-semibold text-slate-300 block">Mostrar respuestas:</span>
                        <select
                          value={v.feedbackMode || "at_end"}
                          onChange={(e) =>
                            updateVideo({
                              feedbackMode: e.target.value as VideoFeedbackMode,
                              feedbackAtSeconds:
                                e.target.value === "at_timestamp" ? v.feedbackAtSeconds ?? 60 : v.feedbackAtSeconds,
                            })
                          }
                          className="w-full rounded-lg px-2 py-1 bg-slate-900 border border-slate-700 text-slate-100 text-[11px]"
                        >
                          <option value="at_end">Al finalizar el video / fragmento</option>
                          <option value="at_timestamp">En un punto específico</option>
                          <option value="immediate">Al instante</option>
                        </select>
                        {v.feedbackMode === "at_timestamp" && (
                          <div className="flex items-center gap-2 pt-1">
                            <span className="text-slate-400">Minuto:</span>
                            <input
                              type="text"
                              defaultValue={formatSeconds(v.feedbackAtSeconds || 60)}
                              onBlur={(e) => updateVideo({ feedbackAtSeconds: parseTimeInput(e.target.value) })}
                              className="w-16 px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-100 font-mono text-center"
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Cue points */}
                    {v.cuePoints && v.cuePoints.length > 0 && (
                      <div className="space-y-2">
                        {v.cuePoints.map((cp, cpIdx) => (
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
                                defaultValue={formatSeconds(cp.timeSeconds)}
                                onBlur={(e) =>
                                  updateVideo({
                                    cuePoints: v.cuePoints?.map((c) =>
                                      c.id === cp.id ? { ...c, timeSeconds: parseTimeInput(e.target.value) } : c
                                    ),
                                  })
                                }
                                className="w-16 px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-100 font-mono text-[11px] text-center"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  updateVideo({
                                    cuePoints: v.cuePoints?.filter((c) => c.id !== cp.id),
                                  })
                                }
                                className="ml-auto text-slate-500 hover:text-rose-400 p-0.5"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <input
                              type="text"
                              value={cp.prompt}
                              onChange={(e) =>
                                updateVideo({
                                  cuePoints: v.cuePoints?.map((c) =>
                                    c.id === cp.id ? { ...c, prompt: e.target.value } : c
                                  ),
                                })
                              }
                              placeholder="Pregunta en esta pausa..."
                              className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 text-xs"
                            />
                            {cp.options && cp.options.length > 0 && (
                              <div className="space-y-1.5">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                                  {cp.options.map((opt, optI) => (
                                    <div key={opt.id || optI} className="flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          updateVideo({
                                            cuePoints: v.cuePoints?.map((c) =>
                                              c.id === cp.id
                                                ? {
                                                    ...c,
                                                    options: c.options?.map((o, oi) => ({
                                                      ...o,
                                                      isCorrect: oi === optI,
                                                    })),
                                                  }
                                                : c
                                            ),
                                          })
                                        }
                                        className={opt.isCorrect ? "text-emerald-400" : "text-slate-500"}
                                      >
                                        {opt.isCorrect ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
                                      </button>
                                      <input
                                        type="text"
                                        value={opt.text}
                                        onChange={(e) =>
                                          updateVideo({
                                            cuePoints: v.cuePoints?.map((c) =>
                                              c.id === cp.id
                                                ? {
                                                    ...c,
                                                    options: c.options?.map((o, oi) =>
                                                      oi === optI ? { ...o, text: e.target.value } : o
                                                    ),
                                                  }
                                                : c
                                            ),
                                          })
                                        }
                                        placeholder={`Opción ${String.fromCharCode(65 + optI)}`}
                                        className="flex-1 px-2 py-1 rounded bg-slate-900 border border-slate-700 text-[11px] text-slate-200"
                                      />
                                      {cp.options!.length > 2 && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            updateVideo({
                                              cuePoints: v.cuePoints?.map((c) =>
                                                c.id === cp.id
                                                  ? { ...c, options: c.options?.filter((_, oi) => oi !== optI) }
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
                                {cp.options.length < 6 && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateVideo({
                                        cuePoints: v.cuePoints?.map((c) =>
                                          c.id === cp.id
                                            ? {
                                                ...c,
                                                options: [
                                                  ...(c.options || []),
                                                  {
                                                    id: String.fromCharCode(97 + (c.options?.length || 0)),
                                                    text: "",
                                                    isCorrect: false,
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
              })()}
            </div>
          </div>
        ))
      )}

      {/* Formulario rápido de Video */}
      {showVideoInput && (
        <div className="p-3 rounded-xl bg-slate-900 border border-indigo-500/40 space-y-2 text-xs">
          <div className="font-semibold text-indigo-300">Añadir Video (YouTube, Vimeo o MP4)</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={videoUrlInput}
              onChange={(e) => setVideoUrlInput(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="rounded-lg px-2.5 py-1.5 bg-slate-850 border border-slate-700 text-slate-100"
            />
            <input
              type="text"
              value={videoCaptionInput}
              onChange={(e) => setVideoCaptionInput(e.target.value)}
              placeholder="Título o descripción (opcional)"
              className="rounded-lg px-2.5 py-1.5 bg-slate-850 border border-slate-700 text-slate-100"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowVideoInput(false)}
              className="px-3 py-1 rounded-lg bg-slate-800 text-slate-300 border border-slate-700"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleAddVideoBlock}
              className="px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold"
            >
              Añadir Bloque de Video
            </button>
          </div>
        </div>
      )}

      {/* Barra para añadir nuevos bloques visuales */}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <span className="text-[11px] font-semibold text-slate-400">Añadir bloque:</span>
        <button
          type="button"
          onClick={addTextBlock}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-200 text-xs font-medium"
        >
          <Type className="w-3.5 h-3.5 text-sky-400" />
          <span>+ Texto</span>
        </button>

        <button
          type="button"
          onClick={() => setMathEditState({ initialLatex: "" })}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/40 text-sky-300 text-xs font-semibold"
        >
          <Sigma className="w-3.5 h-3.5" />
          <span>+ Ecuación</span>
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleImageFile(f);
            e.target.value = "";
          }}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-xs font-medium"
        >
          <ImageIcon className="w-3.5 h-3.5" />
          <span>+ Imagen</span>
        </button>

        <button
          type="button"
          onClick={addTableBlock}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-medium"
        >
          <TableIcon className="w-3.5 h-3.5" />
          <span>+ Tabla</span>
        </button>

        {modality === "digital" && (
          <button
            type="button"
            onClick={() => setShowVideoInput(!showVideoInput)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/40 text-indigo-300 text-xs font-medium"
          >
            <Video className="w-3.5 h-3.5" />
            <span>+ Video</span>
          </button>
        )}
      </div>

      {/* Modal de Fórmulas estilo Symbolab */}
      <MathBuilderModal
        isOpen={mathEditState !== null}
        onClose={() => setMathEditState(null)}
        initialLatex={mathEditState?.initialLatex || ""}
        initialBlockMode={!!mathEditState?.blockId}
        onInsert={(wrapped) => {
          if (!mathEditState) return;
          const rawLatex = wrapped.replace(/^\$\$|\$\$$/g, "").replace(/^\$|\$$/g, "").trim();

          if (mathEditState.blockId) {
            updateBlock(mathEditState.blockId, (b) =>
              b.type === "math" ? { ...b, latex: rawLatex } : b
            );
          } else if (mathEditState.inlineTextBlockId) {
            const inserter = inlineMathInserters.current[mathEditState.inlineTextBlockId];
            if (inserter) {
              inserter(rawLatex, mathEditState.replaceSpan);
            }
          } else {
            onChange([
              ...blocks,
              { id: `blk-m-${Date.now()}`, type: "math", latex: rawLatex },
            ]);
          }
        }}
      />
    </div>
  );
};
