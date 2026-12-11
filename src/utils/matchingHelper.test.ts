import { describe, it, expect } from 'vitest';
import {
  construirOrdenEmparejamientoMezclado,
  obtenerDerechaEmparejamientoMezclada,
} from './matchingHelper';
import { Pregunta } from '../types/quiz';

describe('matchingHelper', () => {
  it('incluye todos los pares y distractores en el orden mezclado', () => {
    const pares = [
      { id: 'p1', izquierda: 'Fuerza', derecha: 'Newton' },
      { id: 'p2', izquierda: 'Energía', derecha: 'Joule' },
    ];
    const orden = construirOrdenEmparejamientoMezclado(pares, ['Watt']);
    expect(orden).toHaveLength(3);
    expect(orden.map((o) => o.texto).sort()).toEqual(['Joule', 'Newton', 'Watt']);
  });

  it('respeta ordenDerechaEmparejamiento guardado previamente en la pregunta', () => {
    const pregunta: Pregunta = {
      id: 'q1',
      modalidad: 'printable',
      tipo: 'matching',
      curso: 'Física',
      tema: 'Unidades',
      dificultad: 'Fácil',
      etiquetas: [],
      bloques: [],
      opciones: [],
      paresEmparejamiento: [{ id: 'p1', izquierda: 'Masa', derecha: 'Kilogramo' }],
      ordenDerechaEmparejamiento: [{ texto: 'Kilogramo', idPar: 'p1' }],
      creadoEn: '2026-12-01',
    };

    expect(obtenerDerechaEmparejamientoMezclada(pregunta)).toEqual([
      { texto: 'Kilogramo', idPar: 'p1' },
    ]);
  });
});
