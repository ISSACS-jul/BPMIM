import React, { useRef } from "react";
import { Opcion, DisposicionOpciones, TipoPregunta } from "../../types/quiz";
import { processAndSaveImage } from "../../utils/clipboardImage";
import { getImageSync } from "../../utils/imageStore";
import {
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  Image as ImageIcon,
  Sigma,
  Columns,
  Rows,
  LayoutGrid,
} from "lucide-react";

interface StudioEditorOpcionesProps {
  type: TipoPregunta;
  options: Opcion[];
  onOptionsChange: React.Dispatch<React.SetStateAction<Opcion[]>>;
  optionLayout: DisposicionOpciones;
  onOptionLayoutChange: (layout: DisposicionOpciones) => void;
  requireJustification: boolean;
  onRequireJustificationChange: (val: boolean) => void;
  onOpenMathForOption: (optIndex: number) => void;
  onNotice: (msg: string) => void;
}

const OPTION_LABELS = ["A", "B", "C", "D", "E", "F"];

export const StudioEditorOpciones: React.FC<StudioEditorOpcionesProps> = ({
  type,
  options,
  onOptionsChange,
  optionLayout,
  onOptionLayoutChange,
  requireJustification,
  onRequireJustificationChange,
  onOpenMathForOption,
  onNotice,
}) => {
  const optionFileRefs = useRef<Record<number, HTMLInputElement | null>>({});

  const handleOptionChange = (index: number, text: string) => {
    onOptionsChange((prev) => prev.map((o, i) => (i === index ? { ...o, texto: text } : o)));
  };

  const handleToggleOptionCorrect = (index: number) => {
    if (type === "multiple_response") {
      onOptionsChange((prev) =>
        prev.map((o, i) => (i === index ? { ...o, esCorrecta: !o.esCorrecta } : o))
      );
    } else {
      onOptionsChange((prev) => prev.map((o, i) => ({ ...o, esCorrecta: i === index })));
    }
  };

  const handleOptionImageUpload = async (index: number, file: File) => {
    const { path } = await processAndSaveImage(file, undefined, 100);
    if (path) {
      onOptionsChange((prev) =>
        prev.map((o, i) => (i === index ? { ...o, imagen: path, anchoImagen: 80 } : o))
      );
      onNotice(`Imagen añadida a la opción ${String.fromCharCode(65 + index)}.`);
    }
  };

  const handleOptionPaste = async (index: number, e: React.ClipboardEvent<HTMLInputElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.startsWith("image/")) {
        e.preventDefault();
        const file = items[i].getAsFile();
        if (file) await handleOptionImageUpload(index, file);
        return;
      }
    }
  };

  return (
    <section className="bg-slate-850 border border-slate-750 rounded-2xl p-4 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
          4. Opciones de Respuesta & Distribución
        </label>

        <div className="flex items-center gap-1 bg-slate-900 border border-slate-750 rounded-lg p-1 text-[11px]">
          <button
            type="button"
            onClick={() => onOptionLayoutChange("grid-2")}
            className={`flex items-center gap-1 px-2 py-1 rounded-md font-medium ${
              optionLayout === "grid-2" ? "bg-sky-600 text-white" : "text-slate-400"
            }`}
          >
            <LayoutGrid className="w-3 h-3" /> 2 Cols
          </button>
          <button
            type="button"
            onClick={() => onOptionLayoutChange("vertical")}
            className={`flex items-center gap-1 px-2 py-1 rounded-md font-medium ${
              optionLayout === "vertical" ? "bg-sky-600 text-white" : "text-slate-400"
            }`}
          >
            <Rows className="w-3 h-3" /> Vertical
          </button>
          <button
            type="button"
            onClick={() => onOptionLayoutChange("horizontal")}
            className={`flex items-center gap-1 px-2 py-1 rounded-md font-medium ${
              optionLayout === "horizontal" ? "bg-sky-600 text-white" : "text-slate-400"
            }`}
          >
            <Columns className="w-3 h-3" /> Horizontal
          </button>
        </div>
      </div>

      {type === "true_false" && (
        <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer bg-slate-900/70 p-2.5 rounded-xl border border-slate-750">
          <input
            type="checkbox"
            checked={requireJustification}
            onChange={(e) => onRequireJustificationChange(e.target.checked)}
            className="rounded border-slate-600 bg-slate-800 text-sky-500"
          />
          <span>Incluir espacio para que el estudiante justifique su respuesta</span>
        </label>
      )}

      <div className="space-y-2.5">
        {options.map((opt, idx) => {
          const optImgSrc = opt.imagen
            ? opt.imagen.startsWith("imagenes/") || opt.imagen.startsWith("images/")
              ? getImageSync(opt.imagen) || opt.imagen
              : opt.imagen
            : null;

          return (
            <div
              key={opt.id || idx}
              className={`p-2.5 rounded-xl border space-y-2 ${
                opt.esCorrecta
                  ? "bg-emerald-950/20 border-emerald-600/50"
                  : "bg-slate-900/80 border-slate-750"
              }`}
            >
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleOptionCorrect(idx)}
                  className={`shrink-0 ${
                    opt.esCorrecta ? "text-emerald-400" : "text-slate-500 hover:text-slate-300"
                  }`}
                >
                  {opt.esCorrecta ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                </button>

                <span className="text-xs font-bold text-slate-400 w-5 font-mono">
                  {OPTION_LABELS[idx]}.
                </span>

                <input
                  type="text"
                  value={opt.texto}
                  onChange={(e) => handleOptionChange(idx, e.target.value)}
                  onPaste={(e) => handleOptionPaste(idx, e)}
                  placeholder={`Opción ${OPTION_LABELS[idx]}...`}
                  className="flex-1 rounded-lg px-2.5 py-1.5 text-xs bg-slate-900 border border-slate-700 text-slate-100"
                />

                <button
                  type="button"
                  onClick={() => onOpenMathForOption(idx)}
                  title="Insertar fórmula"
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-750 border border-slate-700 text-sky-400"
                >
                  <Sigma className="w-3.5 h-3.5" />
                </button>

                <input
                  ref={(el) => {
                    optionFileRefs.current[idx] = el;
                  }}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleOptionImageUpload(idx, f);
                    e.target.value = "";
                  }}
                />
                <button
                  type="button"
                  onClick={() => optionFileRefs.current[idx]?.click()}
                  title="Añadir imagen a esta opción"
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-750 border border-slate-700 text-emerald-400"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                </button>

                {type !== "true_false" && options.length > 2 && (
                  <button
                    type="button"
                    onClick={() => onOptionsChange((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-1.5 text-slate-400 hover:text-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {optImgSrc && (
                <div className="flex items-center gap-3 pl-7 pt-1">
                  <img
                    src={optImgSrc}
                    alt={`Opción ${OPTION_LABELS[idx]}`}
                    className="w-14 h-14 object-contain rounded-lg bg-slate-950 border border-slate-700"
                  />
                  <div className="flex items-center gap-1.5 text-[10px]">
                    {[40, 60, 80, 100].map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() =>
                          onOptionsChange((prev) =>
                            prev.map((o, i) => (i === idx ? { ...o, anchoImagen: w } : o))
                          )
                        }
                        className={`px-1.5 py-0.5 rounded font-semibold ${
                          (opt.anchoImagen || 80) === w ? "bg-sky-600 text-white" : "bg-slate-800 text-slate-400"
                        }`}
                      >
                        {w}%
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        onOptionsChange((prev) =>
                          prev.map((o, i) => (i === idx ? { ...o, imagen: undefined } : o))
                        )
                      }
                      className="ml-2 text-rose-400 hover:underline"
                    >
                      Quitar
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {type !== "true_false" && options.length < 6 && (
        <button
          type="button"
          onClick={() =>
            onOptionsChange((prev) => [
              ...prev,
              { id: String.fromCharCode(97 + prev.length), texto: "", esCorrecta: false },
            ])
          }
          className="flex items-center gap-1.5 text-xs font-semibold text-sky-400 hover:text-sky-300"
        >
          <Plus className="w-3.5 h-3.5" /> Añadir opción
        </button>
      )}
    </section>
  );
};
