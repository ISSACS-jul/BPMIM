import { saveAs } from "file-saver";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
} from "docx";
import { Cuestionario } from "../../types/quiz";
import { ensureQuestionBlocks, blocksToExportText } from "../blockRenderer";
import { sanitizeFilename } from "./latexPreamble";
import { buildWordQuestionElements } from "./wordQuestionSections";

export async function exportToWord(
  cuestionario: Cuestionario,
  modo: "exam" | "solutions" = "exam"
) {
  const esSolucionario = modo === "solutions";

  const tablaEncabezado = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.NONE },
      left: { style: BorderStyle.NONE },
      right: { style: BorderStyle.NONE },
      bottom: { style: BorderStyle.SINGLE, size: 8, color: "1F3A5F" },
    },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            children: [
              new Paragraph({
                alignment: "center" as never,
                children: [
                  new TextRun({
                    text: cuestionario.encabezado.institucion.toUpperCase(),
                    bold: true,
                    size: 26,
                    color: "1F3A5F",
                  }),
                ],
              }),
              new Paragraph({
                alignment: "center" as never,
                children: [
                  new TextRun({
                    text: cuestionario.encabezado.titulo,
                    bold: true,
                    size: 22,
                    color: "1F3A5F",
                  }),
                ],
              }),
              new Paragraph({
                alignment: "center" as never,
                children: [
                  new TextRun({
                    text: `${cuestionario.encabezado.curso}  •  Docente: ${cuestionario.encabezado.docente}  •  Fecha: ${cuestionario.encabezado.fecha}`,
                    size: 18,
                    color: "4A5568",
                  }),
                ],
              }),
            ],
            width: { size: 100, type: WidthType.PERCENTAGE },
          }),
        ],
      }),
    ],
  });

  const hijos: unknown[] = [
    tablaEncabezado,
    new Paragraph({ text: "", spacing: { after: 120 } }),
    new Paragraph({
      children: [
        new TextRun({ text: "Estudiante: ", bold: true, color: "4A5568" }),
        new TextRun({
          text: "...........................................................................................   ",
        }),
        new TextRun({ text: "Grupo: ", bold: true, color: "4A5568" }),
        new TextRun({ text: "........................" }),
      ],
      spacing: { after: 180 },
    }),
    new Paragraph({
      children: [
        new TextRun({ text: "Instrucciones: ", bold: true, color: "1F3A5F" }),
        new TextRun({
          text: cuestionario.encabezado.instrucciones,
          italics: true,
          color: "4A5568",
        }),
      ],
      spacing: { after: 240 },
    }),
  ];

  let numPreguntaWord = 0;
  cuestionario.elementos.forEach((elemento) => {
    const pregunta = ensureQuestionBlocks(elemento.pregunta);
    const textoEnunciadoWord = blocksToExportText(pregunta.bloques, {
      mostrarRespuestasHuecos: esSolucionario,
    }).replace(/!\[.*?\]\(.*?\)/g, "[Imagen adjunta]");
    const esEstimulo = pregunta.tipo === "stimulus";
    if (!esEstimulo) numPreguntaWord += 1;

    hijos.push(
      new Paragraph({
        children: esEstimulo
          ? [
              new TextRun({
                text: `${pregunta.tituloEstimulo || "CONTEXTO COMPARTIDO"}${
                  pregunta.notaRangoEstimulo ? ` (${pregunta.notaRangoEstimulo})` : ""
                }: `,
                bold: true,
                size: 22,
                color: "B08D57",
              }),
              new TextRun({
                text: textoEnunciadoWord,
                size: 22,
              }),
            ]
          : [
              new TextRun({
                text: `${numPreguntaWord}. `,
                bold: true,
                size: 22,
                color: "1F3A5F",
              }),
              new TextRun({
                text: `(${elemento.puntos} pt${elemento.puntos > 1 ? "s" : ""}) `,
                italics: true,
                size: 18,
                color: "718096",
              }),
              new TextRun({
                text: textoEnunciadoWord,
                size: 22,
              }),
            ],
        spacing: { before: 180, after: 100 },
      })
    );

    hijos.push(...buildWordQuestionElements(pregunta, esSolucionario));
  });

  const doc = new Document({
    sections: [
      {
        properties: {},
        children: hijos as Paragraph[],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const nombreArchivo = `${sanitizeFilename(cuestionario.encabezado.titulo)}_${
    esSolucionario ? "Solucionario" : "Examen"
  }.docx`;
  saveAs(blob, nombreArchivo);
}

export function exportToPdf() {
  window.print();
}
