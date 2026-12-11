import React from "react";
import { Question, Quiz } from "../types/quiz";
import { TemaVisual } from "../utils/theme";
import { QuestionStudio } from "./QuestionStudio";
import { LatexModal } from "./LatexModal";
import { BackupModal } from "./BackupModal";
import { ImportModal } from "./ImportModal";
import { ExportHtmlModal } from "./ExportHtmlModal";
import { SettingsModal } from "./SettingsModal";
import { ConfirmDialog } from "./ConfirmDialog";

interface AppModalsProps {
  questions: Question[];
  quiz: Quiz;
  uiScale: number;
  temaVisual: TemaVisual;
  pageSize: number;
  isModalOpen: boolean;
  editingQuestion: Question | null;
  isLatexModalOpen: boolean;
  isSettingsModalOpen: boolean;
  isBackupModalOpen: boolean;
  isImportModalOpen: boolean;
  isExportHtmlModalOpen: boolean;
  questionToDelete: string | null;
  pendingPrintableSwitch: boolean;
  onCloseStudio: () => void;
  onSaveQuestion: (q: Question) => void;
  onCloseLatex: () => void;
  onCloseSettings: () => void;
  onScaleChange: (s: number) => void;
  onThemeChange: (t: TemaVisual) => void;
  onPageSizeChange: (p: number) => void;
  onOpenImport: () => void;
  onCloseImport: () => void;
  onOpenBackup: () => void;
  onCloseBackup: () => void;
  onCloseExportHtml: () => void;
  onImportQuestions: (imported: Question[], mode: "append" | "replace") => void;
  onConfirmDeleteQuestion: () => void;
  onCancelDeleteQuestion: () => void;
  onConfirmPrintableSwitch: () => void;
  onCancelPrintableSwitch: () => void;
}

export const AppModals: React.FC<AppModalsProps> = ({
  questions,
  quiz,
  uiScale,
  temaVisual,
  pageSize,
  isModalOpen,
  editingQuestion,
  isLatexModalOpen,
  isSettingsModalOpen,
  isBackupModalOpen,
  isImportModalOpen,
  isExportHtmlModalOpen,
  questionToDelete,
  pendingPrintableSwitch,
  onCloseStudio,
  onSaveQuestion,
  onCloseLatex,
  onCloseSettings,
  onScaleChange,
  onThemeChange,
  onPageSizeChange,
  onOpenImport,
  onCloseImport,
  onOpenBackup,
  onCloseBackup,
  onCloseExportHtml,
  onImportQuestions,
  onConfirmDeleteQuestion,
  onCancelDeleteQuestion,
  onConfirmPrintableSwitch,
  onCancelPrintableSwitch,
}) => (
  <>
    <QuestionStudio
      isOpen={isModalOpen}
      onClose={onCloseStudio}
      onSave={onSaveQuestion}
      questionToEdit={editingQuestion}
    />
    <LatexModal isOpen={isLatexModalOpen} onClose={onCloseLatex} quiz={quiz} />
    <SettingsModal
      isOpen={isSettingsModalOpen}
      onClose={onCloseSettings}
      questions={questions}
      uiScale={uiScale}
      onScaleChange={onScaleChange}
      temaVisual={temaVisual}
      onThemeChange={onThemeChange}
      pageSize={pageSize}
      onPageSizeChange={onPageSizeChange}
      onOpenImport={onOpenImport}
      onOpenExport={onOpenBackup}
    />
    <BackupModal isOpen={isBackupModalOpen} onClose={onCloseBackup} questions={questions} />
    <ImportModal isOpen={isImportModalOpen} onClose={onCloseImport} onImport={onImportQuestions} />
    <ExportHtmlModal isOpen={isExportHtmlModalOpen} onClose={onCloseExportHtml} quiz={quiz} />
    <ConfirmDialog
      isOpen={questionToDelete !== null}
      title="Eliminar Pregunta"
      message="¿Estás seguro de eliminar esta pregunta del banco? También se quitará del examen actual si estaba incluida."
      confirmText="Sí, eliminar"
      cancelText="Cancelar"
      variant="danger"
      onConfirm={onConfirmDeleteQuestion}
      onCancel={onCancelDeleteQuestion}
    />
    <ConfirmDialog
      isOpen={pendingPrintableSwitch}
      title="Cambiar a Examen Físico"
      message="El cuestionario actual contiene preguntas exclusivas para modo Digital (por ejemplo, Videos Interactivos). Si cambias a Examen Físico (Papel), esas preguntas se quitarán del examen."
      confirmText="Quitar digitales y cambiar"
      cancelText="Cancelar"
      variant="info"
      onConfirm={onConfirmPrintableSwitch}
      onCancel={onCancelPrintableSwitch}
    />
  </>
);
