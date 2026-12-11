import { saveImage, fileToDataUrl } from "./imageStore";
import { buildImageMarkdown } from "./imageSize";

export async function processAndSaveImage(
  archivo: File | Blob,
  nombrePersonalizado?: string,
  anchoPorcentaje: number = 50
): Promise<{ markdownTag: string; path: string }> {
  const dataUrl = await fileToDataUrl(archivo);
  const extension = (archivo as File).name?.split(".").pop() || "png";
  const marcaTiempo = Date.now();
  const nombreArchivo = nombrePersonalizado
    ? `${nombrePersonalizado}.${extension}`
    : `img_${marcaTiempo}.${extension}`;

  const rutaRelativa = await saveImage(nombreArchivo, dataUrl);
  const textoAlt = `Figura_${marcaTiempo.toString().slice(-4)}`;
  const etiquetaMarkdown = buildImageMarkdown(textoAlt, rutaRelativa, anchoPorcentaje);

  return { markdownTag: etiquetaMarkdown, path: rutaRelativa };
}

export function handleClipboardImage(
  evento: React.ClipboardEvent<HTMLTextAreaElement>,
  textoActual: string,
  establecerTexto: (nuevoTexto: string) => void,
  alInsertarImagen?: (info: string) => void,
  anchoPorcentaje: number = 50
): boolean {
  const elementos = evento.clipboardData?.items;
  if (!elementos) return false;

  for (let i = 0; i < elementos.length; i++) {
    const elemento = elementos[i];
    if (elemento.type.indexOf("image") !== -1) {
      evento.preventDefault();
      const blob = elemento.getAsFile();
      if (!blob) return false;

      processAndSaveImage(blob, undefined, anchoPorcentaje)
        .then(({ markdownTag, path }) => {
          const areaTexto = evento.target as HTMLTextAreaElement;
          const inicio = areaTexto.selectionStart || textoActual.length;
          const fin = areaTexto.selectionEnd || textoActual.length;

          const textoActualizado =
            textoActual.substring(0, inicio) + markdownTag + textoActual.substring(fin);
          establecerTexto(textoActualizado);

          if (alInsertarImagen) {
            alInsertarImagen(`Imagen agregada al banco (${anchoPorcentaje}%): ${path}`);
          }
        })
        .catch((error) => {
          console.error("Error al procesar imagen del portapapeles:", error);
        });

      return true;
    }
  }

  return false;
}
