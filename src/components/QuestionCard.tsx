import React from "react";
import { Pregunta, ETIQUETAS_TIPO_PREGUNTA } from "../types/quiz";
import { ensureQuestionBlocks } from "../utils/blockRenderer";
import { BlocksView } from "./BlocksView";
import { QuestionCardBody } from "./bank/QuestionCardBody";
import {
  Plus,
  Edit2,
  Trash2,
  Tag,
  Square,
  CheckSquare,
  Link2,
  ListOrdered,
  Hash,
  Type,
  Layers,
  Check,
  Video,
  Printer,
  Globe,
} from "lucide-react";

interface QuestionCardProps {
  question: Pregunta;
  onAddToQuiz?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  isSelectedInQuiz?: boolean;
  isIncompatibleWithQuizMode?: boolean;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  onAddToQuiz,
  onEdit,
  onDelete,
  isSelectedInQuiz = false,
  isIncompatibleWithQuizMode = false,
}) => {
  const normalized = React.useMemo(() => ensureQuestionBlocks(question), [question]);

  const diffClass: Record<string, string> = {
    Fácil: "bg-emerald-950/30 text-emerald-400 border-emerald-800/50",
    Media: "bg-amber-950/30 text-amber-400 border-amber-800/50",
    Difícil: "bg-rose-950/30 text-rose-400 border-rose-800/50",
  };

  const getTypeIcon = () => {
    switch (question.tipo) {
      case "open":
        return <Square className="w-2.5 h-2.5" />;
      case "matching":
        return <Link2 className="w-2.5 h-2.5" />;
      case "ordering":
        return <ListOrdered className="w-2.5 h-2.5" />;
      case "numeric":
        return <Hash className="w-2.5 h-2.5" />;
      case "fill_blanks":
        return <Type className="w-2.5 h-2.5" />;
      case "stimulus":
        return <Layers className="w-2.5 h-2.5" />;
      case "video_quiz":
        return <Video className="w-2.5 h-2.5" />;
      case "true_false":
        return <Check className="w-2.5 h-2.5" />;
      default:
        return <CheckSquare className="w-2.5 h-2.5" />;
    }
  };

  return (
    <div
      className={`group relative cell-appear flex flex-col justify-between rounded-xl transition-all duration-200 border border-l-[3.5px] overflow-hidden shadow-sm hover:shadow-md ${
        question.tipo === "stimulus"
          ? "bg-amber-500/5 border-amber-500/30 border-l-amber-500"
          : "bg-slate-850 border-slate-700/80 border-l-slate-600 hover:border-l-sky-500"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 bg-slate-900 border-b border-slate-750">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`text-[10px] font-semibold px-2 py-0.5 rounded-md flex items-center gap-1 font-mono border ${
              question.tipo === "open" || question.tipo === "stimulus"
                ? "bg-amber-950/30 text-amber-400 border-amber-800/50"
                : "bg-indigo-950/30 text-indigo-400 border-indigo-800/50"
            }`}
          >
            {getTypeIcon()}
            {ETIQUETAS_TIPO_PREGUNTA[question.tipo] || question.tipo}
          </span>

          <span
            className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md flex items-center gap-1 border ${
              normalized.modalidad === "digital"
                ? "bg-indigo-500/15 text-indigo-300 border-indigo-500/30"
                : "bg-sky-500/10 text-sky-300 border-sky-500/25"
            }`}
            title={
              normalized.modalidad === "digital"
                ? "Solo para Cuestionario Digital (HTML5)"
                : "Compatible con Examen Físico (Papel) y Digital"
            }
          >
            {normalized.modalidad === "digital" ? (
              <Globe className="w-2.5 h-2.5" />
            ) : (
              <Printer className="w-2.5 h-2.5" />
            )}
            {normalized.modalidad === "digital" ? "Digital" : "Físico"}
          </span>

          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-sky-500/15 text-sky-400 border border-sky-500/30">
            {question.curso}
          </span>

          <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-800 text-slate-200 border border-slate-700">
            {question.tema}
          </span>

          {question.subtema && (
            <span className="text-[11px] px-1.5 py-0.5 rounded text-slate-400 bg-slate-900 border border-slate-750">
              {question.subtema}
            </span>
          )}

          <span
            className={`text-[10px] font-medium px-1.5 py-0.5 rounded border ${
              diffClass[question.dificultad] || "bg-slate-800 text-slate-400 border-slate-700"
            }`}
          >
            {question.dificultad}
          </span>
        </div>

        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {onEdit && (
            <button
              onClick={onEdit}
              title="Editar pregunta"
              className="p-1.5 rounded-md text-slate-400 hover:text-sky-400 hover:bg-slate-750 transition-colors"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
          )}
          {onDelete && (
            <button
              onClick={onDelete}
              title="Eliminar pregunta"
              className="p-1.5 rounded-md text-slate-400 hover:text-rose-400 hover:bg-slate-750 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="px-4 pt-3.5 pb-2">
        {question.tipo === "stimulus" && question.tituloEstimulo && (
          <div className="text-[11px] font-bold text-amber-400 uppercase tracking-wide mb-1.5">
            {question.tituloEstimulo}{" "}
            {question.notaRangoEstimulo ? `(${question.notaRangoEstimulo})` : ""}
          </div>
        )}

        <div className="mb-3">
          <BlocksView blocks={normalized.bloques} showBlankAnswers compact />
        </div>

        <QuestionCardBody question={question} />
      </div>

      <div className="px-3.5 py-2 flex items-center justify-between gap-2 border-t border-slate-750 bg-slate-900">
        <div className="flex flex-wrap items-center gap-1 overflow-hidden">
          {question.etiquetas.map((t, idx) => (
            <span
              key={idx}
              className="text-[10px] px-1.5 py-0.5 rounded flex items-center gap-1 font-mono text-slate-400 bg-slate-800 border border-slate-700"
            >
              <Tag className="w-2.5 h-2.5 opacity-60" />
              {t}
            </span>
          ))}
        </div>

        {onAddToQuiz && (
          <button
            onClick={onAddToQuiz}
            disabled={isSelectedInQuiz || isIncompatibleWithQuizMode}
            title={
              isIncompatibleWithQuizMode
                ? "Esta pregunta es solo para Cuestionario Digital (cambia el examen a modo Digital para agregarla)"
                : undefined
            }
            className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold transition-all shrink-0 active:scale-95 ${
              isSelectedInQuiz || isIncompatibleWithQuizMode
                ? "bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed opacity-60"
                : "bg-sky-600 hover:bg-sky-500 text-white shadow-sm hover:shadow-sky-500/20"
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>
              {isSelectedInQuiz
                ? "En el examen"
                : isIncompatibleWithQuizMode
                ? "Solo Digital"
                : "Agregar"}
            </span>
          </button>
        )}
      </div>
    </div>
  );
};
