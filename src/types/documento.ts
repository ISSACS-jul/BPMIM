export type TipoBloque =
  | 'portada'
  | 'texto'
  | 'tarjetas_concepto'
  | 'caja_formula'
  | 'ejemplo_paso_a_paso'
  | 'tabla'
  | 'tarjetas_info'
  | 'preguntas'
  | 'caja_alerta'
  | 'imagen'
  | 'video'
  | 'separador';

export interface EncabezadoDocumento {
  institucion: string;
  grado: string;
  titulo: string;
  subtitulo: string;
  docente: string;
  fecha: string;
}

export interface PieDocumento {
  textoIzquierda: string;
  textoDerecha: string;
  mostrarPaginacion: boolean;
}

export interface EstiloDocumento {
  colorPrimario: string;
  colorSecundario: string;
  colorAcento: string;
  familiaFuente: 'sans' | 'serif' | 'mono';
  tamanoTexto: number;
  interlineado: number;
  margenSuperior: number;
  margenInferior: number;
  margenIzquierdo: number;
  margenDerecho: number;
  tamanoPagina: 'letter' | 'a4' | 'legal';
}

export interface BloquePortada {
  id: string;
  tipo: 'portada';
  titulo: string;
  subtitulo: string;
  etiqueta: string;
  variante: 'gradiente' | 'minimal' | 'dividida';
}

export interface BloqueTexto {
  id: string;
  tipo: 'texto';
  titulo?: string;
  contenido: string;
  alineacion: 'left' | 'center' | 'right' | 'justify';
}

export interface TarjetaConcepto {
  id: string;
  titulo: string;
  descripcion: string;
  formula?: string;
  icono?: string;
  color: string;
}

export interface BloqueTarjetasConcepto {
  id: string;
  tipo: 'tarjetas_concepto';
  titulo?: string;
  columnas: 2 | 3;
  tarjetas: TarjetaConcepto[];
}

export interface BloqueCajaFormula {
  id: string;
  tipo: 'caja_formula';
  titulo: string;
  formula: string;
  descripcion?: string;
  variables?: { simbolo: string; significado: string }[];
  variante: 'azul' | 'esmeralda' | 'morado' | 'ambar';
}

export interface PasoEjemplo {
  id: string;
  numero: number;
  titulo: string;
  explicacion: string;
  expresion?: string;
}

export interface BloqueEjemploPasoAPaso {
  id: string;
  tipo: 'ejemplo_paso_a_paso';
  titulo: string;
  enunciado: string;
  pasos: PasoEjemplo[];
  respuestaFinal: string;
}

export interface BloqueTabla {
  id: string;
  tipo: 'tabla';
  titulo?: string;
  encabezados: string[];
  filas: string[][];
  estiloEncabezado: 'oscuro' | 'color' | 'sutil';
  rayado: boolean;
}

export interface TarjetaInfo {
  id: string;
  etiqueta: string;
  valor: string;
  detalle?: string;
}

export interface BloqueTarjetasInfo {
  id: string;
  tipo: 'tarjetas_info';
  titulo?: string;
  tarjetas: TarjetaInfo[];
}

export interface OpcionPregunta {
  id: string;
  letra: string;
  texto: string;
  esCorrecta: boolean;
}

export interface Pregunta {
  id: string;
  numero: number;
  tipoPregunta: 'opcion_multiple' | 'abierta' | 'verdadero_falso' | 'emparejar';
  enunciado: string;
  formula?: string;
  opciones?: OpcionPregunta[];
  lineasRespuesta?: number;
  puntaje?: number;
  explicacion?: string;
}

export interface BloquePreguntas {
  id: string;
  tipo: 'preguntas';
  titulo: string;
  instrucciones?: string;
  mostrarPuntaje: boolean;
  mostrarRespuestas: boolean;
  columnas: 1 | 2;
  preguntas: Pregunta[];
}

export interface BloqueCajaAlerta {
  id: string;
  tipo: 'caja_alerta';
  variante: 'info' | 'advertencia' | 'consejo' | 'importante';
  titulo: string;
  contenido: string;
}

export interface BloqueImagen {
  id: string;
  tipo: 'imagen';
  url: string;
  pieDeFoto?: string;
  ancho: number;
  alineacion: 'left' | 'center' | 'right';
  bordeRedondeado: boolean;
  sombra: boolean;
}

export interface BloqueVideo {
  id: string;
  tipo: 'video';
  url: string;
  titulo?: string;
  descripcion?: string;
  mostrarQrEnImpresion: boolean;
}

export interface BloqueSeparador {
  id: string;
  tipo: 'separador';
  estilo: 'linea' | 'punteado' | 'espacio' | 'salto_pagina';
  altura: number;
}

export type BloqueDocumento =
  | BloquePortada
  | BloqueTexto
  | BloqueTarjetasConcepto
  | BloqueCajaFormula
  | BloqueEjemploPasoAPaso
  | BloqueTabla
  | BloqueTarjetasInfo
  | BloquePreguntas
  | BloqueCajaAlerta
  | BloqueImagen
  | BloqueVideo
  | BloqueSeparador;

export interface Documento {
  id: string;
  encabezado: EncabezadoDocumento;
  pie: PieDocumento;
  estilo: EstiloDocumento;
  bloques: BloqueDocumento[];
  actualizadoEn: string;
}

export interface PlantillaPreajuste {
  id: string;
  nombre: string;
  descripcion: string;
  categoria: string;
  icono: string;
  documento: Omit<Documento, 'id' | 'actualizadoEn'>;
}
