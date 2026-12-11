import React from "react";
React;
import { useState, useEffect, useReducer } from "react";
// @ts-ignore
// @ts-ignore
import { Question, Quiz, QuestionModality, isQuestionCompatibleWithMode } from "./types/quiz";
// @ts-ignore
import { ensureQuestionBlocks } from "./services/blockRenderer";
// @ts-ignore
import { initialQuestions } from "./data/sampleQuestions";
// @ts-ignore
import { Header } from "./components/Header";
// @ts-ignore
import { BankPanel } from "./components/BankPanel";
// @ts-ignore
import { QuizPanel } from "./components/QuizPanel";
// @ts-ignore
import { QuestionStudio } from "./components/QuestionStudio";
// @ts-ignore
import { LatexModal } from "./components/LatexModal";
// @ts-ignore
import { BackupModal } from "./components/BackupModal";
// @ts-ignore
import { ImportModal } from "./components/ImportModal";
// @ts-ignore
import { ExportHtmlModal } from "./components/ExportHtmlModal";
// @ts-ignore
import { SettingsModal } from "./components/SettingsModal";
// @ts-ignore
import { ConfirmDialog } from "./components/ConfirmDialog";
// @ts-ignore
import { exportToWord, exportToPdf } from "./services/exporters";
// @ts-ignore
import { initImageStore, onImageStoreUpdate, offImageStoreUpdate } from "./utils/imageStore";
// @ts-ignore
import {
  TemaVisual,
// @ts-ignore
} from "./services/theme";
// @ts-ignore
import {
  aplicarTemaVisual,
  aplicarEscalaUI,
} from "./utils/theme";
// @ts-ignore
import { buildShuffledMatchingOrder } from "./services/matchingHelper";

const STORAGE_KEY_BANK = "banco_preguntas_data_v2";
const STORAGE_KEY_QUIZ = "banco_preguntas_quiz_v2";
const STORAGE_KEY_ZOOM = "bpmim_zoom_level_v1";
const STORAGE_KEY_PAGE_SIZE = "bpmim_bank_page_size_v1";

export function App() {
  // Inicializar almacén local de imágenes (disco nativo Tauri + IndexedDB)
  useEffect(() => {
    initImageStore();
  }, []);

  // Control reactivo de actualizaciones de imágenes para re-renderizado
  const [, forceUpdateImages] = useReducer((x: number) => x + 1, 0);
  useEffect(() => {
    onImageStoreUpdate(forceUpdateImages);
    return () => offImageStoreUpdate(forceUpdateImages);
  }, []);

  // Control de escala UI y Tema Visual Ergonómico
  const [uiScale, setUiScale] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem("app_ui_scale"));
      if (saved) return saved;
      const legacyZoom = Number(localStorage.getItem(STORAGE_KEY_ZOOM));
      if (legacyZoom) return legacyZoom / 100;
    } catch {}
    return 1;
  });

  const [temaVisual, setTemaVisual] = useState<TemaVisual>(() => {
    try {
      const saved = localStorage.getItem("app_tema_visual") as TemaVisual;
      if (saved) return saved;
    } catch {}
    return "frailejon";
  });

  useEffect(() => {
    aplicarEscalaUI(uiScale);
  }, [uiScale]);

  useEffect(() => {
    aplicarTemaVisual(temaVisual);
  }, [temaVisual]);

  const handleScaleChange = (factor: number) => {
    setUiScale(factor);
    aplicarEscalaUI(factor);
  };

  const handleThemeChange = (tema: TemaVisual) => {
    setTemaVisual(tema);
    aplicarTemaVisual(tema);
  };

  // Preguntas por página (20, 50, 100)
  const [pageSize, setPageSize] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PAGE_SIZE);
      if (saved && [20, 50, 100].includes(Number(saved))) return Number(saved);
    } catch {}
    return 50;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PAGE_SIZE, pageSize.toString());
    } catch (e) {
      console.error("Error guardando pageSize:", e);
    }
  }, [pageSize]);

  // 1. Estado del Banco de Preguntas
  const [questions, setQuestions] = useState<Question[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_BANK);
      if (saved) {
        const parsed = JSON.parse(saved) as Question[];
        return parsed.map(ensureQuestionBlocks);
      }
    } catch (e) {
      console.error("Error al cargar banco desde localStorage", e);
    }
    return initialQuestions.map(ensureQuestionBlocks);
  });

  // 2. Estado del Quiz / Evaluación
  const [quiz, setQuiz] = useState<Quiz>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_QUIZ);
      if (saved) {
        const parsed = JSON.parse(saved) as Quiz;
        return {
          ...parsed,
          mode: parsed.mode || "printable",
          items: (parsed.items || []).map((it) => ({
            ...it,
            question: ensureQuestionBlocks(it.question),
          })),
        };
      }
    } catch (e) {
      console.error("Error al cargar evaluación desde localStorage", e);
    }
    return {
      id: `quiz-${Date.now()}`,
      mode: "printable",
      header: {
        institution: "Nombre de la Institución",
        course: "Física y Matemáticas",
        title: "Evaluación Periódica",
        teacher: "Nombre del Docente",
        date: new Date().toLocaleDateString("es-ES", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        }),
        instructions:
          "Lea atentamente cada enunciado. Seleccione la única respuesta correcta rellenando el círculo en la hoja de respuestas. Responda las preguntas abiertas en el cuadro asignado y justifique sus procedimientos. Use bolígrafo azul o negro. Tiempo disponible: 90 minutos.",
        showAnswerSheet: true,
      },
      items: [
        { instanceId: "inst-1", question: initialQuestions[0], points: 1.0 },
        { instanceId: "inst-2", question: initialQuestions[1], points: 1.0 },
        { instanceId: "inst-3", question: initialQuestions[2], points: 1.5 },
      ],
    };
  });

  // 3. Modales
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [isLatexModalOpen, setIsLatexModalOpen] = useState(false);
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isExportHtmlModalOpen, setIsExportHtmlModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  // 4. Ancho del panel izquierdo (split screen redimensionable)
  const [leftWidthPercent, setLeftWidthPercent] = useState<number>(48);
  const [isResizing, setIsResizing] = useState(false);

  // Guardar en localStorage automáticamente ante cambios
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_BANK, JSON.stringify(questions));
    } catch (e) {
      console.error("Error guardando en localStorage", e);
    }
  }, [questions]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_QUIZ, JSON.stringify(quiz));
    } catch (e) {
      console.error("Error guardando quiz en localStorage", e);
    }
  }, [quiz]);

  // Manejo del redimensionamiento de pantalla dividida
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return;
      const newPercent = (e.clientX / window.innerWidth) * 100;
      if (newPercent >= 25 && newPercent <= 75) {
        setLeftWidthPercent(newPercent);
      }
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    if (isResizing) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    }

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isResizing]);

  // Operaciones sobre el Banco
  const handleSaveQuestion = (newOrUpdated: Question) => {
    setQuestions((prev) => {
      const existsIndex = prev.findIndex((q) => q.id === newOrUpdated.id);
      if (existsIndex >= 0) {
        const copy = [...prev];
        copy[existsIndex] = newOrUpdated;
        return copy;
      }
      return [newOrUpdated, ...prev];
    });

    setQuiz((prevQuiz) => ({
      ...prevQuiz,
      items: prevQuiz.items.map((it) =>
        it.question.id === newOrUpdated.id ? { ...it, question: newOrUpdated } : it
      ),
    }));
  };

  const [questionToDelete, setQuestionToDelete] = useState<string | null>(null);

  const handleDeleteQuestion = (id: string) => {
    setQuestionToDelete(id);
  };

  const confirmDeleteQuestion = () => {
    if (!questionToDelete) return;
    setQuestions((prev) => prev.filter((q) => q.id !== questionToDelete));
    setQuiz((prev) => ({
      ...prev,
      items: prev.items.filter((it) => it.question.id !== questionToDelete),
    }));
    setQuestionToDelete(null);
  };

  const [pendingPrintableSwitch, setPendingPrintableSwitch] = useState(false);

  const handleChangeQuizMode = (newMode: QuestionModality) => {
    if (newMode === "printable") {
      const hasIncompatible = quiz.items.some(
        (it) => !isQuestionCompatibleWithMode(it.question, "printable")
      );
      if (hasIncompatible) {
        setPendingPrintableSwitch(true);
        return;
      }
    }
    setQuiz((prev) => ({ ...prev, mode: newMode }));
  };

  // Operaciones sobre el Quiz
  const handleAddToQuiz = (question: Question) => {
    if (!isQuestionCompatibleWithMode(question, quiz.mode || "printable")) {
      return;
    }
    const alreadyInQuiz = quiz.items.some((it) => it.question.id === question.id);
    if (alreadyInQuiz) {
      setQuiz((prev) => ({
        ...prev,
        items: prev.items.filter((it) => it.question.id !== question.id),
      }));
      return;
    }

    const newItem = {
      instanceId: `item-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      question,
      points: 1.0,
    };

    setQuiz((prev) => ({
      ...prev,
      items: [...prev.items, newItem],
    }));
  };

  const handleRemoveItem = (instanceId: string) => {
    setQuiz((prev) => ({
      ...prev,
      items: prev.items.filter((it) => it.instanceId !== instanceId),
    }));
  };

  const handleMoveItem = (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= quiz.items.length) return;

    setQuiz((prev) => {
      const newItems = [...prev.items];
      const temp = newItems[index];
      newItems[index] = newItems[targetIndex];
      newItems[targetIndex] = temp;
      return { ...prev, items: newItems };
    });
  };

  const handleUpdatePoints = (instanceId: string, points: number) => {
    setQuiz((prev) => ({
      ...prev,
      items: prev.items.map((it) =>
        it.instanceId === instanceId ? { ...it, points } : it
      ),
    }));
  };

  const handleShuffleQuestions = () => {
    setQuiz((prev) => {
      const shuffled = [...prev.items].sort(() => Math.random() - 0.5);
      return { ...prev, items: shuffled };
    });
  };

  const handleShuffleOptions = () => {
    setQuiz((prev) => ({
      ...prev,
      items: prev.items.map((item) => {
        const q = item.question;
        if (q.type === "matching" && q.matchingPairs) {
          return {
            ...item,
            question: {
              ...q,
              matchingRightOrder: buildShuffledMatchingOrder(
                q.matchingPairs,
                q.matchingDistractors || []
              ),
            },
          };
        }
        return {
          ...item,
          question: {
            ...q,
            options: [...q.options].sort(() => Math.random() - 0.5),
          },
        };
      }),
    }));
  };

  // Respaldo e Importación de Banco
  const handleImportQuestions = (imported: Question[], mode: "append" | "replace") => {
    if (mode === "replace") {
      setQuestions(imported);
    } else {
      setQuestions((prev) => {
        const existingIds = new Set(prev.map((q) => q.id));
        const newOnes = imported.filter((q) => !existingIds.has(q.id));
        return [...prev, ...newOnes];
      });
    }
  };

  const quizQuestionIds = new Set(quiz.items.map((it) => it.question.id));

  return (
    <div className="h-screen w-screen flex flex-col select-none overflow-hidden bg-slate-900 text-slate-100">
      {/* Barra de Navegación Superior */}
      <Header
        totalQuestions={questions.length}
        onOpenNewModal={() => {
          setEditingQuestion(null);
          setIsModalOpen(true);
        }}
        onOpenSettings={() => setIsSettingsModalOpen(true)}
      />

      {/* Pantalla Dividida en Vertical (Split Screen) */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Panel Izquierdo: Banco de Preguntas */}
        <div
          style={{ width: `${leftWidthPercent}%` }}
          className="h-full flex-shrink-0 select-auto"
        >
          <BankPanel
            questions={questions}
            onAddToQuiz={handleAddToQuiz}
            onEditQuestion={(q) => {
              setEditingQuestion(q);
              setIsModalOpen(true);
            }}
            onDeleteQuestion={handleDeleteQuestion}
            quizQuestionIds={quizQuestionIds}
            quizMode={quiz.mode || "printable"}
            pageSize={pageSize}
          />
        </div>

        {/* Separador vertical redimensionable */}
        <div
          onMouseDown={() => setIsResizing(true)}
          className="w-1 hover:w-1.5 cursor-col-resize transition-all shrink-0 flex items-center justify-center group z-20 bg-slate-750 hover:bg-sky-500"
          title="Arrastra para ajustar el ancho de los paneles"
        >
          <div className="h-10 w-0.5 rounded-full transition-colors bg-slate-600 group-hover:bg-white" />
        </div>

        {/* Panel Derecho: Constructor de Examen / Quiz */}
        <div
          style={{ width: `${100 - leftWidthPercent}%` }}
          className="h-full flex-shrink-0 select-auto"
        >
          <QuizPanel
            quiz={quiz}
            onChangeQuizMode={handleChangeQuizMode}
            onUpdateHeader={(newHeader) =>
              setQuiz((prev) => ({ ...prev, header: newHeader }))
            }
            onRemoveItem={handleRemoveItem}
            onMoveItem={handleMoveItem}
            onUpdatePoints={handleUpdatePoints}
            onShuffleQuestions={handleShuffleQuestions}
            onShuffleOptions={handleShuffleOptions}
            onExportPdf={exportToPdf}
            onOpenLatexModal={() => setIsLatexModalOpen(true)}
            onExportWord={(mode) => exportToWord(quiz, mode)}
            onOpenExportHtml={() => setIsExportHtmlModalOpen(true)}
          />
        </div>
      </div>

      {/* Ventana Exclusiva para Crear / Editar Pregunta */}
      <QuestionStudio
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingQuestion(null);
        }}
        onSave={handleSaveQuestion}
        questionToEdit={editingQuestion}
      />

      {/* Modal para Ver, Copiar y Descargar Código LaTeX */}
      <LatexModal
        isOpen={isLatexModalOpen}
        onClose={() => setIsLatexModalOpen(false)}
        quiz={quiz}
      />

      {/* Modal de Opciones y Configuración (Centralizado) */}
      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        questions={questions}
        uiScale={uiScale}
        onScaleChange={handleScaleChange}
        temaVisual={temaVisual}
        onThemeChange={handleThemeChange}
        pageSize={pageSize}
        onPageSizeChange={setPageSize}
        onOpenImport={() => setIsImportModalOpen(true)}
        onOpenExport={() => setIsBackupModalOpen(true)}
      />

      {/* Modal para Respaldar el Banco (Descargar o Copiar JSON) */}
      <BackupModal
        isOpen={isBackupModalOpen}
        onClose={() => setIsBackupModalOpen(false)}
        questions={questions}
      />

      {/* Modal para Importar el Banco (Archivo o Texto JSON) */}
      <ImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImport={handleImportQuestions}
      />

      {/* Modal para Exportar Cuestionario Web HTML5 */}
      <ExportHtmlModal
        isOpen={isExportHtmlModalOpen}
        onClose={() => setIsExportHtmlModalOpen(false)}
        quiz={quiz}
      />

      {/* Diálogo de Confirmación personalizado acorde al tema */}
      <ConfirmDialog
        isOpen={questionToDelete !== null}
        title="Eliminar Pregunta"
        message="¿Estás seguro de eliminar esta pregunta del banco? También se quitará del examen actual si estaba incluida."
        confirmText="Sí, eliminar"
        cancelText="Cancelar"
        variant="danger"
        onConfirm={confirmDeleteQuestion}
        onCancel={() => setQuestionToDelete(null)}
      />

      {/* Diálogo al cambiar a Examen Físico si hay preguntas solo digitales */}
      <ConfirmDialog
        isOpen={pendingPrintableSwitch}
        title="Cambiar a Examen Físico"
        message="El cuestionario actual contiene preguntas exclusivas para modo Digital (por ejemplo, Videos Interactivos). Si cambias a Examen Físico (Papel), esas preguntas se quitarán del examen."
        confirmText="Quitar digitales y cambiar"
        cancelText="Cancelar"
        variant="info"
        onConfirm={() => {
          setQuiz((prev) => ({
            ...prev,
            mode: "printable",
            items: prev.items.filter((it) =>
              isQuestionCompatibleWithMode(it.question, "printable")
            ),
          }));
          setPendingPrintableSwitch(false);
        }}
        onCancel={() => setPendingPrintableSwitch(false)}
      />
    </div>
  );
}
