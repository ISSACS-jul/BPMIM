import { describe, it, expect } from 'vitest';
import { generarCuestionarioHtml } from './htmlQuizExporter';
import { Cuestionario } from '../types/quiz';

const cuestionarioEjemplo: Cuestionario = {
  id: 'qz-html-1',
  modo: 'digital',
  encabezado: {
    institucion: 'IE Nacional',
    curso: 'Física 10°',
    titulo: 'Evaluación Dinámica',
    docente: 'Prof. Julián',
    fecha: '2026-12-10',
    instrucciones: 'Responde todas las preguntas.',
    mostrarHojaRespuestas: false,
  },
  elementos: [
    {
      idInstancia: 'item-1',
      puntos: 5,
      pregunta: {
        id: 'q-1',
        modalidad: 'digital',
        tipo: 'multiple_choice',
        curso: 'Física 10°',
        tema: 'Leyes de Newton',
        dificultad: 'Media',
        etiquetas: ['fuerza'],
        bloques: [{ id: 'b-1', tipo: 'text', texto: '¿Cuál es la unidad de fuerza en el SI?' }],
        opciones: [
          { id: 'a', texto: 'Newton (N)', esCorrecta: true },
          { id: 'b', texto: 'Joule (J)', esCorrecta: false },
        ],
        creadoEn: '2026-12-10',
      },
    },
  ],
};

describe('htmlQuizExporter', () => {
  it('genera un documento HTML5 autocontenido con datos incrustados y motor interactivo', () => {
    const html = generarCuestionarioHtml(cuestionarioEjemplo, { timerMinutes: 30, shuffleQuestions: true });
    expect(html).toContain('<!DOCTYPE html>');
    expect(html).toContain('Evaluación Dinámica');
    expect(html).toContain('Newton (N)');
    expect(html).toContain('function renderIntro()');
    expect(html).toContain('"timerMinutes":30');
  });
});
