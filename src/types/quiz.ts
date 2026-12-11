export type ModalidadPregunta = "printable" | "digital";

export type TipoPregunta =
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

export type DisposicionOpciones = "grid-2" | "vertical" | "horizontal";

export type SubtipoAbierta =
  | "step_by_step"
  | "error_detection"
  | "comparison"
  | "hypothetical"
  | "essay";

export type ModoRetroalimentacionVideo = "immediate" | "at_timestamp" | "at_end";

export interface PuntoControlVideo {
  id: string;
  segundos: number;
  enunciado: string;
  opciones?: Opcion[];
  explicacion?: string;
}

export interface VideoIncrustado {
  id: string;
  url: string;
  leyenda?: string;
  alcanceReproduccion?: "full" | "clip";
  segundoInicio?: number;
  segundoFin?: number;
  modoRetroalimentacion?: ModoRetroalimentacionVideo;
  retroalimentacionEnSegundos?: number;
  puntosControl?: PuntoControlVideo[];
}

export interface CeldaTabla {
  texto: string;
  esHueco?: boolean;
}

export type BloqueContenido =
  | {
      id: string;
      tipo: "text";
      texto: string; // Texto plano/enriquecido simple con $...$ inline y {{hueco}}
    }
  | {
      id: string;
      tipo: "math";
      latex: string; // Ecuación centrada estructurada
    }
  | {
      id: string;
      tipo: "image";
      src: string; // Ruta relativa (imagenes/...) o dataURL
      anchoPorcentaje: number; // 25 | 50 | 75 | 100
      leyenda?: string;
    }
  | {
      id: string;
      tipo: "table";
      tieneEncabezado?: boolean;
      filas: CeldaTabla[][];
    }
  | {
      id: string;
      tipo: "video";
      video: VideoIncrustado;
    };

export interface Opcion {
  id: string;
  texto: string;
  esCorrecta: boolean;
  imagen?: string;
  anchoImagen?: number;
}

export interface ParEmparejamiento {
  id: string;
  izquierda: string;
  derecha: string;
}

export interface ElementoOrdenamiento {
  id: string;
  texto: string;
}

export interface Pregunta {
  id: string;
  modalidad: ModalidadPregunta; // "printable" (Físico/Papel) o "digital" (Solo Web/Interactivo)
  tipo: TipoPregunta;
  curso: string;
  tema: string;
  subtema?: string;
  dificultad: "Fácil" | "Media" | "Difícil";
  etiquetas: string[];

  // Modelo estructurado por bloques visuales
  bloques: BloqueContenido[];

  // Texto resumen opcional (mantenido para compatibilidad/búsqueda rápida)
  enunciado?: string;

  // Opciones (multiple_choice, multiple_response, true_false)
  opciones: Opcion[];
  disposicionOpciones?: DisposicionOpciones;
  requiereJustificacion?: boolean;

  // Emparejamiento / Conectar columnas
  paresEmparejamiento?: ParEmparejamiento[];
  distractoresEmparejamiento?: string[];
  ordenDerechaEmparejamiento?: { texto: string; idPar?: string }[];

  // Ordenamiento
  elementosOrdenamiento?: ElementoOrdenamiento[];

  // Respuesta numérica
  respuestaNumerica?: string;
  unidadNumerica?: string;
  toleranciaNumerica?: string;

  // Abierta / Desarrollo
  altoRespuestaAbierta?: number;
  subtipoAbierta?: SubtipoAbierta;

  // Estímulo Compartido
  tituloEstimulo?: string;
  notaRangoEstimulo?: string;
  preguntasHijas?: Pregunta[];

  // Videos (compatibilidad directa y video_quiz)
  videos?: VideoIncrustado[];

  explicacion?: string;
  creadoEn: string;
}

export interface EncabezadoCuestionario {
  institucion: string;
  curso: string;
  titulo: string;
  docente: string;
  fecha: string;
  instrucciones: string;
  mostrarHojaRespuestas: boolean;
}

export interface ElementoCuestionario {
  idInstancia: string;
  pregunta: Pregunta;
  puntos: number;
}

export interface Cuestionario {
  id: string;
  modo: ModalidadPregunta;
  encabezado: EncabezadoCuestionario;
  elementos: ElementoCuestionario[];
}

export const ETIQUETAS_TIPO_PREGUNTA: Record<TipoPregunta, string> = {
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

export const TIPOS_SOLO_DIGITALES: TipoPregunta[] = ["video_quiz"];

export function esPreguntaCompatibleConModalidad(
  pregunta: Pregunta,
  modo: ModalidadPregunta
): boolean {
  if (modo === "digital") return true;
  if (pregunta.modalidad === "digital") return false;
  if (TIPOS_SOLO_DIGITALES.includes(pregunta.tipo)) return false;
  if (pregunta.bloques?.some((b) => b.tipo === "video")) return false;
  if (pregunta.videos && pregunta.videos.length > 0) return false;
  return true;
}

// Aliases de transición durante la migración gradual
export type QuestionModality = ModalidadPregunta;
export type QuestionType = TipoPregunta;
export type OptionLayout = DisposicionOpciones;
export type OpenSubtype = SubtipoAbierta;
export type VideoFeedbackMode = ModoRetroalimentacionVideo;
export type VideoCuePoint = PuntoControlVideo;
export type VideoEmbed = VideoIncrustado;
export type TableCellData = CeldaTabla;
export type ContentBlock = BloqueContenido;
export type Option = Opcion;
export type MatchingPair = ParEmparejamiento;
export type OrderingItem = ElementoOrdenamiento;
export type Question = Pregunta;
export type QuizHeader = EncabezadoCuestionario;
export type QuizItem = ElementoCuestionario;
export type Quiz = Cuestionario;
export const QUESTION_TYPE_LABELS = ETIQUETAS_TIPO_PREGUNTA;
export const DIGITAL_ONLY_TYPES = TIPOS_SOLO_DIGITALES;
export const isQuestionCompatibleWithMode = esPreguntaCompatibleConModalidad;
