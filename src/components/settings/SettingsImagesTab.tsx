import React, { useState } from "react";
import { Pregunta } from "../../types/quiz";
import { getQuestionPlainText } from "../../utils/blockRenderer";
import { Image as ImageIcon, Trash2, Check, Info, AlertTriangle } from "lucide-react";

interface SettingsImagesTabProps {
  images: { name: string; dataUrl: string }[];
  questions: Pregunta[];
  onDeleteImage: (imageName: string) => Promise<void>;
}

export const SettingsImagesTab: React.FC<SettingsImagesTabProps> = ({
  images,
  questions,
  onDeleteImage,
}) => {
  const [selectedImageToDelete, setSelectedImageToDelete] = useState<string | null>(null);

  const getImageLinks = (imageName: string) => {
    const clean = imageName.replace(/^(imagenes\/|images\/)/, "");
    return questions.filter((q) => {
      const blockImgs = (q.bloques || [])
        .filter((b): b is Extract<typeof b, { tipo: "image" }> => b.tipo === "image")
        .map((b) => b.src)
        .join(" ");
      const optImgs = q.opciones.map((o) => o.imagen || "").join(" ");
      const qText =
        getQuestionPlainText(q) +
        " " +
        blockImgs +
        " " +
        optImgs +
        " " +
        (q.explicacion || "") +
        " " +
        q.opciones.map((o) => o.texto).join(" ");
      return (
        qText.includes(clean) ||
        qText.includes(`imagenes/${clean}`) ||
        qText.includes(`images/${clean}`)
      );
    });
  };

  const handleConfirmDelete = async () => {
    if (!selectedImageToDelete) return;
    const target = selectedImageToDelete;
    setSelectedImageToDelete(null);
    await onDeleteImage(target);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>
          Total de imágenes almacenadas: <strong>{images.length}</strong>
        </span>
        <span className="text-[11px] text-slate-500">
          Puedes borrar imágenes que ya no utilices para liberar espacio
        </span>
      </div>

      {images.length === 0 ? (
        <div className="p-12 text-center bg-slate-900/40 border border-dashed border-slate-750 rounded-2xl">
          <ImageIcon className="w-12 h-12 text-slate-600 mx-auto mb-3 stroke-1" />
          <p className="text-sm font-medium text-slate-300">
            No hay imágenes almacenadas en el banco
          </p>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Cuando pegues o insertes imágenes en las preguntas, aparecerán listadas aquí con su vinculación.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {images.map((img) => {
            const linkedQuestions = getImageLinks(img.name);
            const isLinked = linkedQuestions.length > 0;

            return (
              <div
                key={img.name}
                className="p-3.5 bg-slate-900 border border-slate-750 rounded-xl flex items-start gap-3.5 hover:border-slate-600 transition-colors"
              >
                <div className="w-20 h-20 bg-slate-950 border border-slate-700 rounded-lg overflow-hidden shrink-0 flex items-center justify-center">
                  <img
                    src={img.dataUrl}
                    alt={img.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-between h-full">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="text-xs font-mono font-medium text-slate-200 truncate"
                        title={img.name}
                      >
                        {img.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedImageToDelete(img.name)}
                        className="p-1 text-slate-500 hover:text-rose-400 hover:bg-rose-950/40 rounded transition-colors"
                        title="Borrar esta imagen del banco de datos"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="mt-1.5">
                      {isLinked ? (
                        <div className="space-y-1">
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-950/70 border border-emerald-800/60 text-emerald-400 inline-flex items-center gap-1">
                            <Check className="w-2.5 h-2.5" />
                            Vinculada a {linkedQuestions.length}{" "}
                            {linkedQuestions.length === 1 ? "pregunta" : "preguntas"}
                          </span>
                          <p className="text-[10px] text-slate-400 line-clamp-2 mt-0.5">
                            {linkedQuestions
                              .map((q) => getQuestionPlainText(q).slice(0, 40) + "...")
                              .join(", ")}
                          </p>
                        </div>
                      ) : (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-950/70 border border-amber-800/60 text-amber-400 inline-flex items-center gap-1">
                          <Info className="w-2.5 h-2.5" />
                          Huérfana (Sin vincular a ninguna pregunta)
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedImageToDelete && (
        <div className="fixed inset-0 z-60 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-slate-850 border border-rose-900/60 max-w-md w-full rounded-2xl p-6 space-y-4 shadow-2xl animate-in fade-in">
            <div className="flex items-center gap-3 text-rose-400">
              <AlertTriangle className="w-6 h-6" />
              <h3 className="text-base font-bold text-slate-100">
                ¿Eliminar imagen del banco?
              </h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Esta acción eliminará el archivo{" "}
              <strong className="text-white font-mono">{selectedImageToDelete}</strong>{" "}
              permanentemente del almacenamiento de datos y del disco.
            </p>
            {getImageLinks(selectedImageToDelete).length > 0 && (
              <div className="p-3 bg-amber-950/40 border border-amber-800/60 rounded-xl text-xs text-amber-300">
                ⚠️ Atención: Esta imagen está actualmente vinculada a{" "}
                <strong>{getImageLinks(selectedImageToDelete).length} pregunta(s)</strong>. Si la
                borras, en dichas preguntas dejará de mostrarse.
              </div>
            )}
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedImageToDelete(null)}
                className="px-4 py-2 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-750 border border-slate-700 rounded-lg"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 rounded-lg shadow-sm"
              >
                Sí, eliminar imagen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
