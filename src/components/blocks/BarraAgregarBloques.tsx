import React, { useState, useRef } from "react";
import { ModalidadPregunta } from "../../types/quiz";
import { Type, Sigma, Image as ImageIcon, Table as TableIcon, Video } from "lucide-react";

interface BarraAgregarBloquesProps {
  modality: ModalidadPregunta;
  onAddText: () => void;
  onAddMath: () => void;
  onSelectImageFile: (file: File) => void;
  onAddTable: () => void;
  onAddVideo: (url: string, caption?: string) => void;
}

export const BarraAgregarBloques: React.FC<BarraAgregarBloquesProps> = ({
  modality,
  onAddText,
  onAddMath,
  onSelectImageFile,
  onAddTable,
  onAddVideo,
}) => {
  const [showVideoInput, setShowVideoInput] = useState(false);
  const [videoUrlInput, setVideoUrlInput] = useState("");
  const [videoCaptionInput, setVideoCaptionInput] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleConfirmVideo = () => {
    if (!videoUrlInput.trim()) return;
    onAddVideo(videoUrlInput.trim(), videoCaptionInput.trim() || undefined);
    setVideoUrlInput("");
    setVideoCaptionInput("");
    setShowVideoInput(false);
  };

  return (
    <>
      {showVideoInput && (
        <div className="p-3 rounded-xl bg-slate-900 border border-indigo-500/40 space-y-2 text-xs">
          <div className="font-semibold text-indigo-300">Añadir Video (YouTube, Vimeo o MP4)</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={videoUrlInput}
              onChange={(e) => setVideoUrlInput(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="rounded-lg px-2.5 py-1.5 bg-slate-850 border border-slate-700 text-slate-100"
            />
            <input
              type="text"
              value={videoCaptionInput}
              onChange={(e) => setVideoCaptionInput(e.target.value)}
              placeholder="Título o descripción (opcional)"
              className="rounded-lg px-2.5 py-1.5 bg-slate-850 border border-slate-700 text-slate-100"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowVideoInput(false)}
              className="px-3 py-1 rounded-lg bg-slate-800 text-slate-300 border border-slate-700"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleConfirmVideo}
              className="px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold"
            >
              Añadir Bloque de Video
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <span className="text-[11px] font-semibold text-slate-400">Añadir bloque:</span>
        <button
          type="button"
          onClick={onAddText}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-200 text-xs font-medium"
        >
          <Type className="w-3.5 h-3.5 text-sky-400" />
          <span>+ Texto</span>
        </button>

        <button
          type="button"
          onClick={onAddMath}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/40 text-sky-300 text-xs font-semibold"
        >
          <Sigma className="w-3.5 h-3.5" />
          <span>+ Ecuación</span>
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onSelectImageFile(f);
            e.target.value = "";
          }}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-xs font-medium"
        >
          <ImageIcon className="w-3.5 h-3.5" />
          <span>+ Imagen</span>
        </button>

        <button
          type="button"
          onClick={onAddTable}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-medium"
        >
          <TableIcon className="w-3.5 h-3.5" />
          <span>+ Tabla</span>
        </button>

        {modality === "digital" && (
          <button
            type="button"
            onClick={() => setShowVideoInput(!showVideoInput)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/40 text-indigo-300 text-xs font-medium"
          >
            <Video className="w-3.5 h-3.5" />
            <span>+ Video</span>
          </button>
        )}
      </div>
    </>
  );
};
