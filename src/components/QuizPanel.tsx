import React, { useState } from "react";
import { Cuestionario, ModalidadPregunta } from "../types/quiz";
import { QuizEncabezado } from "./quiz/QuizEncabezado";
import { QuizTarjetaPregunta } from "./quiz/QuizTarjetaPregunta";
import { QuizBarraExportacion } from "./quiz/QuizBarraExportacion";
import { Printer, Globe, Shuffle, Settings2, Eye, EyeOff, Sparkles } from "lucide-react";

interface QuizPanelProps {
  quiz: Cuestionario;
  onChangeQuizMode: (mode: ModalidadPregunta) => void;
  onUpdateHeader: (newHeader: Cuestionario["encabezado"]) => void;
  onRemoveItem: (instanceId: string) => void;
  onMoveItem: (index: number, direction: "up" | "down") => void;
  onUpdatePoints: (instanceId: string, points: number) => void;
  onShuffleQuestions: () => void;
  onShuffleOptions: () => void;
  onExportPdf: () => void;
  onOpenLatexModal: (mode: "exam" | "solutions") => void;
  onExportWord: (mode: "exam" | "solutions") => void;
  onOpenExportHtml: () => void;
}

export const QuizPanel: React.FC<QuizPanelProps> = ({
  quiz,
  onChangeQuizMode,
  onUpdateHeader,
  onRemoveItem,
  onMoveItem,
  onUpdatePoints,
  onShuffleQuestions,
  onShuffleOptions,
  onExportPdf,
  onOpenLatexModal,
  onExportWord,
  onOpenExportHtml,
}) => {
  const [showHeaderSettings, setShowHeaderSettings] = useState(false);
  const [previewMode, setPreviewMode] = useState<"exam" | "solutions">("exam");

  const totalPoints = quiz.elementos.reduce(
    (sum, item) => sum + (item.pregunta.tipo === "stimulus" ? 0 : item.puntos || 0),
    0
  );

  let runningNum = 0;
  const numberedItems = quiz.elementos.map((item, idx) => {
    const isStimulus = item.pregunta.tipo === "stimulus";
    if (!isStimulus) runningNum += 1;
    return { item, index: idx, questionNumber: isStimulus ? null : runningNum };
  });

  const mcQuestions = numberedItems.filter(
    ({ item }) =>
      item.pregunta.tipo === "multiple_choice" ||
      item.pregunta.tipo === "multiple_response" ||
      item.pregunta.tipo === "true_false"
  );

  const isSolutions = previewMode === "solutions";
  const quizMode: ModalidadPregunta = quiz.modo || "printable";

  return (
    <div className="h-full flex flex-col overflow-hidden bg-slate-900">
      <div className="px-3 py-2 flex flex-wrap items-center justify-between gap-2 bg-slate-950/70 border-b border-slate-750 shrink-0">
        <div className="flex items-center gap-1.5 text-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">
            Modalidad:
          </span>
          <button
            type="button"
            onClick={() => onChangeQuizMode("printable")}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg border font-semibold transition-all ${
              quizMode === "printable"
                ? "bg-sky-600 border-sky-500 text-white shadow-sm"
                : "bg-slate-850 border-slate-700 text-slate-400 hover:text-slate-200"
            }`}
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Examen Físico (Papel)</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeQuizMode("digital")}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg border font-semibold transition-all ${
              quizMode === "digital"
                ? "bg-indigo-600 border-indigo-500 text-white shadow-sm"
                : "bg-slate-850 border-slate-700 text-slate-400 hover:text-slate-200"
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Cuestionario Digital (HTML5)</span>
          </button>
        </div>

        <span className="text-[11px] text-slate-400">
          {quizMode === "printable"
            ? "Solo preguntas imprimibles (PDF, Word, Hoja de Respuestas)"
            : "Admite videos interactivos y recursos digitales"}
        </span>
      </div>

      <div className="p-3 flex flex-wrap items-center justify-between gap-2 shrink-0 bg-slate-850 border-b border-slate-750">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowHeaderSettings(!showHeaderSettings)}
            className={`flex items-center space-x-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors ${
              showHeaderSettings
                ? "bg-sky-500/20 border-sky-500 text-sky-400"
                : "bg-slate-800 border-slate-700 text-slate-300 hover:text-white hover:bg-slate-750"
            }`}
          >
            <Settings2 className="w-3.5 h-3.5" />
            <span>Encabezado</span>
          </button>

          <button
            onClick={onShuffleQuestions}
            disabled={quiz.elementos.length < 2}
            title="Mezclar orden de las preguntas aleatoriamente"
            className="flex items-center space-x-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-700 bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-750 disabled:opacity-40 transition-colors"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Mezclar Preguntas</span>
          </button>

          <button
            onClick={onShuffleOptions}
            disabled={mcQuestions.length === 0}
            title="Mezclar orden de opciones A, B, C, D manteniendo la correcta"
            className="flex items-center space-x-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-700 bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-750 disabled:opacity-40 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Mezclar Incisos</span>
          </button>
        </div>

        <div className="flex items-center rounded-md p-0.5 bg-slate-900 border border-slate-750">
          <button
            onClick={() => setPreviewMode("exam")}
            className={`flex items-center space-x-1 px-2.5 py-1 text-xs rounded font-medium transition-colors ${
              previewMode === "exam"
                ? "bg-sky-600 text-white"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Eye className="w-3 h-3" />
            <span>Estudiante</span>
          </button>
          <button
            onClick={() => setPreviewMode("solutions")}
            className={`flex items-center space-x-1 px-2.5 py-1 text-xs rounded font-medium transition-colors ${
              previewMode === "solutions"
                ? "bg-emerald-600 text-white"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <EyeOff className="w-3 h-3" />
            <span>Solucionario</span>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-5 select-text bg-slate-900">
        <QuizEncabezado
          quiz={quiz}
          totalPoints={totalPoints}
          mcQuestions={mcQuestions}
          isSolutions={isSolutions}
          showHeaderSettings={showHeaderSettings}
          onUpdateHeader={onUpdateHeader}
        />

        {quiz.elementos.length === 0 ? (
          <div className="h-48 flex flex-col items-center justify-center text-center p-6 text-slate-500 border-2 border-dashed border-dark-750 rounded-xl">
            <p className="text-sm font-medium text-slate-400">El examen está vacío</p>
            <p className="text-xs text-slate-500 mt-1 max-w-sm">
              Selecciona preguntas del panel izquierdo haciendo clic en "+ Añadir" para armar tu evaluación.
            </p>
          </div>
        ) : (
          numberedItems.map(({ item, index, questionNumber }) => (
            <QuizTarjetaPregunta
              key={item.idInstancia}
              item={item}
              index={index}
              totalItems={quiz.elementos.length}
              questionNumber={questionNumber}
              isSolutions={isSolutions}
              onMoveItem={onMoveItem}
              onUpdatePoints={onUpdatePoints}
              onRemoveItem={onRemoveItem}
            />
          ))
        )}

        {quiz.elementos.length > 0 && (
          <div className="py-6 text-center space-y-1 text-xs">
            <div className="flex items-center justify-center space-x-3">
              <div className="h-[1px] w-16 bg-[#B08D57]" />
              <span className="font-bold text-[#1F3A5F] dark:text-brand-400 italic">
                Fin del examen
              </span>
              <div className="h-[1px] w-16 bg-[#B08D57]" />
            </div>
            <p className="text-[11px] text-slate-400">Revise sus respuestas antes de entregar.</p>
          </div>
        )}
      </div>

      <QuizBarraExportacion
        itemsCount={quiz.elementos.length}
        totalPoints={totalPoints}
        previewMode={previewMode}
        onExportPdf={onExportPdf}
        onOpenLatexModal={onOpenLatexModal}
        onExportWord={onExportWord}
        onOpenExportHtml={onOpenExportHtml}
      />
    </div>
  );
};
