import React, { useState, useEffect } from "react";
import {
  Pregunta,
  ModalidadPregunta,
  Opcion,
  TipoPregunta,
  DisposicionOpciones,
  ParEmparejamiento,
  ElementoOrdenamiento,
  SubtipoAbierta,
  BloqueContenido,
  ETIQUETAS_TIPO_PREGUNTA,
} from "../types/quiz";
import { ensureQuestionBlocks, getQuestionPlainText } from "../utils/blockRenderer";
import { construirOrdenEmparejamientoMezclado } from "../utils/matchingHelper";
import { MathBuilderModal } from "./MathBuilderModal";
import { StudioFormPanel } from "./studio/StudioFormPanel";
import { StudioVistaPrevia } from "./studio/StudioVistaPrevia";
import { Save, Sparkles } from "lucide-react";

interface QuestionStudioProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (question: Pregunta) => void;
  questionToEdit?: Pregunta | null;
}

const DEFAULT_OPTIONS: Opcion[] = [
  { id: "a", texto: "", esCorrecta: true },
  { id: "b", texto: "", esCorrecta: false },
  { id: "c", texto: "", esCorrecta: false },
  { id: "d", texto: "", esCorrecta: false },
];

const DEFAULT_PAIRS: ParEmparejamiento[] = [
  { id: "m1", izquierda: "", derecha: "" },
  { id: "m2", izquierda: "", derecha: "" },
  { id: "m3", izquierda: "", derecha: "" },
];

const DEFAULT_ORDERING: ElementoOrdenamiento[] = [
  { id: "o1", texto: "" },
  { id: "o2", texto: "" },
  { id: "o3", texto: "" },
];

export const QuestionStudio: React.FC<QuestionStudioProps> = ({
  isOpen,
  onClose,
  onSave,
  questionToEdit,
}) => {
  const [modality, setModality] = useState<ModalidadPregunta>("printable");
  const [type, setType] = useState<TipoPregunta>("multiple_choice");
  const [course, setCourse] = useState("Física 10°");
  const [topic, setTopic] = useState("");
  const [subtopic, setSubtopic] = useState("");
  const [difficulty, setDifficulty] = useState<"Fácil" | "Media" | "Difícil">("Media");
  const [tagsInput, setTagsInput] = useState("");
  const [blocks, setBlocks] = useState<BloqueContenido[]>([
    { id: "blk-init", tipo: "text", texto: "" },
  ]);
  const [explanation, setExplanation] = useState("");
  const [options, setOptions] = useState<Opcion[]>(DEFAULT_OPTIONS);
  const [optionLayout, setOptionLayout] = useState<DisposicionOpciones>("grid-2");
  const [requireJustification, setRequireJustification] = useState(false);
  const [matchingPairs, setMatchingPairs] = useState<ParEmparejamiento[]>(DEFAULT_PAIRS);
  const [matchingDistractors, setMatchingDistractors] = useState<string[]>([]);
  const [orderingItems, setOrderingItems] = useState<ElementoOrdenamiento[]>(DEFAULT_ORDERING);
  const [numericAnswer, setNumericAnswer] = useState("");
  const [numericUnit, setNumericUnit] = useState("");
  const [numericTolerance, setNumericTolerance] = useState("");
  const [openResponseHeight, setOpenResponseHeight] = useState<number>(3.5);
  const [openSubtype, setOpenSubtype] = useState<SubtipoAbierta>("step_by_step");
  const [stimulusTitle, setStimulusTitle] = useState("Con base en la siguiente información, responda:");
  const [stimulusRangeNote, setStimulusRangeNote] = useState("Preguntas siguientes");
  const [mathTarget, setMathTarget] = useState<{ kind: "explanation" | "option"; optIndex?: number } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (questionToEdit) {
      const m = ensureQuestionBlocks(questionToEdit);
      setModality(m.modalidad);
      setType(m.tipo);
      setCourse(m.curso || "Física 10°");
      setTopic(m.tema || "");
      setSubtopic(m.subtema || "");
      setDifficulty(m.dificultad || "Media");
      setTagsInput(m.etiquetas?.join(", ") || "");
      setBlocks(
        m.bloques.length > 0 ? m.bloques : [{ id: `blk-${Date.now()}`, tipo: "text", texto: "" }]
      );
      setExplanation(m.explicacion || "");
      setOptionLayout(m.disposicionOpciones || "grid-2");
      setRequireJustification(!!m.requiereJustificacion);
      setOpenResponseHeight(m.altoRespuestaAbierta || 3.5);
      setOpenSubtype(m.subtipoAbierta || "step_by_step");
      setNumericAnswer(m.respuestaNumerica || "");
      setNumericUnit(m.unidadNumerica || "");
      setNumericTolerance(m.toleranciaNumerica || "");
      setStimulusTitle(m.tituloEstimulo || "Con base en la siguiente información, responda:");
      setStimulusRangeNote(m.notaRangoEstimulo || "Preguntas siguientes");
      setMatchingPairs(
        m.paresEmparejamiento?.length ? m.paresEmparejamiento : DEFAULT_PAIRS.map((p) => ({ ...p }))
      );
      setMatchingDistractors(m.distractoresEmparejamiento || []);
      setOrderingItems(
        m.elementosOrdenamiento?.length ? m.elementosOrdenamiento : DEFAULT_ORDERING.map((o) => ({ ...o }))
      );
      setOptions(m.opciones?.length ? m.opciones : DEFAULT_OPTIONS.map((o) => ({ ...o })));
    } else {
      setModality("printable");
      setType("multiple_choice");
      setCourse("Física 10°");
      setTopic("");
      setSubtopic("");
      setDifficulty("Media");
      setTagsInput("");
      setBlocks([{ id: `blk-${Date.now()}`, tipo: "text", texto: "" }]);
      setExplanation("");
      setOptionLayout("grid-2");
      setRequireJustification(false);
      setOpenResponseHeight(3.5);
      setOpenSubtype("step_by_step");
      setNumericAnswer("");
      setNumericUnit("");
      setNumericTolerance("");
      setStimulusTitle("Con base en la siguiente información, responda:");
      setStimulusRangeNote("Preguntas siguientes");
      setMatchingPairs(DEFAULT_PAIRS.map((p) => ({ ...p })));
      setMatchingDistractors([]);
      setOrderingItems(DEFAULT_ORDERING.map((o) => ({ ...o })));
      setOptions(DEFAULT_OPTIONS.map((o) => ({ ...o })));
    }
    setNotice(null);
  }, [questionToEdit, isOpen]);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  const handleSelectModality = (newMod: ModalidadPregunta) => {
    setModality(newMod);
    if (newMod === "printable") {
      if (type === "video_quiz") setType("multiple_choice");
      if (blocks.some((b) => b.tipo === "video")) {
        setBlocks((prev) => prev.filter((b) => b.tipo !== "video"));
        showNotice("Se quitaron los bloques de video porque no son compatibles con examen impreso.");
      }
    }
  };

  const handleSelectType = (newType: TipoPregunta) => {
    setType(newType);
    if (newType === "video_quiz") setModality("digital");
    if (newType === "true_false") {
      const isTF =
        options.length === 2 && options[0].texto === "Verdadero" && options[1].texto === "Falso";
      if (!isTF) {
        setOptions([
          { id: "v", texto: "Verdadero", esCorrecta: true },
          { id: "f", texto: "Falso", esCorrecta: false },
        ]);
        setOptionLayout("horizontal");
      }
    } else if (
      (newType === "multiple_choice" || newType === "multiple_response") &&
      options.length === 2 &&
      options[0].texto === "Verdadero"
    ) {
      setOptions(DEFAULT_OPTIONS.map((o) => ({ ...o })));
      setOptionLayout("grid-2");
    }
  };

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const hasContent = blocks.some(
      (b) =>
        (b.tipo === "text" && b.texto.trim()) ||
        (b.tipo === "math" && b.latex.trim()) ||
        b.tipo === "image" ||
        b.tipo === "table" ||
        b.tipo === "video"
    );
    if (!hasContent && type !== "stimulus") {
      showNotice("Añade al menos un bloque de texto, fórmula, imagen o video.");
      return;
    }

    const tags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const hasVideoBlock = blocks.some((b) => b.tipo === "video");
    const finalModality: ModalidadPregunta =
      type === "video_quiz" || hasVideoBlock ? "digital" : modality;
    const cleanPairs = matchingPairs.filter((p) => p.izquierda.trim() || p.derecha.trim());
    const cleanDistractors = matchingDistractors.map((d) => d.trim()).filter(Boolean);
    const isChoiceType =
      type === "multiple_choice" || type === "multiple_response" || type === "true_false";

    const tempQuestion: Pregunta = {
      id: questionToEdit?.id || `q-${Date.now()}`,
      modalidad: finalModality,
      tipo: type,
      curso: course.trim() || "General",
      tema: topic.trim() || (type === "stimulus" ? "Contexto" : "General"),
      subtema: subtopic.trim() || undefined,
      dificultad: difficulty,
      etiquetas: tags,
      bloques: blocks,
      opciones: isChoiceType ? options : [],
      disposicionOpciones: isChoiceType ? optionLayout : undefined,
      requiereJustificacion: type === "true_false" ? requireJustification : undefined,
      paresEmparejamiento: type === "matching" ? cleanPairs : undefined,
      distractoresEmparejamiento: type === "matching" ? cleanDistractors : undefined,
      ordenDerechaEmparejamiento:
        type === "matching"
          ? construirOrdenEmparejamientoMezclado(cleanPairs, cleanDistractors)
          : undefined,
      elementosOrdenamiento:
        type === "ordering" ? orderingItems.filter((o) => o.texto.trim()) : undefined,
      respuestaNumerica: type === "numeric" ? numericAnswer.trim() : undefined,
      unidadNumerica: type === "numeric" ? numericUnit.trim() || undefined : undefined,
      toleranciaNumerica: type === "numeric" ? numericTolerance.trim() || undefined : undefined,
      altoRespuestaAbierta: type === "open" ? openResponseHeight : undefined,
      subtipoAbierta: type === "open" ? openSubtype : undefined,
      tituloEstimulo: type === "stimulus" ? stimulusTitle.trim() : undefined,
      notaRangoEstimulo: type === "stimulus" ? stimulusRangeNote.trim() : undefined,
      explicacion: explanation.trim() || undefined,
      creadoEn: questionToEdit?.creadoEn || new Date().toISOString(),
    };

    tempQuestion.enunciado = getQuestionPlainText(tempQuestion) || stimulusTitle;
    onSave(tempQuestion);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900 flex flex-col overflow-hidden animate-in fade-in duration-150">
      <header className="h-14 shrink-0 bg-slate-950 border-b border-slate-750 px-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-sky-600/20 border border-sky-500/40 text-sky-400 flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-100">
              {questionToEdit ? "Editar Pregunta" : "Estudio Visual de Preguntas"}
            </h2>
            <p className="text-[11px] text-slate-400">
              {modality === "printable" ? "Físico / Imprimible" : "Digital / Interactivo"} &bull;{" "}
              {ETIQUETAS_TIPO_PREGUNTA[type]}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {notice && (
            <span className="text-xs px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 font-medium">
              {notice}
            </span>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-750 border border-slate-700 rounded-lg transition-colors"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="flex items-center gap-1.5 px-5 py-1.5 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 rounded-lg shadow-sm transition-all active:scale-95"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{questionToEdit ? "Guardar Cambios" : "Guardar Pregunta"}</span>
          </button>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        <StudioFormPanel
          modality={modality}
          onSelectModality={handleSelectModality}
          type={type}
          onSelectType={handleSelectType}
          course={course}
          onCourseChange={setCourse}
          topic={topic}
          onTopicChange={setTopic}
          subtopic={subtopic}
          onSubtopicChange={setSubtopic}
          difficulty={difficulty}
          onDifficultyChange={setDifficulty}
          tagsInput={tagsInput}
          onTagsInputChange={setTagsInput}
          stimulusTitle={stimulusTitle}
          onStimulusTitleChange={setStimulusTitle}
          stimulusRangeNote={stimulusRangeNote}
          onStimulusRangeNoteChange={setStimulusRangeNote}
          blocks={blocks}
          onBlocksChange={setBlocks}
          options={options}
          onOptionsChange={setOptions}
          optionLayout={optionLayout}
          onOptionLayoutChange={setOptionLayout}
          requireJustification={requireJustification}
          onRequireJustificationChange={setRequireJustification}
          matchingPairs={matchingPairs}
          onMatchingPairsChange={setMatchingPairs}
          matchingDistractors={matchingDistractors}
          onMatchingDistractorsChange={setMatchingDistractors}
          orderingItems={orderingItems}
          onOrderingItemsChange={setOrderingItems}
          numericAnswer={numericAnswer}
          onNumericAnswerChange={setNumericAnswer}
          numericUnit={numericUnit}
          onNumericUnitChange={setNumericUnit}
          numericTolerance={numericTolerance}
          onNumericToleranceChange={setNumericTolerance}
          openSubtype={openSubtype}
          onOpenSubtypeChange={setOpenSubtype}
          openResponseHeight={openResponseHeight}
          onOpenResponseHeightChange={setOpenResponseHeight}
          explanation={explanation}
          onExplanationChange={setExplanation}
          onOpenMathForOption={(optIndex) => setMathTarget({ kind: "option", optIndex })}
          onOpenMathForExplanation={() => setMathTarget({ kind: "explanation" })}
          onNotice={showNotice}
          onSubmit={handleSubmit}
        />

        <StudioVistaPrevia
          modality={modality}
          type={type}
          stimulusTitle={stimulusTitle}
          stimulusRangeNote={stimulusRangeNote}
          blocks={blocks}
          options={options}
          optionLayout={optionLayout}
          requireJustification={requireJustification}
          matchingPairs={matchingPairs}
          matchingDistractors={matchingDistractors}
          orderingItems={orderingItems}
          numericAnswer={numericAnswer}
          numericUnit={numericUnit}
          openResponseHeight={openResponseHeight}
          explanation={explanation}
        />
      </div>

      <MathBuilderModal
        isOpen={mathTarget !== null}
        onClose={() => setMathTarget(null)}
        onInsert={(wrapped) => {
          if (!mathTarget) return;
          if (mathTarget.kind === "explanation") {
            setExplanation((prev) => (prev ? `${prev} ${wrapped}` : wrapped));
          } else if (mathTarget.kind === "option" && mathTarget.optIndex !== undefined) {
            const idx = mathTarget.optIndex;
            setOptions((prev) =>
              prev.map((o, i) =>
                i === idx ? { ...o, texto: o.texto ? `${o.texto} ${wrapped}` : wrapped } : o
              )
            );
          }
        }}
      />
    </div>
  );
};
