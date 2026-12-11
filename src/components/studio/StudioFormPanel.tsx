import React from "react";
import {
  ModalidadPregunta,
  Opcion,
  TipoPregunta,
  DisposicionOpciones,
  ParEmparejamiento,
  ElementoOrdenamiento,
  SubtipoAbierta,
  BloqueContenido,
} from "../../types/quiz";
import { BlockEditor } from "../BlockEditor";
import { StudioClasificacion } from "./StudioClasificacion";
import { StudioEditorOpciones } from "./StudioEditorOpciones";
import { StudioEditorTiposEspeciales } from "./StudioEditorTiposEspeciales";
import { Sigma } from "lucide-react";

interface StudioFormPanelProps {
  modality: ModalidadPregunta;
  onSelectModality: (m: ModalidadPregunta) => void;
  type: TipoPregunta;
  onSelectType: (t: TipoPregunta) => void;
  course: string;
  onCourseChange: (v: string) => void;
  topic: string;
  onTopicChange: (v: string) => void;
  subtopic: string;
  onSubtopicChange: (v: string) => void;
  difficulty: "Fácil" | "Media" | "Difícil";
  onDifficultyChange: (v: "Fácil" | "Media" | "Difícil") => void;
  tagsInput: string;
  onTagsInputChange: (v: string) => void;
  stimulusTitle: string;
  onStimulusTitleChange: (v: string) => void;
  stimulusRangeNote: string;
  onStimulusRangeNoteChange: (v: string) => void;
  blocks: BloqueContenido[];
  onBlocksChange: React.Dispatch<React.SetStateAction<BloqueContenido[]>>;
  options: Opcion[];
  onOptionsChange: React.Dispatch<React.SetStateAction<Opcion[]>>;
  optionLayout: DisposicionOpciones;
  onOptionLayoutChange: (l: DisposicionOpciones) => void;
  requireJustification: boolean;
  onRequireJustificationChange: (v: boolean) => void;
  matchingPairs: ParEmparejamiento[];
  onMatchingPairsChange: React.Dispatch<React.SetStateAction<ParEmparejamiento[]>>;
  matchingDistractors: string[];
  onMatchingDistractorsChange: React.Dispatch<React.SetStateAction<string[]>>;
  orderingItems: ElementoOrdenamiento[];
  onOrderingItemsChange: React.Dispatch<React.SetStateAction<ElementoOrdenamiento[]>>;
  numericAnswer: string;
  onNumericAnswerChange: (v: string) => void;
  numericUnit: string;
  onNumericUnitChange: (v: string) => void;
  numericTolerance: string;
  onNumericToleranceChange: (v: string) => void;
  openSubtype: SubtipoAbierta;
  onOpenSubtypeChange: (s: SubtipoAbierta) => void;
  openResponseHeight: number;
  onOpenResponseHeightChange: (h: number) => void;
  explanation: string;
  onExplanationChange: (v: string) => void;
  onOpenMathForOption: (optIndex: number) => void;
  onOpenMathForExplanation: () => void;
  onNotice: (msg: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const StudioFormPanel: React.FC<StudioFormPanelProps> = ({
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
  blocks,
  onBlocksChange,
  options,
  onOptionsChange,
  optionLayout,
  onOptionLayoutChange,
  requireJustification,
  onRequireJustificationChange,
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
  explanation,
  onExplanationChange,
  onOpenMathForOption,
  onOpenMathForExplanation,
  onNotice,
  onSubmit,
}) => {
  const isChoiceType =
    type === "multiple_choice" || type === "multiple_response" || type === "true_false";

  return (
    <form
      onSubmit={onSubmit}
      className="w-full lg:w-[56%] h-full overflow-y-auto p-5 space-y-5 border-b lg:border-b-0 lg:border-r border-slate-750 bg-slate-900"
    >
      <StudioClasificacion
        modality={modality}
        onSelectModality={onSelectModality}
        type={type}
        onSelectType={onSelectType}
        course={course}
        onCourseChange={onCourseChange}
        topic={topic}
        onTopicChange={onTopicChange}
        subtopic={subtopic}
        onSubtopicChange={onSubtopicChange}
        difficulty={difficulty}
        onDifficultyChange={onDifficultyChange}
        tagsInput={tagsInput}
        onTagsInputChange={onTagsInputChange}
        stimulusTitle={stimulusTitle}
        onStimulusTitleChange={onStimulusTitleChange}
        stimulusRangeNote={stimulusRangeNote}
        onStimulusRangeNoteChange={onStimulusRangeNoteChange}
      />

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
          onChange={onBlocksChange}
          modality={modality}
          questionType={type}
          onNotice={onNotice}
        />
      </section>

      {isChoiceType ? (
        <StudioEditorOpciones
          type={type}
          options={options}
          onOptionsChange={onOptionsChange}
          optionLayout={optionLayout}
          onOptionLayoutChange={onOptionLayoutChange}
          requireJustification={requireJustification}
          onRequireJustificationChange={onRequireJustificationChange}
          onOpenMathForOption={onOpenMathForOption}
          onNotice={onNotice}
        />
      ) : (
        <StudioEditorTiposEspeciales
          type={type}
          matchingPairs={matchingPairs}
          onMatchingPairsChange={onMatchingPairsChange}
          matchingDistractors={matchingDistractors}
          onMatchingDistractorsChange={onMatchingDistractorsChange}
          orderingItems={orderingItems}
          onOrderingItemsChange={onOrderingItemsChange}
          numericAnswer={numericAnswer}
          onNumericAnswerChange={onNumericAnswerChange}
          numericUnit={numericUnit}
          onNumericUnitChange={onNumericUnitChange}
          numericTolerance={numericTolerance}
          onNumericToleranceChange={onNumericToleranceChange}
          openSubtype={openSubtype}
          onOpenSubtypeChange={onOpenSubtypeChange}
          openResponseHeight={openResponseHeight}
          onOpenResponseHeightChange={onOpenResponseHeightChange}
        />
      )}

      <section className="bg-slate-850 border border-slate-750 rounded-2xl p-4 space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
            5. Solución / Rúbrica (Opcional)
          </label>
          <button
            type="button"
            onClick={onOpenMathForExplanation}
            className="flex items-center gap-1 text-[11px] font-semibold text-sky-400"
          >
            <Sigma className="w-3 h-3" /> Fórmula
          </button>
        </div>
        <textarea
          rows={2}
          value={explanation}
          onChange={(e) => onExplanationChange(e.target.value)}
          placeholder="Visible en Modo Solucionario..."
          className="w-full rounded-xl p-2.5 text-xs bg-slate-900 border border-slate-700 text-slate-100"
        />
      </section>
    </form>
  );
};
