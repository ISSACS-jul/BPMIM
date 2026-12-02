export type QuestionModality = "printable" | "digital";

export type QuestionType =
  | "multiple_choice"    // Opción múltiple con única respuesta
  | "multiple_response"  // Opción múltiple con múltiple respuesta
  | "true_false"         // Verdadero / Falso (con o sin justificación)
  | "matching"           // Emparejamiento / Relación de columnas
  | "ordering"           // Ordenamiento / Secuenciación
  | "fill_blanks"        // Completar espacios / oraciones / tablas
  | "numeric"            // Respuesta numérica o cálculo directo
  | "open"               // Respuesta abierta o desarrollo
  | "video_quiz"         // Video interactivo con pausas (Solo Digital)
  | "stimulus";          // Estímulo compartido (agrupa preguntas hijas)

export type OptionLayout = "grid-2" | "vertical" | "horizontal";

export type OpenSubtype =
  | "step_by_step"
  | "error_detection"
  | "comparison"
  | "hypothetical"
  | "essay";

export type VideoFeedbackMode = "immediate" | "at_timestamp" | "at_end";

export interface VideoCuePoint {
  id: string;
  timeSeconds: number;
  prompt: string;
  options?: Option[];
  explanation?: string;
}

export interface VideoEmbed {
  id: string;
  url: string;
  caption?: string;
  playbackScope?: "full" | "clip";
  startSeconds?: number;
  endSeconds?: number;
  feedbackMode?: VideoFeedbackMode;
  feedbackAtSeconds?: number;
  cuePoints?: VideoCuePoint[];
}

export interface TableCellData {
  text: string;
  isBlank?: boolean;
}

export type ContentBlock =
  | {
      id: string;
      type: "text";
      text: string; // Texto plano/enriquecido simple con $...$ inline y {{hueco}}
    }
  | {
      id: string;
      type: "math";
      latex: string; // Ecuación centrada estructurada
    }
  | {
      id: string;
      type: "image";
      src: string; // Ruta relativa (imagenes/...) o dataURL
      widthPercent: number; // 25 | 50 | 75 | 100
      caption?: string;
    }
  | {
      id: string;
      type: "table";
      hasHeader?: boolean;
      rows: TableCellData[][];
    }
  | {
      id: string;
      type: "video";
      video: VideoEmbed;
    };

export interface Option {
  id: string;
  text: string;
  isCorrect: boolean;
  image?: string;
  imageWidth?: number;
}

export interface MatchingPair {
  id: string;
  left: string;
  right: string;
}

export interface OrderingItem {
  id: string;
  text: string;
}

export interface Question {
  id: string;
  modality: QuestionModality; // "printable" (Físico/Papel) o "digital" (Solo Web/Interactivo)
  type: QuestionType;
  course: string;
  topic: string;
  subtopic?: string;
  difficulty: "Fácil" | "Media" | "Difícil";
  tags: string[];

  // Nuevo modelo estructurado por bloques visuales
  blocks: ContentBlock[];

  // Texto resumen opcional (mantenido para compatibilidad/búsqueda rápida)
  prompt?: string;

  // Opciones (multiple_choice, multiple_response, true_false)
  options: Option[];
  optionLayout?: OptionLayout;
  requireJustification?: boolean;

  // Emparejamiento / Conectar columnas
  matchingPairs?: MatchingPair[];
  matchingDistractors?: string[];
  matchingRightOrder?: { text: string; pairId?: string }[];

  // Ordenamiento
  orderingItems?: OrderingItem[];

  // Respuesta numérica
  numericAnswer?: string;
  numericUnit?: string;
  numericTolerance?: string;

  // Abierta / Desarrollo
  openResponseHeight?: number;
  openSubtype?: OpenSubtype;

  // Estímulo Compartido
  stimulusTitle?: string;
  stimulusRangeNote?: string;
  childQuestions?: Question[]; // Preguntas hijas agrupadas dentro del estímulo

  // Videos (compatibilidad directa y video_quiz)
  videos?: VideoEmbed[];

  explanation?: string;
  createdAt: string;
}

export interface QuizHeader {
  institution: string;
  course: string;
  title: string;
  teacher: string;
  date: string;
  instructions: string;
  showAnswerSheet: boolean;
}

export interface Quiz {
  id: string;
  mode: QuestionModality; // Modalidad del examen que se está armando: Físico o Digital
  header: QuizHeader;
  items: QuizItem[];
}

export interface QuizItem {
  instanceId: string;
  question: Question;
  points: number;
}

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  multiple_choice: "Opción Múltiple (Única)",
  multiple_response: "Múltiple Respuesta",
  true_false: "Verdadero / Falso",
  matching: "Emparejamiento",
  ordering: "Ordenamiento",
  fill_blanks: "Completar Espacios",
  numeric: "Respuesta Numérica",
  open: "Abierta / Desarrollo",
  video_quiz: "Video Interactivo",
  stimulus: "Estímulo / Contexto",
};

export const DIGITAL_ONLY_TYPES: QuestionType[] = ["video_quiz"];

export function isQuestionCompatibleWithMode(
  q: Question,
  mode: QuestionModality
): boolean {
  if (mode === "digital") return true;
  if (q.modality === "digital") return false;
  if (DIGITAL_ONLY_TYPES.includes(q.type)) return false;
  if (q.blocks?.some((b) => b.type === "video")) return false;
  if (q.videos && q.videos.length > 0) return false;
  return true;
}
