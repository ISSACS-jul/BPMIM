import { describe, it, expect } from "vitest";
import { esPreguntaCompatibleConModalidad, Pregunta } from "./quiz";

const preguntaBase: Pregunta = {
  id: "q1",
  modalidad: "printable",
  tipo: "multiple_choice",
  curso: "Física 9°",
  tema: "Cinemática",
  dificultad: "Media",
  etiquetas: [],
  bloques: [{ id: "b1", tipo: "text", texto: "Calcula la velocidad." }],
  opciones: [
    { id: "o1", texto: "10 m/s", esCorrecta: true },
    { id: "o2", texto: "20 m/s", esCorrecta: false },
  ],
  creadoEn: "2026-12-01",
};

describe("esPreguntaCompatibleConModalidad", () => {
  it("acepta cualquier pregunta en modo digital", () => {
    expect(esPreguntaCompatibleConModalidad(preguntaBase, "digital")).toBe(true);
    expect(
      esPreguntaCompatibleConModalidad({ ...preguntaBase, tipo: "video_quiz" }, "digital")
    ).toBe(true);
  });

  it("rechaza preguntas digitales, video_quiz o con bloques de video en modo printable", () => {
    expect(esPreguntaCompatibleConModalidad(preguntaBase, "printable")).toBe(true);
    expect(
      esPreguntaCompatibleConModalidad({ ...preguntaBase, modalidad: "digital" }, "printable")
    ).toBe(false);
    expect(
      esPreguntaCompatibleConModalidad({ ...preguntaBase, tipo: "video_quiz" }, "printable")
    ).toBe(false);
    expect(
      esPreguntaCompatibleConModalidad(
        {
          ...preguntaBase,
          bloques: [
            {
              id: "v1",
              tipo: "video",
              video: { id: "vid1", url: "https://youtu.be/abc12345678" },
            },
          ],
        },
        "printable"
      )
    ).toBe(false);
  });
});
