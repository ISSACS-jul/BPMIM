import { useState, useEffect, useReducer } from "react";
import {
  Pregunta,
  Cuestionario,
  ModalidadPregunta,
  esPreguntaCompatibleConModalidad,
} from "../types/quiz";
import { ensureQuestionBlocks } from "../utils/blockRenderer";
import { preguntasIniciales } from "../data/sampleQuestions";
import { initImageStore, onImageStoreUpdate, offImageStoreUpdate } from "../utils/imageStore";
import { TemaVisual, aplicarTemaVisual, aplicarEscalaUI } from "../utils/theme";
import { construirOrdenEmparejamientoMezclado } from "../utils/matchingHelper";

const STORAGE_KEY_BANK = "banco_preguntas_data_v2";
const STORAGE_KEY_QUIZ = "banco_preguntas_quiz_v2";
const STORAGE_KEY_ZOOM = "bpmim_zoom_level_v1";
const STORAGE_KEY_PAGE_SIZE = "bpmim_bank_page_size_v1";

export function useQuizWorkspace() {
  useEffect(() => {
    initImageStore();
  }, []);

  const [, forceUpdateImages] = useReducer((x: number) => x + 1, 0);
  useEffect(() => {
    onImageStoreUpdate(forceUpdateImages);
    return () => offImageStoreUpdate(forceUpdateImages);
  }, []);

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

  const [questions, setQuestions] = useState<Pregunta[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_BANK);
      if (saved) {
        const parsed = JSON.parse(saved) as Pregunta[];
        return parsed.map(ensureQuestionBlocks);
      }
    } catch (e) {
      console.error("Error al cargar banco desde localStorage", e);
    }
    return preguntasIniciales.map(ensureQuestionBlocks);
  });

  const [quiz, setQuiz] = useState<Cuestionario>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_QUIZ);
      if (saved) {
        const parsed = JSON.parse(saved) as Cuestionario;
        return {
          ...parsed,
          modo: parsed.modo || "printable",
          elementos: (parsed.elementos || []).map((it) => ({
            ...it,
            pregunta: ensureQuestionBlocks(it.pregunta),
          })),
        };
      }
    } catch (e) {
      console.error("Error al cargar evaluación desde localStorage", e);
    }
    return {
      id: `quiz-${Date.now()}`,
      modo: "printable",
      encabezado: {
        institucion: "Nombre de la Institución",
        curso: "Física y Matemáticas",
        titulo: "Evaluación Periódica",
        docente: "Nombre del Docente",
        fecha: new Date().toLocaleDateString("es-ES", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        }),
        instrucciones:
          "Lea atentamente cada enunciado. Seleccione la única respuesta correcta rellenando el círculo en la hoja de respuestas. Responda las preguntas abiertas en el cuadro asignado y justifique sus procedimientos. Use bolígrafo azul o negro. Tiempo disponible: 90 minutos.",
        mostrarHojaRespuestas: true,
      },
      elementos: [
        { idInstancia: "inst-1", pregunta: preguntasIniciales[0], puntos: 1.0 },
        { idInstancia: "inst-2", pregunta: preguntasIniciales[1], puntos: 1.0 },
        { idInstancia: "inst-3", pregunta: preguntasIniciales[2], puntos: 1.5 },
      ],
    };
  });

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

  const [questionToDelete, setQuestionToDelete] = useState<string | null>(null);
  const [pendingPrintableSwitch, setPendingPrintableSwitch] = useState(false);

  const handleSaveQuestion = (newOrUpdated: Pregunta) => {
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
      elementos: prevQuiz.elementos.map((it) =>
        it.pregunta.id === newOrUpdated.id ? { ...it, pregunta: newOrUpdated } : it
      ),
    }));
  };

  const confirmDeleteQuestion = () => {
    if (!questionToDelete) return;
    setQuestions((prev) => prev.filter((q) => q.id !== questionToDelete));
    setQuiz((prev) => ({
      ...prev,
      elementos: prev.elementos.filter((it) => it.pregunta.id !== questionToDelete),
    }));
    setQuestionToDelete(null);
  };

  const handleChangeQuizMode = (newMode: ModalidadPregunta) => {
    if (newMode === "printable") {
      const hasIncompatible = quiz.elementos.some(
        (it) => !esPreguntaCompatibleConModalidad(it.pregunta, "printable")
      );
      if (hasIncompatible) {
        setPendingPrintableSwitch(true);
        return;
      }
    }
    setQuiz((prev) => ({ ...prev, modo: newMode }));
  };

  const confirmPrintableSwitch = () => {
    setQuiz((prev) => ({
      ...prev,
      modo: "printable",
      elementos: prev.elementos.filter((it) =>
        esPreguntaCompatibleConModalidad(it.pregunta, "printable")
      ),
    }));
    setPendingPrintableSwitch(false);
  };

  const handleAddToQuiz = (question: Pregunta) => {
    if (!esPreguntaCompatibleConModalidad(question, quiz.modo || "printable")) return;
    const alreadyInQuiz = quiz.elementos.some((it) => it.pregunta.id === question.id);
    if (alreadyInQuiz) {
      setQuiz((prev) => ({
        ...prev,
        elementos: prev.elementos.filter((it) => it.pregunta.id !== question.id),
      }));
      return;
    }

    setQuiz((prev) => ({
      ...prev,
      elementos: [
        ...prev.elementos,
        {
          idInstancia: `item-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          pregunta: question,
          puntos: 1.0,
        },
      ],
    }));
  };

  const handleRemoveItem = (instanceId: string) => {
    setQuiz((prev) => ({
      ...prev,
      elementos: prev.elementos.filter((it) => it.idInstancia !== instanceId),
    }));
  };

  const handleMoveItem = (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= quiz.elementos.length) return;
    setQuiz((prev) => {
      const newItems = [...prev.elementos];
      const temp = newItems[index];
      newItems[index] = newItems[targetIndex];
      newItems[targetIndex] = temp;
      return { ...prev, elementos: newItems };
    });
  };

  const handleUpdatePoints = (instanceId: string, points: number) => {
    setQuiz((prev) => ({
      ...prev,
      elementos: prev.elementos.map((it) =>
        it.idInstancia === instanceId ? { ...it, puntos: points } : it
      ),
    }));
  };

  const handleShuffleQuestions = () => {
    setQuiz((prev) => ({
      ...prev,
      elementos: [...prev.elementos].sort(() => Math.random() - 0.5),
    }));
  };

  const handleShuffleOptions = () => {
    setQuiz((prev) => ({
      ...prev,
      elementos: prev.elementos.map((item) => {
        const q = item.pregunta;
        if (q.tipo === "matching" && q.paresEmparejamiento) {
          return {
            ...item,
            question: undefined,
            pregunta: {
              ...q,
              ordenDerechaEmparejamiento: construirOrdenEmparejamientoMezclado(
                q.paresEmparejamiento,
                q.distractoresEmparejamiento || []
              ),
            },
          };
        }
        return {
          ...item,
          pregunta: {
            ...q,
            opciones: [...q.opciones].sort(() => Math.random() - 0.5),
          },
        };
      }),
    }));
  };

  const handleImportQuestions = (imported: Pregunta[], mode: "append" | "replace") => {
    if (mode === "replace") {
      setQuestions(imported);
      return;
    }
    setQuestions((prev) => {
      const existingIds = new Set(prev.map((q) => q.id));
      const newOnes = imported.filter((q) => !existingIds.has(q.id));
      return [...prev, ...newOnes];
    });
  };

  return {
    uiScale,
    temaVisual,
    pageSize,
    setPageSize,
    questions,
    quiz,
    setQuiz,
    questionToDelete,
    setQuestionToDelete,
    pendingPrintableSwitch,
    setPendingPrintableSwitch,
    handleScaleChange,
    handleThemeChange,
    handleSaveQuestion,
    handleDeleteQuestion: (id: string) => setQuestionToDelete(id),
    confirmDeleteQuestion,
    handleChangeQuizMode,
    confirmPrintableSwitch,
    handleAddToQuiz,
    handleRemoveItem,
    handleMoveItem,
    handleUpdatePoints,
    handleShuffleQuestions,
    handleShuffleOptions,
    handleImportQuestions,
  };
}
