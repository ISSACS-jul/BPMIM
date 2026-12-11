import React, { useState, useEffect } from "react";
import { Question } from "../types/quiz";
import { getAllStoredImages, deleteImage, getDataFolderPath } from "../utils/imageStore";
import { TemaVisual } from "../utils/theme";
import { SettingsGeneralTab } from "./settings/SettingsGeneralTab";
import { SettingsImagesTab } from "./settings/SettingsImagesTab";
import { X, Settings, Image as ImageIcon, Check } from "lucide-react";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  questions: Question[];
  uiScale: number;
  onScaleChange: (newScale: number) => void;
  temaVisual: TemaVisual;
  onThemeChange: (newTheme: TemaVisual) => void;
  pageSize: number;
  onPageSizeChange: (newPageSize: number) => void;
  onOpenImport: () => void;
  onOpenExport: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  questions,
  uiScale,
  onScaleChange,
  temaVisual,
  onThemeChange,
  pageSize,
  onPageSizeChange,
  onOpenImport,
  onOpenExport,
}) => {
  const [activeTab, setActiveTab] = useState<"general" | "images">("general");
  const [images, setImages] = useState<{ name: string; dataUrl: string }[]>([]);
  const [storagePath, setStoragePath] = useState<string>("");
  const [notice, setNotice] = useState<string | null>(null);

  const loadImagesList = async () => {
    const list = await getAllStoredImages();
    setImages(list);
  };

  useEffect(() => {
    if (isOpen) {
      loadImagesList();
      getDataFolderPath().then(setStoragePath);
      setNotice(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleDeleteImage = async (imageName: string) => {
    await deleteImage(imageName);
    await loadImagesList();
    setNotice(`Imagen "${imageName}" eliminada del banco de datos.`);
    setTimeout(() => setNotice(null), 3500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-850 border border-slate-700 w-full max-w-4xl max-h-[88vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in duration-150">
        <div className="px-6 py-4 border-b border-slate-700 flex items-center justify-between shrink-0 bg-slate-900/50">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-sky-500/20 text-sky-400 border border-sky-500/30 flex items-center justify-center shadow-sm">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
                Opciones & Configuración
              </h2>
              <p className="text-xs text-slate-400">
                Personaliza la apariencia, temas ergonómicos, escala de interfaz y archivos
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-750 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 pt-3 flex items-center space-x-2 border-b border-slate-750 bg-slate-900/60">
          <button
            onClick={() => setActiveTab("general")}
            className={`pb-2.5 px-3.5 text-xs font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === "general"
                ? "border-sky-500 text-sky-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            <span>General & Apariencia</span>
          </button>
          <button
            onClick={() => setActiveTab("images")}
            className={`pb-2.5 px-3.5 text-xs font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === "images"
                ? "border-sky-500 text-sky-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Gestor de Imágenes del Banco ({images.length})</span>
          </button>
        </div>

        {notice && (
          <div className="mx-6 mt-4 p-3 bg-emerald-950/50 border border-emerald-800/60 rounded-xl text-xs text-emerald-300 flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        <div className="p-6 flex-1 overflow-y-auto space-y-6">
          {activeTab === "general" ? (
            <SettingsGeneralTab
              uiScale={uiScale}
              onScaleChange={onScaleChange}
              temaVisual={temaVisual}
              onThemeChange={onThemeChange}
              pageSize={pageSize}
              onPageSizeChange={onPageSizeChange}
              storagePath={storagePath}
              onClose={onClose}
              onOpenImport={onOpenImport}
              onOpenExport={onOpenExport}
            />
          ) : (
            <SettingsImagesTab
              images={images}
              questions={questions}
              onDeleteImage={handleDeleteImage}
            />
          )}
        </div>

        <div className="px-6 py-3.5 bg-slate-850 border-t border-slate-700 flex items-center justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-750 border border-slate-700 rounded-lg transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
