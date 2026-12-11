import React, { useState, useMemo } from "react";
import {
  Pregunta,
  ModalidadPregunta,
  esPreguntaCompatibleConModalidad,
} from "../types/quiz";
import { getQuestionPlainText } from "../utils/blockRenderer";
import { QuestionCard } from "./QuestionCard";
import { BankFilterBar } from "./bank/BankFilterBar";
import { Layers, ChevronLeft, ChevronRight } from "lucide-react";

interface BankPanelProps {
  questions: Pregunta[];
  onAddToQuiz: (q: Pregunta) => void;
  onEditQuestion: (q: Pregunta) => void;
  onDeleteQuestion: (id: string) => void;
  quizQuestionIds: Set<string>;
  quizMode: ModalidadPregunta;
  pageSize: number;
}

export const BankPanel: React.FC<BankPanelProps> = ({
  questions,
  onAddToQuiz,
  onEditQuestion,
  onDeleteQuestion,
  quizQuestionIds,
  quizMode = "printable",
  pageSize = 50,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedModality, setSelectedModality] = useState<"all" | ModalidadPregunta>("all");
  const [selectedCourse, setSelectedCourse] = useState("all");
  const [selectedTopic, setSelectedTopic] = useState("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState("all");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
    setCurrentPage(1);
  };

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      if (selectedModality === "printable" && !esPreguntaCompatibleConModalidad(q, "printable")) {
        return false;
      }
      if (selectedModality === "digital" && q.modalidad !== "digital") {
        return false;
      }

      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase();
        const matchesPrompt = getQuestionPlainText(q).toLowerCase().includes(term);
        const matchesOptions = q.opciones.some((opt) => opt.texto.toLowerCase().includes(term));
        const matchesTags = q.etiquetas.some((t) => t.toLowerCase().includes(term));
        if (!matchesPrompt && !matchesOptions && !matchesTags) return false;
      }

      if (selectedCourse !== "all" && q.curso !== selectedCourse) return false;
      if (selectedTopic !== "all" && q.tema !== selectedTopic) return false;
      if (selectedDifficulty !== "all" && q.dificultad !== selectedDifficulty) return false;

      if (selectedTags.length > 0) {
        const hasAllTags = selectedTags.every((t) => q.etiquetas.includes(t));
        if (!hasAllTags) return false;
      }

      return true;
    });
  }, [questions, selectedModality, searchTerm, selectedCourse, selectedTopic, selectedDifficulty, selectedTags]);

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedModality("all");
    setSelectedCourse("all");
    setSelectedTopic("all");
    setSelectedDifficulty("all");
    setSelectedTags([]);
    setCurrentPage(1);
  };

  const hasActiveFilters = Boolean(
    searchTerm ||
      selectedModality !== "all" ||
      selectedCourse !== "all" ||
      selectedTopic !== "all" ||
      selectedDifficulty !== "all" ||
      selectedTags.length > 0
  );

  const totalPages = Math.max(1, Math.ceil(filteredQuestions.length / pageSize));
  const validCurrentPage = Math.min(currentPage, totalPages);

  const paginatedQuestions = useMemo(() => {
    const start = (validCurrentPage - 1) * pageSize;
    return filteredQuestions.slice(start, start + pageSize);
  }, [filteredQuestions, validCurrentPage, pageSize]);

  return (
    <div className="h-full flex flex-col overflow-hidden bg-slate-900 border-r border-slate-750">
      <BankFilterBar
        questions={questions}
        filteredCount={filteredQuestions.length}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        selectedModality={selectedModality}
        onModalityChange={setSelectedModality}
        selectedCourse={selectedCourse}
        onCourseChange={setSelectedCourse}
        selectedTopic={selectedTopic}
        onTopicChange={setSelectedTopic}
        selectedDifficulty={selectedDifficulty}
        onDifficultyChange={setSelectedDifficulty}
        selectedTags={selectedTags}
        onToggleTag={toggleTag}
        hasActiveFilters={hasActiveFilters}
        onClearFilters={clearFilters}
        onPageReset={() => setCurrentPage(1)}
      />

      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {paginatedQuestions.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-center p-6 text-slate-400">
            <Layers className="w-10 h-10 mb-2 stroke-1 opacity-40 text-slate-500" />
            <p className="text-sm font-medium text-slate-300">No se encontraron preguntas</p>
            <p className="text-xs mt-1 max-w-xs text-slate-400">
              Prueba cambiando o limpiando los filtros o añade una nueva pregunta al banco.
            </p>
          </div>
        ) : (
          paginatedQuestions.map((q) => (
            <QuestionCard
              key={q.id}
              question={q}
              isSelectedInQuiz={quizQuestionIds.has(q.id)}
              isIncompatibleWithQuizMode={!esPreguntaCompatibleConModalidad(q, quizMode)}
              onAddToQuiz={() => onAddToQuiz(q)}
              onEdit={() => onEditQuestion(q)}
              onDelete={() => onDeleteQuestion(q.id)}
            />
          ))
        )}
      </div>

      {totalPages > 1 && (
        <div className="p-2.5 flex items-center justify-between text-xs shrink-0 bg-slate-850 border-t border-slate-750">
          <span className="text-[11px] text-slate-400">
            Página <strong className="text-slate-200">{validCurrentPage}</strong> de{" "}
            <strong className="text-slate-200">{totalPages}</strong> ({pageSize}/pág)
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={validCurrentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="p-1 rounded text-slate-400 hover:text-slate-200 disabled:opacity-30 disabled:pointer-events-none transition-colors"
              title="Página anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2 py-0.5 rounded font-semibold text-xs font-mono bg-slate-800 border border-slate-700 text-sky-400">
              {validCurrentPage}
            </span>
            <button
              type="button"
              disabled={validCurrentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="p-1 rounded text-slate-400 hover:text-slate-200 disabled:opacity-30 disabled:pointer-events-none transition-colors"
              title="Página siguiente"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
