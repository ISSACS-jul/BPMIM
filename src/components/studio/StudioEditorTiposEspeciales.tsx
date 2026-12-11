import React from "react";
import { ParEmparejamiento, SubtipoAbierta, ElementoOrdenamiento, TipoPregunta } from "../../types/quiz";
import { Plus, Trash2, ChevronUp, ChevronDown } from "lucide-react";

interface StudioEditorTiposEspecialesProps {
  type: TipoPregunta;
  matchingPairs: ParEmparejamiento[];
  onMatchingPairsChange: React.Dispatch<React.SetStateAction<ParEmparejamiento[]>>;
  matchingDistractors: string[];
  onMatchingDistractorsChange: React.Dispatch<React.SetStateAction<string[]>>;
  orderingItems: ElementoOrdenamiento[];
  onOrderingItemsChange: React.Dispatch<React.SetStateAction<ElementoOrdenamiento[]>>;
  numericAnswer: string;
  onNumericAnswerChange: (val: string) => void;
  numericUnit: string;
  onNumericUnitChange: (val: string) => void;
  numericTolerance: string;
  onNumericToleranceChange: (val: string) => void;
  openSubtype: SubtipoAbierta;
  onOpenSubtypeChange: (val: SubtipoAbierta) => void;
  openResponseHeight: number;
  onOpenResponseHeightChange: (val: number) => void;
}

export const StudioEditorTiposEspeciales: React.FC<StudioEditorTiposEspecialesProps> = ({
  type,
  matchingPairs,
  onMatchingPairsChange,
  matchingDistractors,
  onMatchingDistractorsChange,
  orderingItems,
  onOrderingItemsChange,
  numericAnswer,
  onNumericAnswerChange,
  numericUnit,
  onNumericUnitChange,
  numericTolerance,
  onNumericToleranceChange,
  openSubtype,
  onOpenSubtypeChange,
  openResponseHeight,
  onOpenResponseHeightChange,
}) => {
  const moveOrderingItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= orderingItems.length) return;
    onOrderingItemsChange((prev) => {
      const copy = [...prev];
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return copy;
    });
  };

  if (type === "matching") {
    return (
      <section className="bg-slate-850 border border-slate-750 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
            4. Pares para Conectar (Columna A ↔ Columna B)
          </label>
          <button
            type="button"
            onClick={() =>
              onMatchingPairsChange((prev) => [
                ...prev,
                { id: `m-${Date.now()}`, izquierda: "", derecha: "" },
              ])
            }
            className="flex items-center gap-1 text-xs font-semibold text-sky-400"
          >
            <Plus className="w-3.5 h-3.5" /> Añadir par
          </button>
        </div>
        <div className="space-y-2">
          {matchingPairs.map((pair, idx) => (
            <div key={pair.id} className="flex items-center gap-2 text-xs">
              <span className="font-mono font-bold text-slate-400 w-5">{idx + 1}.</span>
              <input
                type="text"
                value={pair.izquierda}
                onChange={(e) =>
                  onMatchingPairsChange((prev) =>
                    prev.map((p, i) => (i === idx ? { ...p, izquierda: e.target.value } : p))
                  )
                }
                placeholder="Concepto / Premisa"
                className="flex-1 rounded-lg px-2.5 py-1.5 bg-slate-900 border border-slate-700 text-slate-100"
              />
              <span className="text-sky-400 font-bold">↔</span>
              <input
                type="text"
                value={pair.derecha}
                onChange={(e) =>
                  onMatchingPairsChange((prev) =>
                    prev.map((p, i) => (i === idx ? { ...p, derecha: e.target.value } : p))
                  )
                }
                placeholder="Respuesta correcta"
                className="flex-1 rounded-lg px-2.5 py-1.5 bg-slate-900 border border-slate-700 text-slate-100"
              />
              {matchingPairs.length > 2 && (
                <button
                  type="button"
                  onClick={() => onMatchingPairsChange((prev) => prev.filter((_, i) => i !== idx))}
                  className="p-1 text-slate-400 hover:text-rose-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
        <div className="pt-2 border-t border-slate-750 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400">Distractores extra en Columna B:</span>
            <button
              type="button"
              onClick={() => onMatchingDistractorsChange((prev) => [...prev, ""])}
              className="text-sky-400 font-semibold"
            >
              + Distractor
            </button>
          </div>
          {matchingDistractors.map((dist, idx) => (
            <div key={idx} className="flex items-center gap-2 text-xs">
              <input
                type="text"
                value={dist}
                onChange={(e) =>
                  onMatchingDistractorsChange((prev) =>
                    prev.map((d, i) => (i === idx ? e.target.value : d))
                  )
                }
                placeholder={`Distractor ${idx + 1}`}
                className="flex-1 rounded-lg px-2.5 py-1.5 bg-slate-900 border border-slate-700 text-slate-100"
              />
              <button
                type="button"
                onClick={() => onMatchingDistractorsChange((prev) => prev.filter((_, i) => i !== idx))}
                className="p-1 text-slate-400 hover:text-rose-400"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (type === "ordering") {
    return (
      <section className="bg-slate-850 border border-slate-750 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
            4. Pasos en el Orden Correcto
          </label>
          <button
            type="button"
            onClick={() =>
              onOrderingItemsChange((prev) => [...prev, { id: `o-${Date.now()}`, texto: "" }])
            }
            className="flex items-center gap-1 text-xs font-semibold text-sky-400"
          >
            <Plus className="w-3.5 h-3.5" /> Añadir paso
          </button>
        </div>
        <div className="space-y-2">
          {orderingItems.map((item, idx) => (
            <div key={item.id} className="flex items-center gap-2 text-xs">
              <span className="font-mono font-bold text-sky-400 w-6 text-center bg-sky-500/10 rounded py-1 border border-sky-500/30">
                {idx + 1}
              </span>
              <input
                type="text"
                value={item.texto}
                onChange={(e) =>
                  onOrderingItemsChange((prev) =>
                    prev.map((o, i) => (i === idx ? { ...o, texto: e.target.value } : o))
                  )
                }
                placeholder={`Paso #${idx + 1}`}
                className="flex-1 rounded-lg px-2.5 py-1.5 bg-slate-900 border border-slate-700 text-slate-100"
              />
              <button
                type="button"
                onClick={() => moveOrderingItem(idx, -1)}
                disabled={idx === 0}
                className="p-1 text-slate-400 hover:text-white disabled:opacity-30"
              >
                <ChevronUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => moveOrderingItem(idx, 1)}
                disabled={idx === orderingItems.length - 1}
                className="p-1 text-slate-400 hover:text-white disabled:opacity-30"
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {orderingItems.length > 2 && (
                <button
                  type="button"
                  onClick={() => onOrderingItemsChange((prev) => prev.filter((_, i) => i !== idx))}
                  className="p-1 text-slate-400 hover:text-rose-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (type === "numeric") {
    return (
      <section className="bg-slate-850 border border-slate-750 rounded-2xl p-4 space-y-3">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
          4. Respuesta Numérica Esperada
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="text-slate-400 block mb-1">Valor exacto:</label>
            <input
              type="text"
              value={numericAnswer}
              onChange={(e) => onNumericAnswerChange(e.target.value)}
              placeholder="Ej: 9.81"
              className="w-full rounded-lg px-2.5 py-1.5 bg-slate-900 border border-slate-700 text-slate-100 font-mono"
            />
          </div>
          <div>
            <label className="text-slate-400 block mb-1">Unidad (opcional):</label>
            <input
              type="text"
              value={numericUnit}
              onChange={(e) => onNumericUnitChange(e.target.value)}
              placeholder="Ej: m/s²"
              className="w-full rounded-lg px-2.5 py-1.5 bg-slate-900 border border-slate-700 text-slate-100"
            />
          </div>
          <div>
            <label className="text-slate-400 block mb-1">Tolerancia:</label>
            <input
              type="text"
              value={numericTolerance}
              onChange={(e) => onNumericToleranceChange(e.target.value)}
              placeholder="Ej: ± 0.05"
              className="w-full rounded-lg px-2.5 py-1.5 bg-slate-900 border border-slate-700 text-slate-100"
            />
          </div>
        </div>
      </section>
    );
  }

  if (type === "open") {
    return (
      <section className="bg-slate-850 border border-slate-750 rounded-2xl p-4 space-y-3">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
          4. Configuración de Respuesta Abierta
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <label className="text-slate-400 block mb-1">Enfoque:</label>
            <select
              value={openSubtype}
              onChange={(e) => onOpenSubtypeChange(e.target.value as SubtipoAbierta)}
              className="w-full rounded-lg px-2.5 py-1.5 bg-slate-900 border border-slate-700 text-slate-100"
            >
              <option value="step_by_step">Resolución paso a paso</option>
              <option value="error_detection">Detección y corrección de errores</option>
              <option value="comparison">Comparación y contraste</option>
              <option value="hypothetical">Pregunta hipotética</option>
              <option value="essay">Ensayo o argumentación</option>
            </select>
          </div>
          <div>
            <label className="text-slate-400 block mb-1">Altura en examen impreso:</label>
            <select
              value={openResponseHeight}
              onChange={(e) => onOpenResponseHeightChange(Number(e.target.value))}
              className="w-full rounded-lg px-2.5 py-1.5 bg-slate-900 border border-slate-700 text-slate-100"
            >
              <option value={2.5}>2.5 cm (Corta)</option>
              <option value={3.5}>3.5 cm (Estándar)</option>
              <option value={4.5}>4.5 cm (Media)</option>
              <option value={6.0}>6.0 cm (Amplia)</option>
              <option value={8.0}>8.0 cm (Media página)</option>
            </select>
          </div>
        </div>
      </section>
    );
  }

  return null;
};
