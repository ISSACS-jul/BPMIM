import React, { useState, useEffect, useRef } from "react";
import {
  Question,
  QuestionModality,
  Option,
  QuestionType,
  OptionLayout,
  MatchingPair,
  OrderingItem,
  OpenSubtype,
  ContentBlock,
  QUESTION_TYPE_LABELS,
} from "../types/quiz";
import {
  ensureQuestionBlocks,
  getQuestionPlainText,
  renderInlineRichText,
} from "../services/blockRenderer";
import { processAndSaveImage } from "../utils/clipboardImage";
import { getImageSync } from "../utils/imageStore";
import { buildShuffledMatchingOrder } from "../services/matchingHelper";
import { MathBuilderModal } from "./MathBuilderModal";
import { BlockEditor } from "./BlockEditor";
import { BlocksView } from "./BlocksView";
import {
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  Image as ImageIcon,
  CheckSquare,
  Square,
  Sigma,
  Video,
  Link2,
  ListOrdered,
  Hash,
  Type,
  Columns,
  Rows,
  LayoutGrid,
  ChevronUp,
  ChevronDown,
  Layers,
  Save,
  Eye,
  Sparkles,
  Check,
  Printer,
  Globe,
} from "lucide-react";

interface QuestionStudioProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (question: Question) => void;
  questionToEdit?: Question | null;
}

const TYPE_OPTIONS: {
  type: QuestionType;
  label: string;
  shortDesc: string;
  icon: React.ReactNode;
  digitalOnly?: boolean;
}[] = [
  {
    type: "multiple_choice",
    label: "Opción Múltiple",
    shortDesc: "Única respuesta (A, B, C, D)",
    icon: <CheckSquare className="w-4 h-4" />,
  },
  {
    type: "multiple_response",
    label: "Múltiple Respuesta",
    shortDesc: "Varias opciones correctas",
    icon: <CheckCircle2 className="w-4 h-4" />,
  },
  {
    type: "true_false",
    label: "Verdadero / Falso",
    shortDesc: "Con justificación opcional",
    icon: <Check className="w-4 h-4" />,
  },
  {
    type: "matching",
    label: "Emparejamiento",
    shortDesc: "Conectar dos columnas",
    icon: <Link2 className="w-4 h-4" />,
  },
  {
    type: "ordering",
    label: "Ordenamiento",
    shortDesc: "Secuencia lógica de pasos",
    icon: <ListOrdered className="w-4 h-4" />,
  },
  {
    type: "fill_blanks",
    label: "Completar Espacios",
    shortDesc: "Huecos en texto o tablas",
    icon: <Type className="w-4 h-4" />,
  },
  {
    type: "numeric",
    label: "Respuesta Numérica",
    shortDesc: "Valor exacto y unidad",
    icon: <Hash className="w-4 h-4" />,
  },
  {
    type: "open",
    label: "Abierta / Desarrollo",
    shortDesc: "Procedimiento, análisis o ensayo",
    icon: <Square className="w-4 h-4" />,
  },
  {
    type: "stimulus",
    label: "Estímulo Compartido",
    shortDesc: "Imagen/texto para varias preguntas",
    icon: <Layers className="w-4 h-4" />,
  },
  {
    type: "video_quiz",
    label: "Video Interactivo",
    shortDesc: "Pausas con preguntas (Solo Digital)",
    icon: <Video className="w-4 h-4" />,
    digitalOnly: true,
  },
];

export const QuestionStudio: React.FC<QuestionStudioProps> = ({
  isOpen,
  onClose,
  onSave,
  questionToEdit,
}) => {
  const [modality, setModality] = useState<QuestionModality>("printable");
  const [type, setType] = useState<QuestionType>("multiple_choice");
  const [course, setCourse] = useState("Física 10°");
  const [topic, setTopic] = useState("");
  const [subtopic, setSubtopic] = useState("");
  const [difficulty, setDifficulty] = useState<"Fácil" | "Media" | "Difícil">("Media");
  const [tagsInput, setTagsInput] = useState("");

  // Bloques visuales estructurados del enunciado
  const [blocks, setBlocks] = useState<ContentBlock[]>([
    { id: "blk-init", type: "text", text: "" },
  ]);
  const [explanation, setExplanation] = useState("");

  // Opciones (multiple_choice, multiple_response, true_false)
  const [options, setOptions] = useState<Option[]>([
    { id: "a", text: "", isCorrect: true },
    { id: "b", text: "", isCorrect: false },
    { id: "c", text: "", isCorrect: false },
    { id: "d", text: "", isCorrect: false },
  ]);
  const [optionLayout, setOptionLayout] = useState<OptionLayout>("grid-2");
  const [requireJustification, setRequireJustification] = useState(false);

  // Emparejamiento
  const [matchingPairs, setMatchingPairs] = useState<MatchingPair[]>([
    { id: "m1", left: "", right: "" },
    { id: "m2", left: "", right: "" },
    { id: "m3", left: "", right: "" },
  ]);
  const [matchingDistractors, setMatchingDistractors] = useState<string[]>([]);

  // Ordenamiento
  const [orderingItems, setOrderingItems] = useState<OrderingItem[]>([
    { id: "o1", text: "" },
    { id: "o2", text: "" },
    { id: "o3", text: "" },
  ]);

  // Numérica
  const [numericAnswer, setNumericAnswer] = useState("");
  const [numericUnit, setNumericUnit] = useState("");
  const [numericTolerance, setNumericTolerance] = useState("");

  // Abierta
  const [openResponseHeight, setOpenResponseHeight] = useState<number>(3.5);
  const [openSubtype, setOpenSubtype] = useState<OpenSubtype>("step_by_step");

  // Estímulo compartido
  const [stimulusTitle, setStimulusTitle] = useState("Con base en la siguiente información, responda:");
  const [stimulusRangeNote, setStimulusRangeNote] = useState("Preguntas siguientes");

  // Modales auxiliares
  const [mathTarget, setMathTarget] = useState<{ kind: "explanation" | "option"; optIndex?: number } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const optionFileRefs = useRef<Record<number, HTMLInputElement | null>>({});

  useEffect(() => {
    if (!isOpen) return;
    if (questionToEdit) {
      const migrated = ensureQuestionBlocks(questionToEdit);
      setModality(migrated.modality);
      setType(migrated.type);
      setCourse(migrated.course || "Física 10°");
      setTopic(migrated.topic || "");
      setSubtopic(migrated.subtopic || "");
      setDifficulty(migrated.difficulty || "Media");
      setTagsInput(migrated.tags?.join(", ") || "");
      setBlocks(
        migrated.blocks.length > 0
          ? migrated.blocks
          : [{ id: `blk-${Date.now()}`, type: "text", text: "" }]
      );
      setExplanation(migrated.explanation || "");
      setOptionLayout(migrated.optionLayout || "grid-2");
      setRequireJustification(!!migrated.requireJustification);
      setOpenResponseHeight(migrated.openResponseHeight || 3.5);
      setOpenSubtype(migrated.openSubtype || "step_by_step");
      setNumericAnswer(migrated.numericAnswer || "");
      setNumericUnit(migrated.numericUnit || "");
      setNumericTolerance(migrated.numericTolerance || "");
      setStimulusTitle(migrated.stimulusTitle || "Con base en la siguiente información, responda:");
      setStimulusRangeNote(migrated.stimulusRangeNote || "Preguntas siguientes");
      setMatchingPairs(
        migrated.matchingPairs?.length
          ? migrated.matchingPairs
          : [
              { id: "m1", left: "", right: "" },
              { id: "m2", left: "", right: "" },
              { id: "m3", left: "", right: "" },
            ]
      );
      setMatchingDistractors(migrated.matchingDistractors || []);
      setOrderingItems(
        migrated.orderingItems?.length
          ? migrated.orderingItems
          : [
              { id: "o1", text: "" },
              { id: "o2", text: "" },
              { id: "o3", text: "" },
            ]
      );
      setOptions(
        migrated.options?.length
          ? migrated.options
          : [
              { id: "a", text: "", isCorrect: true },
              { id: "b", text: "", isCorrect: false },
              { id: "c", text: "", isCorrect: false },
              { id: "d", text: "", isCorrect: false },
            ]
      );
    } else {
      setModality("printable");
      setType("multiple_choice");
      setCourse("Física 10°");
      setTopic("");
      setSubtopic("");
      setDifficulty("Media");
      setTagsInput("");
      setBlocks([{ id: `blk-${Date.now()}`, type: "text", text: "" }]);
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
      setMatchingPairs([
        { id: "m1", left: "", right: "" },
        { id: "m2", left: "", right: "" },
        { id: "m3", left: "", right: "" },
      ]);
      setMatchingDistractors([]);
      setOrderingItems([
        { id: "o1", text: "" },
        { id: "o2", text: "" },
        { id: "o3", text: "" },
      ]);
      setOptions([
        { id: "a", text: "", isCorrect: true },
        { id: "b", text: "", isCorrect: false },
        { id: "c", text: "", isCorrect: false },
        { id: "d", text: "", isCorrect: false },
      ]);
    }
    setNotice(null);
  }, [questionToEdit, isOpen]);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  const handleSelectModality = (newMod: QuestionModality) => {
    setModality(newMod);
    if (newMod === "printable") {
      if (type === "video_quiz") setType("multiple_choice");
      // Quitar bloques de video si pasa a Físico/Imprimible
      if (blocks.some((b) => b.type === "video")) {
        setBlocks((prev) => prev.filter((b) => b.type !== "video"));
        showNotice("Se quitaron los bloques de video porque no son compatibles con examen impreso.");
      }
    }
  };

  const handleSelectType = (newType: QuestionType) => {
    setType(newType);
    if (newType === "video_quiz") {
      setModality("digital");
    }
    if (newType === "true_false") {
      const isTF =
        options.length === 2 &&
        options[0].text === "Verdadero" &&
        options[1].text === "Falso";
      if (!isTF) {
        setOptions([
          { id: "v", text: "Verdadero", isCorrect: true },
          { id: "f", text: "Falso", isCorrect: false },
        ]);
        setOptionLayout("horizontal");
      }
    } else if (
      (newType === "multiple_choice" || newType === "multiple_response") &&
      options.length === 2 &&
      options[0].text === "Verdadero"
    ) {
      setOptions([
        { id: "a", text: "", isCorrect: true },
        { id: "b", text: "", isCorrect: false },
        { id: "c", text: "", isCorrect: false },
        { id: "d", text: "", isCorrect: false },
      ]);
      setOptionLayout("grid-2");
    }
  };

  // Opciones
  const handleOptionChange = (index: number, text: string) => {
    setOptions((prev) => prev.map((o, i) => (i === index ? { ...o, text } : o)));
  };

  const handleToggleOptionCorrect = (index: number) => {
    if (type === "multiple_response") {
      setOptions((prev) =>
        prev.map((o, i) => (i === index ? { ...o, isCorrect: !o.isCorrect } : o))
      );
    } else {
      setOptions((prev) => prev.map((o, i) => ({ ...o, isCorrect: i === index })));
    }
  };

  const handleOptionImageUpload = async (index: number, file: File) => {
    const { path } = await processAndSaveImage(file, undefined, 100);
    if (path) {
      setOptions((prev) =>
        prev.map((o, i) => (i === index ? { ...o, image: path, imageWidth: 80 } : o))
      );
      showNotice(`Imagen añadida a la opción ${String.fromCharCode(65 + index)}.`);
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

  const moveOrderingItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= orderingItems.length) return;
    setOrderingItems((prev) => {
      const copy = [...prev];
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return copy;
    });
  };

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const hasContent = blocks.some(
      (b) =>
        (b.type === "text" && b.text.trim()) ||
        (b.type === "math" && b.latex.trim()) ||
        b.type === "image" ||
        b.type === "table" ||
        b.type === "video"
    );
    if (!hasContent && type !== "stimulus") {
      showNotice("Añade al menos un bloque de texto, fórmula, imagen o video.");
      return;
    }

    const tags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const hasVideoBlock = blocks.some((b) => b.type === "video");
    const finalModality: QuestionModality =
      type === "video_quiz" || hasVideoBlock ? "digital" : modality;

    const cleanPairs = matchingPairs.filter((p) => p.left.trim() || p.right.trim());
    const cleanDistractors = matchingDistractors.map((d) => d.trim()).filter(Boolean);

    const tempQuestion: Question = {
      id: questionToEdit?.id || `q-${Date.now()}`,
      modality: finalModality,
      type,
      course: course.trim() || "General",
      topic: topic.trim() || (type === "stimulus" ? "Contexto" : "General"),
      subtopic: subtopic.trim() || undefined,
      difficulty,
      tags,
      blocks,
      options:
        type === "multiple_choice" || type === "multiple_response" || type === "true_false"
          ? options
          : [],
      optionLayout:
        type === "multiple_choice" || type === "multiple_response" || type === "true_false"
          ? optionLayout
          : undefined,
      requireJustification: type === "true_false" ? requireJustification : undefined,
      matchingPairs: type === "matching" ? cleanPairs : undefined,
      matchingDistractors: type === "matching" ? cleanDistractors : undefined,
      matchingRightOrder:
        type === "matching"
          ? buildShuffledMatchingOrder(cleanPairs, cleanDistractors)
          : undefined,
      orderingItems:
        type === "ordering" ? orderingItems.filter((o) => o.text.trim()) : undefined,
      numericAnswer: type === "numeric" ? numericAnswer.trim() : undefined,
      numericUnit: type === "numeric" ? numericUnit.trim() || undefined : undefined,
      numericTolerance: type === "numeric" ? numericTolerance.trim() || undefined : undefined,
      openResponseHeight: type === "open" ? openResponseHeight : undefined,
      openSubtype: type === "open" ? openSubtype : undefined,
      stimulusTitle: type === "stimulus" ? stimulusTitle.trim() : undefined,
      stimulusRangeNote: type === "stimulus" ? stimulusRangeNote.trim() : undefined,
      explanation: explanation.trim() || undefined,
      createdAt: questionToEdit?.createdAt || new Date().toISOString(),
    };

    tempQuestion.prompt = getQuestionPlainText(tempQuestion) || stimulusTitle;

    onSave(tempQuestion);
    onClose();
  };

  const optionLabels = ["A", "B", "C", "D", "E", "F"];
  const layoutGridClass =
    optionLayout === "horizontal"
      ? "grid grid-cols-2 sm:grid-cols-4 gap-2"
      : optionLayout === "vertical"
      ? "flex flex-col gap-2"
      : "grid grid-cols-1 sm:grid-cols-2 gap-2";

  return (
    <div className="fixed inset-0 z-50 bg-slate-900 flex flex-col overflow-hidden animate-in fade-in duration-150">
      {/* ── Barra Superior del Estudio ── */}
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
              {QUESTION_TYPE_LABELS[type]}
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

      {/* ── Contenido Dividido ── */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* PANEL IZQUIERDO: Editor Visual por Bloques */}
        <form
          onSubmit={handleSubmit}
          className="w-full lg:w-[56%] h-full overflow-y-auto p-5 space-y-5 border-b lg:border-b-0 lg:border-r border-slate-750 bg-slate-900"
        >
          {/* 1. Modalidad y Tipo de Pregunta */}
          <section className="bg-slate-850 border border-slate-750 rounded-2xl p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                1. Modalidad & Tipo de Pregunta
              </label>

              {/* Selector Físico vs Digital */}
              <div className="flex items-center gap-1 bg-slate-900 border border-slate-750 rounded-lg p-1 text-[11px]">
                <button
                  type="button"
                  onClick={() => handleSelectModality("printable")}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md font-semibold transition-colors ${
                    modality === "printable"
                      ? "bg-sky-600 text-white"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <Printer className="w-3 h-3" />
                  <span>Físico (Imprimible)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectModality("digital")}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md font-semibold transition-colors ${
                    modality === "digital"
                      ? "bg-indigo-600 text-white"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <Globe className="w-3 h-3" />
                  <span>Digital (Interactivo)</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {TYPE_OPTIONS.filter((t) => modality === "digital" || !t.digitalOnly).map((t) => {
                const active = type === t.type;
                return (
                  <button
                    key={t.type}
                    type="button"
                    onClick={() => handleSelectType(t.type)}
                    className={`p-2.5 rounded-xl border text-left transition-all flex items-start gap-2.5 ${
                      active
                        ? "bg-sky-500/15 border-sky-500 ring-1 ring-sky-500/40 text-sky-300"
                        : "bg-slate-900/70 border-slate-750 text-slate-300 hover:border-slate-600 hover:bg-slate-800"
                    }`}
                  >
                    <div className={`mt-0.5 shrink-0 ${active ? "text-sky-400" : "text-slate-400"}`}>
                      {t.icon}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate">{t.label}</div>
                      <div className="text-[10px] text-slate-400 leading-tight mt-0.5">
                        {t.shortDesc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Clasificación */}
          <section className="bg-slate-850 border border-slate-750 rounded-2xl p-4 space-y-3">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
              2. Clasificación en el Banco
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Curso / Materia</label>
                <input
                  type="text"
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  className="w-full rounded-lg px-2.5 py-1.5 bg-slate-900 border border-slate-700 text-slate-100"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Tema</label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Ej: Cinemática"
                  className="w-full rounded-lg px-2.5 py-1.5 bg-slate-900 border border-slate-700 text-slate-100"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Subtema</label>
                <input
                  type="text"
                  value={subtopic}
                  onChange={(e) => setSubtopic(e.target.value)}
                  placeholder="Opcional"
                  className="w-full rounded-lg px-2.5 py-1.5 bg-slate-900 border border-slate-700 text-slate-100"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Dificultad</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as any)}
                  className="w-full rounded-lg px-2.5 py-1.5 bg-slate-900 border border-slate-700 text-slate-100"
                >
                  <option value="Fácil">Fácil</option>
                  <option value="Media">Media</option>
                  <option value="Difícil">Difícil</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-slate-400 text-xs block mb-1">Etiquetas (separadas por coma)</label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="ej: vectores, gráfica, saber-11"
                className="w-full rounded-lg px-2.5 py-1.5 text-xs bg-slate-900 border border-slate-700 text-slate-100"
              />
            </div>
          </section>

          {/* Estímulo compartido */}
          {type === "stimulus" && (
            <section className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 space-y-3">
              <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
                <Layers className="w-4 h-4" />
                <span>Estímulo / Contexto Compartido</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="text-slate-300 block mb-1">Encabezado del grupo:</label>
                  <input
                    type="text"
                    value={stimulusTitle}
                    onChange={(e) => setStimulusTitle(e.target.value)}
                    className="w-full rounded-lg px-2.5 py-1.5 bg-slate-900 border border-slate-700 text-slate-100"
                  />
                </div>
                <div>
                  <label className="text-slate-300 block mb-1">Rango / Nota (ej. Preguntas 2 a 6):</label>
                  <input
                    type="text"
                    value={stimulusRangeNote}
                    onChange={(e) => setStimulusRangeNote(e.target.value)}
                    className="w-full rounded-lg px-2.5 py-1.5 bg-slate-900 border border-slate-700 text-slate-100"
                  />
                </div>
              </div>
            </section>
          )}

          {/* 3. Constructor Visual por Bloques (Sin Markdown/LaTeX crudo) */}
          <section className="bg-slate-850 border border-slate-750 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                3. Contenido Visual (Bloques sin código)
              </label>
              <span className="text-[11px] text-slate-400">
                Organiza texto, ecuaciones, imágenes o tablas como bloques
              </span>
            </div>

            <BlockEditor
              blocks={blocks}
              onChange={setBlocks}
              modality={modality}
              questionType={type}
              onNotice={showNotice}
            />
          </section>

          {/* 4. Editor de Respuestas según el Tipo */}
          {(type === "multiple_choice" || type === "multiple_response" || type === "true_false") && (
            <section className="bg-slate-850 border border-slate-750 rounded-2xl p-4 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  4. Opciones de Respuesta & Distribución
                </label>

                <div className="flex items-center gap-1 bg-slate-900 border border-slate-750 rounded-lg p-1 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setOptionLayout("grid-2")}
                    className={`flex items-center gap-1 px-2 py-1 rounded-md font-medium ${
                      optionLayout === "grid-2" ? "bg-sky-600 text-white" : "text-slate-400"
                    }`}
                  >
                    <LayoutGrid className="w-3 h-3" /> 2 Cols
                  </button>
                  <button
                    type="button"
                    onClick={() => setOptionLayout("vertical")}
                    className={`flex items-center gap-1 px-2 py-1 rounded-md font-medium ${
                      optionLayout === "vertical" ? "bg-sky-600 text-white" : "text-slate-400"
                    }`}
                  >
                    <Rows className="w-3 h-3" /> Vertical
                  </button>
                  <button
                    type="button"
                    onClick={() => setOptionLayout("horizontal")}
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
                    onChange={(e) => setRequireJustification(e.target.checked)}
                    className="rounded border-slate-600 bg-slate-800 text-sky-500"
                  />
                  <span>Incluir espacio para que el estudiante justifique su respuesta</span>
                </label>
              )}

              <div className="space-y-2.5">
                {options.map((opt, idx) => {
                  const optImgSrc = opt.image
                    ? opt.image.startsWith("imagenes/") || opt.image.startsWith("images/")
                      ? getImageSync(opt.image) || opt.image
                      : opt.image
                    : null;

                  return (
                    <div
                      key={opt.id || idx}
                      className={`p-2.5 rounded-xl border space-y-2 ${
                        opt.isCorrect
                          ? "bg-emerald-950/20 border-emerald-600/50"
                          : "bg-slate-900/80 border-slate-750"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleOptionCorrect(idx)}
                          className={`shrink-0 ${
                            opt.isCorrect ? "text-emerald-400" : "text-slate-500 hover:text-slate-300"
                          }`}
                        >
                          {opt.isCorrect ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                        </button>

                        <span className="text-xs font-bold text-slate-400 w-5 font-mono">
                          {optionLabels[idx]}.
                        </span>

                        <input
                          type="text"
                          value={opt.text}
                          onChange={(e) => handleOptionChange(idx, e.target.value)}
                          onPaste={(e) => handleOptionPaste(idx, e)}
                          placeholder={`Opción ${optionLabels[idx]}...`}
                          className="flex-1 rounded-lg px-2.5 py-1.5 text-xs bg-slate-900 border border-slate-700 text-slate-100"
                        />

                        <button
                          type="button"
                          onClick={() => setMathTarget({ kind: "option", optIndex: idx })}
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
                            onClick={() => setOptions((prev) => prev.filter((_, i) => i !== idx))}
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
                            alt={`Opción ${optionLabels[idx]}`}
                            className="w-14 h-14 object-contain rounded-lg bg-slate-950 border border-slate-700"
                          />
                          <div className="flex items-center gap-1.5 text-[10px]">
                            {[40, 60, 80, 100].map((w) => (
                              <button
                                key={w}
                                type="button"
                                onClick={() =>
                                  setOptions((prev) =>
                                    prev.map((o, i) => (i === idx ? { ...o, imageWidth: w } : o))
                                  )
                                }
                                className={`px-1.5 py-0.5 rounded font-semibold ${
                                  (opt.imageWidth || 80) === w ? "bg-sky-600 text-white" : "bg-slate-800 text-slate-400"
                                }`}
                              >
                                {w}%
                              </button>
                            ))}
                            <button
                              type="button"
                              onClick={() =>
                                setOptions((prev) =>
                                  prev.map((o, i) => (i === idx ? { ...o, image: undefined } : o))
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
                    setOptions((prev) => [
                      ...prev,
                      { id: String.fromCharCode(97 + prev.length), text: "", isCorrect: false },
                    ])
                  }
                  className="flex items-center gap-1.5 text-xs font-semibold text-sky-400 hover:text-sky-300"
                >
                  <Plus className="w-3.5 h-3.5" /> Añadir opción
                </button>
              )}
            </section>
          )}

          {/* Emparejamiento */}
          {type === "matching" && (
            <section className="bg-slate-850 border border-slate-750 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  4. Pares para Conectar (Columna A ↔ Columna B)
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setMatchingPairs((prev) => [...prev, { id: `m-${Date.now()}`, left: "", right: "" }])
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
                      value={pair.left}
                      onChange={(e) =>
                        setMatchingPairs((prev) =>
                          prev.map((p, i) => (i === idx ? { ...p, left: e.target.value } : p))
                        )
                      }
                      placeholder="Concepto / Premisa"
                      className="flex-1 rounded-lg px-2.5 py-1.5 bg-slate-900 border border-slate-700 text-slate-100"
                    />
                    <span className="text-sky-400 font-bold">↔</span>
                    <input
                      type="text"
                      value={pair.right}
                      onChange={(e) =>
                        setMatchingPairs((prev) =>
                          prev.map((p, i) => (i === idx ? { ...p, right: e.target.value } : p))
                        )
                      }
                      placeholder="Respuesta correcta"
                      className="flex-1 rounded-lg px-2.5 py-1.5 bg-slate-900 border border-slate-700 text-slate-100"
                    />
                    {matchingPairs.length > 2 && (
                      <button
                        type="button"
                        onClick={() => setMatchingPairs((prev) => prev.filter((_, i) => i !== idx))}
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
                    onClick={() => setMatchingDistractors((prev) => [...prev, ""])}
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
                        setMatchingDistractors((prev) =>
                          prev.map((d, i) => (i === idx ? e.target.value : d))
                        )
                      }
                      placeholder={`Distractor ${idx + 1}`}
                      className="flex-1 rounded-lg px-2.5 py-1.5 bg-slate-900 border border-slate-700 text-slate-100"
                    />
                    <button
                      type="button"
                      onClick={() => setMatchingDistractors((prev) => prev.filter((_, i) => i !== idx))}
                      className="p-1 text-slate-400 hover:text-rose-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Ordenamiento */}
          {type === "ordering" && (
            <section className="bg-slate-850 border border-slate-750 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  4. Pasos en el Orden Correcto
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setOrderingItems((prev) => [...prev, { id: `o-${Date.now()}`, text: "" }])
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
                      value={item.text}
                      onChange={(e) =>
                        setOrderingItems((prev) =>
                          prev.map((o, i) => (i === idx ? { ...o, text: e.target.value } : o))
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
                        onClick={() => setOrderingItems((prev) => prev.filter((_, i) => i !== idx))}
                        className="p-1 text-slate-400 hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Numérica */}
          {type === "numeric" && (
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
                    onChange={(e) => setNumericAnswer(e.target.value)}
                    placeholder="Ej: 9.81"
                    className="w-full rounded-lg px-2.5 py-1.5 bg-slate-900 border border-slate-700 text-slate-100 font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Unidad (opcional):</label>
                  <input
                    type="text"
                    value={numericUnit}
                    onChange={(e) => setNumericUnit(e.target.value)}
                    placeholder="Ej: m/s²"
                    className="w-full rounded-lg px-2.5 py-1.5 bg-slate-900 border border-slate-700 text-slate-100"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Tolerancia:</label>
                  <input
                    type="text"
                    value={numericTolerance}
                    onChange={(e) => setNumericTolerance(e.target.value)}
                    placeholder="Ej: ± 0.05"
                    className="w-full rounded-lg px-2.5 py-1.5 bg-slate-900 border border-slate-700 text-slate-100"
                  />
                </div>
              </div>
            </section>
          )}

          {/* Abierta */}
          {type === "open" && (
            <section className="bg-slate-850 border border-slate-750 rounded-2xl p-4 space-y-3">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                4. Configuración de Respuesta Abierta
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="text-slate-400 block mb-1">Enfoque:</label>
                  <select
                    value={openSubtype}
                    onChange={(e) => setOpenSubtype(e.target.value as OpenSubtype)}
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
                    onChange={(e) => setOpenResponseHeight(Number(e.target.value))}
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
          )}

          {/* 5. Explicación */}
          <section className="bg-slate-850 border border-slate-750 rounded-2xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                5. Solución / Rúbrica (Opcional)
              </label>
              <button
                type="button"
                onClick={() => setMathTarget({ kind: "explanation" })}
                className="flex items-center gap-1 text-[11px] font-semibold text-sky-400"
              >
                <Sigma className="w-3 h-3" /> Fórmula
              </button>
            </div>
            <textarea
              rows={2}
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="Visible en Modo Solucionario..."
              className="w-full rounded-xl p-2.5 text-xs bg-slate-900 border border-slate-700 text-slate-100"
            />
          </section>
        </form>

        {/* PANEL DERECHO: Vista Previa Real */}
        <div className="w-full lg:w-[44%] h-full overflow-y-auto p-6 bg-slate-950/50 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-750 pb-2.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-400">
              <Eye className="w-4 h-4" />
              <span>Vista Previa en Vivo</span>
            </div>
            <span
              className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${
                modality === "digital"
                  ? "bg-indigo-500/15 text-indigo-300 border-indigo-500/40"
                  : "bg-sky-500/15 text-sky-300 border-sky-500/40"
              }`}
            >
              {modality === "digital" ? "Solo Digital" : "Imprimible / Físico"}
            </span>
          </div>

          <div
            className={`rounded-2xl p-5 border space-y-4 ${
              type === "stimulus"
                ? "bg-amber-500/5 border-amber-500/40"
                : "bg-slate-850 border-slate-750"
            }`}
          >
            {type === "stimulus" && (
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-amber-500/30">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wide">
                  {stimulusTitle || "Contexto Compartido"}
                </span>
                {stimulusRangeNote && (
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                    {stimulusRangeNote}
                  </span>
                )}
              </div>
            )}

            <BlocksView blocks={blocks} />

            {/* Opciones */}
            {(type === "multiple_choice" || type === "multiple_response" || type === "true_false") && (
              <div className="space-y-3">
                <div className={layoutGridClass}>
                  {options.map((opt, idx) => {
                    const optImg = opt.image
                      ? opt.image.startsWith("imagenes/") || opt.image.startsWith("images/")
                        ? getImageSync(opt.image) || opt.image
                        : opt.image
                      : null;
                    return (
                      <div
                        key={opt.id || idx}
                        className={`p-2.5 rounded-xl border text-xs flex flex-col gap-1.5 ${
                          opt.isCorrect
                            ? "bg-emerald-950/25 border-emerald-700/50 text-emerald-200"
                            : "bg-slate-900 border-slate-750 text-slate-200"
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          <span className="font-bold font-mono text-slate-400 shrink-0">
                            {optionLabels[idx]}.
                          </span>
                          <div
                            className="flex-1 break-words"
                            dangerouslySetInnerHTML={{
                              __html: renderInlineRichText(opt.text || `Opción ${optionLabels[idx]}`),
                            }}
                          />
                        </div>
                        {optImg && (
                          <img
                            src={optImg}
                            alt={`Opción ${optionLabels[idx]}`}
                            style={{ maxWidth: `${opt.imageWidth || 80}%` }}
                            className="rounded-lg mx-auto border border-slate-700"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
                {type === "true_false" && requireJustification && (
                  <div className="p-3 rounded-lg border border-slate-700 border-l-[3.5px] border-l-amber-500 bg-slate-900/60 text-[11px] text-slate-400 italic">
                    Justifique su respuesta: ____________________________________________
                  </div>
                )}
              </div>
            )}

            {/* Emparejamiento */}
            {type === "matching" && (
              <div className="p-3.5 rounded-xl bg-slate-900/50 border border-slate-750">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-stretch text-xs">
                  <div className="flex flex-col h-full">
                    <div className="font-bold text-slate-400 uppercase text-[10px] tracking-wider mb-2 text-center">
                      Columna A (Premisas)
                    </div>
                    <div className="flex-1 flex flex-col justify-evenly gap-2">
                      {matchingPairs.map((p, i) => (
                        <div
                          key={p.id}
                          className="p-2.5 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-between gap-2"
                        >
                          <span className="flex-1">
                            <strong className="text-sky-400 font-mono mr-1.5">{i + 1}.</strong>
                            {p.left || `Premisa ${i + 1}`}
                          </span>
                          <span className="text-slate-400 font-mono bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700">
                            [ &nbsp; ]
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col h-full">
                    <div className="font-bold text-slate-400 uppercase text-[10px] tracking-wider mb-2 text-center">
                      Columna B (Respuestas)
                    </div>
                    <div className="flex-1 flex flex-col justify-evenly gap-2">
                      {buildShuffledMatchingOrder(matchingPairs, matchingDistractors).map((itemB, i) => (
                        <div
                          key={i}
                          className="p-2.5 rounded-lg bg-slate-900 border border-slate-700"
                        >
                          <strong className="text-amber-400 font-mono mr-1.5">
                            {String.fromCharCode(65 + i)}.
                          </strong>
                          {itemB.text || `Opción ${String.fromCharCode(65 + i)}`}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Ordenamiento */}
            {type === "ordering" && (
              <div className="space-y-2 text-xs">
                {orderingItems.map((item, idx) => (
                  <div
                    key={item.id}
                    className="p-2.5 rounded-lg bg-slate-900 border border-slate-750 flex items-center gap-3"
                  >
                    <span className="w-6 h-6 rounded bg-slate-800 border border-slate-700 text-center leading-6 font-mono text-slate-400">
                      &nbsp;
                    </span>
                    <span className="flex-1 text-slate-200">{item.text || `Paso ${idx + 1}`}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Numérica */}
            {type === "numeric" && (
              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-900 border border-slate-750 text-xs">
                <span className="text-slate-400 font-medium">Respuesta:</span>
                <div className="w-36 h-8 rounded-lg border-b-2 border-sky-500 bg-slate-850 flex items-center justify-center font-mono text-emerald-400">
                  {numericAnswer || "________"}
                </div>
                {numericUnit && (
                  <span className="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-slate-200 font-semibold">
                    {numericUnit}
                  </span>
                )}
              </div>
            )}

            {/* Abierta */}
            {type === "open" && (
              <div
                style={{ height: `${openResponseHeight * 24}px`, minHeight: "64px" }}
                className="p-3 rounded-lg bg-slate-900/80 border border-slate-700 border-l-[3.5px] border-l-amber-500 text-[11px] text-slate-400 italic"
              >
                [Espacio de respuesta ({openResponseHeight} cm)]
              </div>
            )}

            {explanation && (
              <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-800/40 text-xs text-emerald-200">
                <strong className="text-emerald-400 block mb-1">Solución / Justificación:</strong>
                <div dangerouslySetInnerHTML={{ __html: renderInlineRichText(explanation) }} />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal de Fórmulas para Opciones/Explicación */}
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
              prev.map((o, i) => (i === idx ? { ...o, text: o.text ? `${o.text} ${wrapped}` : wrapped } : o))
            );
          }
        }}
      />
    </div>
  );
};
