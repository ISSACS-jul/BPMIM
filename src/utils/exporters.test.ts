import { describe, it, expect } from "vitest";
import { generateLatexCode } from "./exporters";
import { Cuestionario } from "../types/quiz";

const cuestionarioMock: Cuestionario = {
  id: "qz1",
  modo: "printable",
  encabezado: {
    institucion: "Colegio Nacional",
    curso: "9°",
    titulo: "Parcial de Cinemática",
    docente: "Prof. Julián",
    fecha: "2026-12-10",
    instrucciones: "Resuelve mostrando procedimiento.",
    mostrarHojaRespuestas: false,
  },
  elementos: [
    {
      idInstancia: "i1",
      puntos: 2.5,
      pregunta: {
        id: "q1",
        modalidad: "printable",
        tipo: "multiple_choice",
        curso: "Física",
        tema: "MRU",
        dificultad: "Fácil",
        etiquetas: [],
        bloques: [
          {
            id: "b1",
            tipo: "text",
            texto: "Si $v = 10$ m/s durante $2$ s, la distancia es:",
          },
        ],
        opciones: [
          { id: "o1", texto: "20 m", esCorrecta: true },
          { id: "o2", texto: "5 m", esCorrecta: false },
        ],
        creadoEn: "2026-12-10",
      },
    },
  ],
};

describe("exporters (LaTeX)", () => {
  it("genera documento LaTeX válido con encabezado y preguntas", () => {
    const tex = generateLatexCode(cuestionarioMock, "exam");
    expect(tex).toContain("\\documentclass");
    expect(tex).toContain("Parcial de Cinemática");
    expect(tex).toContain("20 m");
  });
});
