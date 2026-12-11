import React from "react";
import { ModalidadPregunta, TipoPregunta } from "../../types/quiz";
import {
  CheckCircle2,
  CheckSquare,
  Square,
  Video,
  Link2,
  ListOrdered,
  Hash,
  Type,
  Layers,
  Check,
  Printer,
  Globe,
} from "lucide-react";

const TYPE_OPTIONS: {
  type: TipoPregunta;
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

interface StudioClasificacionProps {
  modality: ModalidadPregunta;
  onSelectModality: (mod: ModalidadPregunta) => void;
  type: TipoPregunta;
  onSelectType: (type: TipoPregunta) => void;
  course: string;
  onCourseChange: (val: string) => void;
  topic: string;
  onTopicChange: (val: string) => void;
  subtopic: string;
  onSubtopicChange: (val: string) => void;
  difficulty: "Fácil" | "Media" | "Difícil";
  onDifficultyChange: (val: "Fácil" | "Media" | "Difícil") => void;
  tagsInput: string;
  onTagsInputChange: (val: string) => void;
  stimulusTitle: string;
  onStimulusTitleChange: (val: string) => void;
  stimulusRangeNote: string;
  onStimulusRangeNoteChange: (val: string) => void;
}

export const StudioClasificacion: React.FC<StudioClasificacionProps> = ({
  modality,
  onSelectModality,
  type,
  onSelectType,
  course,
  onCourseChange,
  topic,
  onTopicChange,
  subtopic,
  onSubtopicChange,
  difficulty,
  onDifficultyChange,
  tagsInput,
  onTagsInputChange,
  stimulusTitle,
  onStimulusTitleChange,
  stimulusRangeNote,
  onStimulusRangeNoteChange,
}) => {
  return (
    <>
      <section className="bg-slate-850 border border-slate-750 rounded-2xl p-4 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
            1. Modalidad & Tipo de Pregunta
          </label>

          <div className="flex items-center gap-1 bg-slate-900 border border-slate-750 rounded-lg p-1 text-[11px]">
            <button
              type="button"
              onClick={() => onSelectModality("printable")}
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
              onClick={() => onSelectModality("digital")}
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
                onClick={() => onSelectType(t.type)}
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
              onChange={(e) => onCourseChange(e.target.value)}
              className="w-full rounded-lg px-2.5 py-1.5 bg-slate-900 border border-slate-700 text-slate-100"
            />
          </div>
          <div>
            <label className="text-slate-400 block mb-1">Tema</label>
            <input
              type="text"
              value={topic}
              onChange={(e) => onTopicChange(e.target.value)}
              placeholder="Ej: Cinemática"
              className="w-full rounded-lg px-2.5 py-1.5 bg-slate-900 border border-slate-700 text-slate-100"
            />
          </div>
          <div>
            <label className="text-slate-400 block mb-1">Subtema</label>
            <input
              type="text"
              value={subtopic}
              onChange={(e) => onSubtopicChange(e.target.value)}
              placeholder="Opcional"
              className="w-full rounded-lg px-2.5 py-1.5 bg-slate-900 border border-slate-700 text-slate-100"
            />
          </div>
          <div>
            <label className="text-slate-400 block mb-1">Dificultad</label>
            <select
              value={difficulty}
              onChange={(e) => onDifficultyChange(e.target.value as "Fácil" | "Media" | "Difícil")}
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
            onChange={(e) => onTagsInputChange(e.target.value)}
            placeholder="ej: vectores, gráfica, saber-11"
            className="w-full rounded-lg px-2.5 py-1.5 text-xs bg-slate-900 border border-slate-700 text-slate-100"
          />
        </div>
      </section>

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
                onChange={(e) => onStimulusTitleChange(e.target.value)}
                className="w-full rounded-lg px-2.5 py-1.5 bg-slate-900 border border-slate-700 text-slate-100"
              />
            </div>
            <div>
              <label className="text-slate-300 block mb-1">Rango / Nota (ej. Preguntas 2 a 6):</label>
              <input
                type="text"
                value={stimulusRangeNote}
                onChange={(e) => onStimulusRangeNoteChange(e.target.value)}
                className="w-full rounded-lg px-2.5 py-1.5 bg-slate-900 border border-slate-700 text-slate-100"
              />
            </div>
          </div>
        </section>
      )}
    </>
  );
};
