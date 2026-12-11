import React, { useState, useRef } from "react";
import katex from "katex";
import { BloqueContenido, ModalidadPregunta, TipoPregunta } from "../types/quiz";
import { processAndSaveImage } from "../utils/clipboardImage";
import { MathBuilderModal } from "./MathBuilderModal";
import { RichTextBlockEditor } from "./RichTextBlockEditor";
import { BloqueImagen, BloqueTabla } from "./blocks/BloqueImagenTabla";
import { BloqueVideo } from "./blocks/BloqueVideo";
import { BarraAgregarBloques } from "./blocks/BarraAgregarBloques";
import {
  Type,
  Sigma,
  Image as ImageIcon,
  Table as TableIcon,
  Video,
  ChevronUp,
  ChevronDown,
  Trash2,
} from "lucide-react";

interface BlockEditorProps {
  blocks: BloqueContenido[];
  onChange: (nextBlocks: BloqueContenido[]) => void;
  modality: ModalidadPregunta;
  questionType: TipoPregunta;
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

  const inlineMathInserters = useRef<
    Record<string, (latex: string, replaceSpan?: HTMLElement) => void>
  >({});

  const updateBlock = (id: string, updater: (b: BloqueContenido) => BloqueContenido) => {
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

  const handleImageFile = async (file: File) => {
    const { path } = await processAndSaveImage(file, undefined, 50);
    if (path) {
      onChange([
        ...blocks,
        { id: `blk-img-${Date.now()}`, tipo: "image", src: path, anchoPorcentaje: 50 },
      ]);
      onNotice?.(`Imagen "${file.name}" añadida como bloque visual.`);
    }
  };

  return (
    <div className="space-y-3">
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
            <div className="px-3 py-1.5 bg-slate-950/60 border-b border-slate-800 flex items-center justify-between text-[11px]">
              <span className="font-bold text-slate-300 flex items-center gap-1.5">
                {block.tipo === "text" && <><Type className="w-3.5 h-3.5 text-sky-400" /> Texto</>}
                {block.tipo === "math" && <><Sigma className="w-3.5 h-3.5 text-sky-400" /> Ecuación / Fórmula</>}
                {block.tipo === "image" && <><ImageIcon className="w-3.5 h-3.5 text-emerald-400" /> Imagen</>}
                {block.tipo === "table" && <><TableIcon className="w-3.5 h-3.5 text-amber-400" /> Tabla</>}
                {block.tipo === "video" && <><Video className="w-3.5 h-3.5 text-indigo-400" /> Video Interactivo</>}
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

            <div className="p-3">
              {block.tipo === "text" && (
                <RichTextBlockEditor
                  blockId={block.id}
                  value={block.texto}
                  onChange={(nextText) =>
                    updateBlock(block.id, (b) =>
                      b.tipo === "text" ? { ...b, texto: nextText } : b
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
                      const newImg: BloqueContenido = {
                        id: `blk-img-${Date.now()}`,
                        tipo: "image",
                        src: path,
                        anchoPorcentaje: 50,
                      };
                      const next = [...blocks];
                      next.splice(idx + 1, 0, newImg);
                      onChange(next);
                      onNotice?.("Imagen pegada del portapapeles como bloque visual.");
                    }
                  }}
                />
              )}

              {block.tipo === "math" && (() => {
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

              {block.tipo === "image" && (
                <BloqueImagen
                  block={block}
                  onUpdate={(updater) => updateBlock(block.id, updater)}
                />
              )}

              {block.tipo === "table" && (
                <BloqueTabla
                  block={block}
                  onUpdate={(updater) => updateBlock(block.id, updater)}
                />
              )}

              {block.tipo === "video" && (
                <BloqueVideo
                  block={block}
                  onUpdate={(updater) => updateBlock(block.id, updater)}
                />
              )}
            </div>
          </div>
        ))
      )}

      <BarraAgregarBloques
        modality={modality}
        onAddText={() =>
          onChange([...blocks, { id: `blk-t-${Date.now()}`, tipo: "text", texto: "" }])
        }
        onAddMath={() => setMathEditState({ initialLatex: "" })}
        onSelectImageFile={handleImageFile}
        onAddTable={() =>
          onChange([
            ...blocks,
            {
              id: `blk-tbl-${Date.now()}`,
              tipo: "table",
              tieneEncabezado: true,
              filas: [
                [{ texto: "Columna 1" }, { texto: "Columna 2" }, { texto: "Columna 3" }],
                [{ texto: "Dato 1" }, { texto: "" }, { texto: "", esHueco: true }],
                [{ texto: "Dato 2" }, { texto: "" }, { texto: "" }],
              ],
            },
          ])
        }
        onAddVideo={(url, caption) =>
          onChange([
            ...blocks,
            {
              id: `blk-vid-${Date.now()}`,
              tipo: "video",
              video: {
                id: `vid-${Date.now()}`,
                url,
                leyenda: caption,
                alcanceReproduccion: "full",
                modoRetroalimentacion: "at_end",
                puntosControl: [],
              },
            },
          ])
        }
      />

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
              b.tipo === "math" ? { ...b, latex: rawLatex } : b
            );
          } else if (mathEditState.inlineTextBlockId) {
            const inserter = inlineMathInserters.current[mathEditState.inlineTextBlockId];
            if (inserter) {
              inserter(rawLatex, mathEditState.replaceSpan);
            }
          } else {
            onChange([
              ...blocks,
              { id: `blk-m-${Date.now()}`, tipo: "math", latex: rawLatex },
            ]);
          }
        }}
      />
    </div>
  );
};
