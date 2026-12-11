import React, { useMemo } from "react";
import { Pregunta } from "../../types/quiz";
import { getQuestionPlainText } from "../../utils/blockRenderer";
import { Filter, CheckSquare, Square } from "lucide-react";

interface BackupScopeSelectorProps {
  questions: Pregunta[];
  questionsToExport: Pregunta[];
  filterMode: "all" | "tags" | "custom";
  onFilterModeChange: (mode: "all" | "tags" | "custom") => void;
  selectedTags: string[];
  onToggleTag: (tag: string) => void;
  selectedIds: Set<string>;
  onToggleQuestionId: (id: string) => void;
}

export const BackupScopeSelector: React.FC<BackupScopeSelectorProps> = ({
  questions,
  questionsToExport,
  filterMode,
  onFilterModeChange,
  selectedTags,
  onToggleTag,
  selectedIds,
  onToggleQuestionId,
}) => {
  const allTags = useMemo(() => {
    const s = new Set<string>();
    questions.forEach((q) => q.etiquetas?.forEach((t) => s.add(t)));
    return Array.from(s);
  }, [questions]);

  return (
    <div className="bg-slate-900/70 border border-slate-750 rounded-xl p-3.5 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
          <Filter className="w-3.5 h-3.5 text-sky-400" />
          ¿Qué preguntas deseas incluir?
        </span>
        <span className="text-[11px] font-semibold text-sky-400">
          {questionsToExport.length} de {questions.length} seleccionadas
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 text-xs">
        <button
          type="button"
          onClick={() => onFilterModeChange("all")}
          className={`py-1.5 px-2 rounded-lg border font-medium transition-colors ${
            filterMode === "all"
              ? "bg-sky-600 border-sky-500 text-white"
              : "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-750"
          }`}
        >
          Todas ({questions.length})
        </button>
        <button
          type="button"
          onClick={() => onFilterModeChange("tags")}
          className={`py-1.5 px-2 rounded-lg border font-medium transition-colors ${
            filterMode === "tags"
              ? "bg-sky-600 border-sky-500 text-white"
              : "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-750"
          }`}
        >
          Por Etiqueta (Tag)
        </button>
        <button
          type="button"
          onClick={() => onFilterModeChange("custom")}
          className={`py-1.5 px-2 rounded-lg border font-medium transition-colors ${
            filterMode === "custom"
              ? "bg-sky-600 border-sky-500 text-white"
              : "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-750"
          }`}
        >
          Elegir Específicas
        </button>
      </div>

      {filterMode === "tags" && (
        <div className="flex flex-wrap gap-1.5 pt-1 max-h-28 overflow-y-auto">
          {allTags.length === 0 ? (
            <span className="text-[11px] text-slate-400 italic">No hay etiquetas registradas.</span>
          ) : (
            allTags.map((tag) => {
              const active = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => onToggleTag(tag)}
                  className={`text-[11px] px-2.5 py-1 rounded-full border font-mono transition-all ${
                    active
                      ? "bg-sky-500/20 border-sky-500 text-sky-300 font-bold"
                      : "bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  #{tag}
                </button>
              );
            })
          )}
        </div>
      )}

      {filterMode === "custom" && (
        <div className="max-h-40 overflow-y-auto space-y-1.5 pt-1 pr-1">
          {questions.map((q, idx) => {
            const checked = selectedIds.has(q.id);
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => onToggleQuestionId(q.id)}
                className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg border text-left text-xs transition-colors ${
                  checked
                    ? "bg-sky-500/15 border-sky-500/50 text-slate-100"
                    : "bg-slate-900 border-slate-750 text-slate-400 hover:text-slate-200"
                }`}
              >
                {checked ? (
                  <CheckSquare className="w-4 h-4 text-sky-400 shrink-0" />
                ) : (
                  <Square className="w-4 h-4 text-slate-500 shrink-0" />
                )}
                <span className="font-mono text-[10px] text-sky-400 shrink-0">#{idx + 1}</span>
                <span className="truncate flex-1">
                  {getQuestionPlainText(q).replace(/\n/g, " ").slice(0, 70)}
                </span>
                <span className="text-[10px] text-slate-400 shrink-0">{q.tema}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
