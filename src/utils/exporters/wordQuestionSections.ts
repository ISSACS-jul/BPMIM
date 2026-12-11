import {
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
} from "docx";
import { Pregunta } from "../../types/quiz";
import { getShuffledMatchingRight } from "../matchingHelper";

function limpiarTextoWord(cadena: string): string {
  if (!cadena) return "";
  return cadena.replace(/!\[.*?\]\(.*?\)/g, "[Imagen adjunta]");
}

export function buildWordQuestionElements(
  pregunta: Pregunta,
  esSolucionario: boolean
): unknown[] {
  const elementos: unknown[] = [];

  if (pregunta.videos && pregunta.videos.length > 0) {
    pregunta.videos.forEach((video) => {
      elementos.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `    [Video${video.leyenda ? ` - ${video.leyenda}` : ""}: ${video.url}]`,
              italics: true,
              size: 18,
              color: "2B6CB0",
            }),
          ],
          spacing: { after: 60 },
        })
      );
    });
  }

  if (pregunta.tipo === "stimulus") {
    return elementos;
  }

  if (pregunta.tipo === "open") {
    const cuadro = new Table({
      width: { size: 95, type: WidthType.PERCENTAGE },
      borders: {
        left: { style: BorderStyle.SINGLE, size: 18, color: "B08D57" },
        top: { style: BorderStyle.SINGLE, size: 4, color: "C9D1DB" },
        right: { style: BorderStyle.SINGLE, size: 4, color: "C9D1DB" },
        bottom: { style: BorderStyle.SINGLE, size: 4, color: "C9D1DB" },
      },
      rows: [
        new TableRow({
          height: { value: 1400, rule: "atleast" as never },
          children: [
            new TableCell({
              children: [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: "[Espacio para procedimiento y respuesta]",
                      color: "A0AEC0",
                      italics: true,
                      size: 18,
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      ],
    });
    elementos.push(cuadro);
  } else if (pregunta.tipo === "matching" && pregunta.paresEmparejamiento) {
    const pares = pregunta.paresEmparejamiento;
    const columnaDerecha = getShuffledMatchingRight(pregunta);
    const maxFilas = Math.max(pares.length, columnaDerecha.length);
    for (let i = 0; i < maxFilas; i++) {
      const itemIzq = pares[i];
      const itemDer = columnaDerecha[i];
      const cajaRespuesta = itemIzq
        ? esSolucionario
          ? `[ ${String.fromCharCode(
              65 +
                Math.max(
                  0,
                  columnaDerecha.findIndex((r) => r.idPar === itemIzq.id)
                )
            )} ]`
          : "[   ]"
        : "     ";
      elementos.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `    ${
                itemIzq
                  ? `${i + 1}. ${limpiarTextoWord(itemIzq.izquierda)}   ${cajaRespuesta}`
                  : "                              "
              }      ${
                itemDer
                  ? `${String.fromCharCode(65 + i)}. ${limpiarTextoWord(itemDer.texto)}`
                  : ""
              }`,
              size: 20,
            }),
          ],
          spacing: { after: 60 },
        })
      );
    }
  } else if (pregunta.tipo === "ordering" && pregunta.elementosOrdenamiento) {
    pregunta.elementosOrdenamiento.forEach((itemOrden) => {
      elementos.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `    [   ]  ${limpiarTextoWord(itemOrden.texto)}`,
              size: 20,
            }),
          ],
          spacing: { after: 60 },
        })
      );
    });
  } else if (pregunta.tipo === "numeric") {
    elementos.push(
      new Paragraph({
        children: [
          new TextRun({
            text: `    Respuesta: ${
              esSolucionario
                ? `${pregunta.respuestaNumerica || ""} ${pregunta.unidadNumerica || ""}`
                : `________________  ${pregunta.unidadNumerica || ""}`
            }`,
            bold: true,
            size: 20,
            color: esSolucionario ? "1F3A5F" : "2D3748",
          }),
        ],
        spacing: { after: 80 },
      })
    );
  } else if (pregunta.tipo !== "fill_blanks") {
    const etiquetas = ["A", "B", "C", "D", "E", "F"];
    pregunta.opciones.forEach((opcion, indiceOpcion) => {
      const marcaCorrecta = esSolucionario && opcion.esCorrecta;
      elementos.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `    ${etiquetas[indiceOpcion]}.  `,
              bold: true,
              color: marcaCorrecta ? "1F3A5F" : "2D3748",
            }),
            new TextRun({
              text: limpiarTextoWord(opcion.texto),
              bold: marcaCorrecta,
              color: marcaCorrecta ? "1F3A5F" : "2D3748",
            }),
            marcaCorrecta
              ? new TextRun({
                  text: "  ✓ [Respuesta Correcta]",
                  bold: true,
                  color: "2B6CB0",
                })
              : new TextRun({ text: "" }),
          ],
          spacing: { after: 60 },
        })
      );
    });
  }

  if (esSolucionario && pregunta.explicacion) {
    elementos.push(
      new Paragraph({
        children: [
          new TextRun({
            text: `    Criterio/Solución: ${limpiarTextoWord(pregunta.explicacion)}`,
            italics: true,
            color: "1F3A5F",
            size: 20,
          }),
        ],
        spacing: { before: 80, after: 160 },
      })
    );
  }

  return elementos;
}
