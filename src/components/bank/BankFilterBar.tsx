import React, { useMemo } from "react";
import { Pregunta, ModalidadPregunta } from "../../types/quiz";
import { Search, Filter, X, ChevronDown, Printer, Globe } from "lucide-react";

interface BankFilterBarProps {
  questions: Pregunta[];
  filteredCount: number;
  searchTerm: string;
  onSearchChange: (val: string) => void;
  selectedModality: "all" | ModalidadPregunta;
  onModalityChange: (val: "all" | ModalidadPregunta) => void;
  selectedCourse: string;
  onCourseChange: (val: string) => void;
  selectedTopic: string;
  onTopicChange: (val: string) => void;
  selectedDifficulty: string;
  onDifficultyChange: (val: string) => void;
  selectedTags: string[];
  onToggleTag: (tag: string) => void;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
  onPageReset: () => void;
}

export const BankFilterBar: React.FC<BankFilterBarProps> = ({
  questions,
  filteredCount,
  searchTerm,
  onSearchChange,
  selectedModality,
  onModalityChange,
  selectedCourse,
  onCourseChange,
  selectedTopic,
  onTopicChange,
  selectedDifficulty,
  onDifficultyChange,
  selectedTags,
  onToggleTag,
  hasActiveFilters,
  onClearFilters,
  onPageReset,
}) => {
  const courses = useMemo(
    () => Array.from(new Set(questions.map((q) => q.curso))).filter(Boolean),
    [questions]
  );

  const topics = useMemo(() => {
    const list =
      selectedCourse === "all"
        ? questions.map((q) => q.tema)
        : questions.filter((q) => q.curso === selectedCourse).map((q) => q.tema);
    return Array.from(new Set(list)).filter(Boolean);
  }, [questions, selectedCourse]);

  const allTags = useMemo(() => {
    const tagsSet = new Set<string>();
    questions.forEach((q) => q.etiquetas?.forEach((t) => tagsSet.add(t)));
    return Array.from(tagsSet);
  }, [questions]);

  return (
    <div className="p-3 space-y-2.5 shrink-0 bg-slate-850 border-b border-slate-750">
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Buscar por fórmula, enunciado, tema o etiqueta..."
          value={searchTerm}
          onChange={(e) => {
            onSearchChange(e.target.value);
            onPageReset();
          }}
          className="w-full rounded-lg pl-9 pr-8 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 placeholder-slate-400 focus:outline-none focus:border-sky-500 transition-colors"
        />
        {searchTerm && (
          <button
            onClick={() => {
              onSearchChange("");
              onPageReset();
            }}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="flex items-center gap-1.5 text-[11px]">
        <button
          type="button"
          onClick={() => {
            onModalityChange("all");
            onPageReset();
          }}
          className={`px-2.5 py-1 rounded-md border font-medium transition-colors ${
            selectedModality === "all"
              ? "bg-sky-600 border-sky-500 text-white"
              : "bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200"
          }`}
        >
          Todas
        </button>
        <button
          type="button"
          onClick={() => {
            onModalityChange("printable");
            onPageReset();
          }}
          className={`flex items-center gap-1 px-2.5 py-1 rounded-md border font-medium transition-colors ${
            selectedModality === "printable"
              ? "bg-sky-600 border-sky-500 text-white"
              : "bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200"
          }`}
        >
          <Printer className="w-3 h-3" /> Físicas / Papel
        </button>
        <button
          type="button"
          onClick={() => {
            onModalityChange("digital");
            onPageReset();
          }}
          className={`flex items-center gap-1 px-2.5 py-1 rounded-md border font-medium transition-colors ${
            selectedModality === "digital"
              ? "bg-indigo-600 border-indigo-500 text-white"
              : "bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200"
          }`}
        >
          <Globe className="w-3 h-3" /> Solo Digital
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="relative">
          <select
            value={selectedCourse}
            onChange={(e) => {
              onCourseChange(e.target.value);
              onTopicChange("all");
              onPageReset();
            }}
            className="w-full appearance-none rounded-lg pl-2.5 pr-7 py-1.5 text-xs font-medium bg-slate-800 border border-slate-700 text-slate-200 hover:border-slate-600 focus:outline-none focus:border-sky-500 transition-colors cursor-pointer truncate"
          >
            <option value="all">Todos los Cursos</option>
            {courses.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        <div className="relative">
          <select
            value={selectedTopic}
            onChange={(e) => {
              onTopicChange(e.target.value);
              onPageReset();
            }}
            className="w-full appearance-none rounded-lg pl-2.5 pr-7 py-1.5 text-xs font-medium bg-slate-800 border border-slate-700 text-slate-200 hover:border-slate-600 focus:outline-none focus:border-sky-500 transition-colors cursor-pointer truncate"
          >
            <option value="all">Todos los Temas</option>
            {topics.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        <div className="relative">
          <select
            value={selectedDifficulty}
            onChange={(e) => {
              onDifficultyChange(e.target.value);
              onPageReset();
            }}
            className="w-full appearance-none rounded-lg pl-2.5 pr-7 py-1.5 text-xs font-medium bg-slate-800 border border-slate-700 text-slate-200 hover:border-slate-600 focus:outline-none focus:border-sky-500 transition-colors cursor-pointer truncate"
          >
            <option value="all">Dificultad</option>
            <option value="Fácil">Fácil</option>
            <option value="Media">Media</option>
            <option value="Difícil">Difícil</option>
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      {allTags.length > 0 && (
        <div className="flex flex-wrap items-center gap-1 max-h-16 overflow-y-auto pt-1">
          <span className="text-[10px] flex items-center gap-1 mr-1 text-slate-400">
            <Filter className="w-3 h-3" /> Tags:
          </span>
          {allTags.map((tag) => {
            const active = selectedTags.includes(tag);
            return (
              <button
                key={tag}
                onClick={() => onToggleTag(tag)}
                className={`text-[10px] px-2 py-0.5 rounded-full transition-all font-mono border ${
                  active
                    ? "bg-sky-500/20 text-sky-400 border-sky-500/40 font-bold"
                    : "bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200 hover:border-slate-600"
                }`}
              >
                #{tag}
              </button>
            );
          })}
        </div>
      )}

      <div className="flex items-center justify-between text-[11px] pt-1 text-slate-400">
        <span>
          Mostrando <strong className="text-slate-200">{filteredCount}</strong> de{" "}
          <strong className="text-slate-200">{questions.length}</strong> preguntas
        </span>
        {hasActiveFilters && (
          <button
            onClick={onClearFilters}
            className="flex items-center gap-1 text-sky-400 hover:text-sky-300 transition-colors font-medium"
          >
            <X className="w-3 h-3" /> Limpiar filtros
          </button>
        )}
      </div>
    </div>
  );
};
