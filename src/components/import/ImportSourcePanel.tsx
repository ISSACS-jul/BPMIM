import React, { useState } from "react";
import { Upload, FileText, Archive } from "lucide-react";

interface ImportSourcePanelProps {
  tab: "file" | "paste";
  onTabChange: (tab: "file" | "paste") => void;
  rawJson: string;
  onPasteChange: (text: string) => void;
  onFileSelected: (file: File) => void;
  isProcessing: boolean;
}

export const ImportSourcePanel: React.FC<ImportSourcePanelProps> = ({
  tab,
  onTabChange,
  rawJson,
  onPasteChange,
  onFileSelected,
  isProcessing,
}) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFileSelected(file);
    e.target.value = "";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) onFileSelected(file);
  };

  return (
    <>
      <div className="flex items-center space-x-2 border-b border-dark-750 -mx-6 px-6 pb-0">
        <button
          onClick={() => onTabChange("file")}
          className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
            tab === "file"
              ? "border-brand-500 text-brand-400"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <Archive className="w-3.5 h-3.5 text-emerald-400" />
          <span>Seleccionar o Arrastrar Archivo</span>
        </button>
        <button
          onClick={() => onTabChange("paste")}
          className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
            tab === "paste"
              ? "border-brand-500 text-brand-400"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Pegar Texto JSON Directo</span>
        </button>
      </div>

      {tab === "file" ? (
        <label
          htmlFor="importFileInput"
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
            isDragging
              ? "border-brand-400 bg-brand-950/40 scale-[1.01]"
              : "border-dark-700 hover:border-brand-500 bg-dark-900/40 hover:bg-dark-900/70"
          }`}
        >
          <div className="w-12 h-12 rounded-xl bg-brand-600/10 text-brand-400 flex items-center justify-center mb-3 transition-transform">
            <Upload className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-slate-200">
            {isProcessing
              ? "Procesando archivo..."
              : isDragging
              ? "¡Suelta tu archivo aquí!"
              : "Haz clic para buscar o arrastra tu archivo aquí"}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Formatos admitidos: <strong>.json</strong> (texto) y <strong>.zip</strong> (banco completo con imágenes)
          </p>
          <input
            id="importFileInput"
            type="file"
            accept=".json,.zip,application/json,application/zip,application/x-zip-compressed,text/plain"
            onChange={handleFileInputChange}
            className="hidden"
            disabled={isProcessing}
          />
        </label>
      ) : (
        <div className="space-y-2">
          <label className="text-xs font-medium text-slate-300">
            Pega el código JSON de tu respaldo:
          </label>
          <textarea
            rows={6}
            value={rawJson}
            onChange={(e) => onPasteChange(e.target.value)}
            placeholder='[ { "id": "...", "prompt": "...", "options": [...] } ]'
            className="w-full bg-dark-900 border border-dark-700 rounded-xl p-3 text-xs font-mono text-slate-200 focus:outline-none focus:border-brand-500"
          />
        </div>
      )}
    </>
  );
};
