import { ParEmparejamiento, Pregunta } from "../types/quiz";

export interface ItemEmparejamientoDerecho {
  texto: string;
  idPar?: string;
}

/**
 * Construye una lista mezclada aleatoriamente de la Columna B (respuestas + distractores),
 * garantizando que no quede en el orden trivial 1->A, 2->B cuando hay 2 o más pares.
 */
export function construirOrdenEmparejamientoMezclado(
  pares: ParEmparejamiento[],
  distractores: string[] = []
): ItemEmparejamientoDerecho[] {
  const elementos: ItemEmparejamientoDerecho[] = [
    ...pares.map((p) => ({ texto: p.derecha, idPar: p.id })),
    ...distractores.filter((d) => d.trim()).map((d) => ({ texto: d.trim() })),
  ];

  if (elementos.length <= 1) return elementos;

  const mezclado = [...elementos];
  for (let i = mezclado.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [mezclado[i], mezclado[j]] = [mezclado[j], mezclado[i]];
  }

  // Evitar que todos queden en la misma posición original si hay >= 2 pares
  const todosIguales =
    pares.length >= 2 &&
    pares.every((p, idx) => mezclado[idx]?.idPar === p.id);
  if (todosIguales) {
    [mezclado[0], mezclado[1]] = [mezclado[1], mezclado[0]];
  }

  return mezclado;
}

/**
 * Obtiene la Columna B en su orden mezclado (usando ordenDerechaEmparejamiento si existe,
 * o generando un orden mezclado determinista basado en el ID de la pregunta).
 */
export function obtenerDerechaEmparejamientoMezclada(pregunta: Pregunta): ItemEmparejamientoDerecho[] {
  const pares = pregunta.paresEmparejamiento || [];
  const distractores = pregunta.distractoresEmparejamiento || [];

  if (pregunta.ordenDerechaEmparejamiento && pregunta.ordenDerechaEmparejamiento.length > 0) {
    return pregunta.ordenDerechaEmparejamiento.map((item) => ({
      texto: item.texto,
      idPar: item.idPar,
    }));
  }

  const elementos: ItemEmparejamientoDerecho[] = [
    ...pares.map((p) => ({ texto: p.derecha, idPar: p.id })),
    ...distractores.filter((d) => d.trim()).map((d) => ({ texto: d.trim() })),
  ];

  if (elementos.length <= 1) return elementos;

  const semilla = pregunta.id.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return elementos.map(
    (_, idx) => elementos[(idx + (semilla % (elementos.length - 1)) + 1) % elementos.length]
  );
}

// Aliases de compatibilidad
export type MatchingRightItem = ItemEmparejamientoDerecho;
export const buildShuffledMatchingOrder = construirOrdenEmparejamientoMezclado;
export const getShuffledMatchingRight = obtenerDerechaEmparejamientoMezclada;
