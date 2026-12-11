import React, { useState, useRef, useEffect } from "react";
import { FileText, FileCode, Printer, Globe, ChevronDown, Download } from "lucide-react";

interface QuizBarraExportacionProps {
  itemsCount: number;
  totalPoints: number;
  previewMode: "exam" | "solutions";
  onExportPdf: () => void;
  onOpenLatexModal: (mode: "exam" | "solutions") => void;
  onExportWord: (mode: "exam" | "solutions") => void;
  onOpenExportHtml: () => void;
}

export const QuizBarraExportacion: React.FC<QuizBarraExportacionProps> = ({
  itemsCount,
  totalPoints,
  previewMode,
  onExportPdf,
  onOpenLatexModal,
  onExportWord,
  onOpenExportHtml,
}) => {
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  const exportDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (exportDropdownRef.current && !exportDropdownRef.current.contains(e.target as Node)) {
        setIsExportMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="p-3 flex flex-wrap items-center justify-between gap-3 shrink-0 bg-slate-850 border-t border-slate-750">
      <div className="text-xs flex items-center space-x-3 text-slate-400">
        <span>
          Preguntas: <strong className="text-slate-100">{itemsCount}</strong>
        </span>
        <span className="text-slate-600">•</span>
        <span>
          Total Puntos: <strong className="text-sky-400">{totalPoints}</strong>
        </span>
      </div>

      <div className="relative" ref={exportDropdownRef}>
        <button
          type="button"
          disabled={itemsCount === 0}
          onClick={() => setIsExportMenuOpen(!isExportMenuOpen)}
          className="flex items-center space-x-2 px-4 py-2 text-xs font-semibold text-white rounded-lg transition-all active:scale-95 disabled:opacity-40 bg-sky-600 hover:bg-sky-500 shadow-sm hover:shadow-sky-500/20"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Exportar Examen</span>
          <ChevronDown className="w-3.5 h-3.5 ml-0.5" />
        </button>

        {isExportMenuOpen && (
          <div className="absolute right-0 bottom-full mb-2 w-64 rounded-xl shadow-2xl p-1.5 space-y-1 z-30 bg-slate-850 border border-slate-700">
            <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-750">
              Opciones de Exportación
            </div>

            <button
              type="button"
              onClick={() => {
                setIsExportMenuOpen(false);
                onExportPdf();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs rounded-lg transition-colors text-left text-slate-200 hover:bg-slate-750 hover:text-white"
            >
              <Printer className="w-4 h-4 shrink-0 text-rose-400" />
              <div>
                <div className="font-medium">Imprimir / PDF</div>
                <div className="text-[10px] text-slate-400">Impresión directa o guardar PDF</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsExportMenuOpen(false);
                onOpenLatexModal(previewMode);
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs rounded-lg transition-colors text-left text-slate-200 hover:bg-slate-750 hover:text-white"
            >
              <FileCode className="w-4 h-4 shrink-0 text-emerald-400" />
              <div>
                <div className="font-medium">Código LaTeX (.tex)</div>
                <div className="text-[10px] text-slate-400">Ver código o descargar .tex</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsExportMenuOpen(false);
                onExportWord(previewMode);
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs rounded-lg transition-colors text-left text-slate-200 hover:bg-slate-750 hover:text-white"
            >
              <FileText className="w-4 h-4 shrink-0 text-sky-400" />
              <div>
                <div className="font-medium">Documento Word (.docx)</div>
                <div className="text-[10px] text-slate-400">Editable con tipografía institucional</div>
              </div>
            </button>

            <div className="my-1 border-t border-slate-750" />

            <button
              type="button"
              onClick={() => {
                setIsExportMenuOpen(false);
                onOpenExportHtml();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs rounded-lg transition-colors text-left text-indigo-300 hover:bg-indigo-950/30 hover:text-white"
            >
              <Globe className="w-4 h-4 shrink-0 text-indigo-400" />
              <div>
                <div className="font-semibold">Cuestionario Web (HTML5)</div>
                <div className="text-[10px] text-slate-400">App interactiva lista para estudiantes</div>
              </div>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
