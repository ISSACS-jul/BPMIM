import React from "react";
import { openDataFolderInOS } from "../../utils/imageStore";
import { TEMAS_INFO, ESCALAS_UI, TemaVisual } from "../../utils/theme";
import { FolderOpen, Maximize2, Palette, Upload, Download, Check } from "lucide-react";

interface SettingsGeneralTabProps {
  uiScale: number;
  onScaleChange: (newScale: number) => void;
  temaVisual: TemaVisual;
  onThemeChange: (newTheme: TemaVisual) => void;
  pageSize: number;
  onPageSizeChange: (newPageSize: number) => void;
  storagePath: string;
  onClose: () => void;
  onOpenImport: () => void;
  onOpenExport: () => void;
}

export const SettingsGeneralTab: React.FC<SettingsGeneralTabProps> = ({
  uiScale,
  onScaleChange,
  temaVisual,
  onThemeChange,
  pageSize,
  onPageSizeChange,
  storagePath,
  onClose,
  onOpenImport,
  onOpenExport,
}) => {
  return (
    <div className="space-y-6">
      <div className="bg-slate-900/60 border border-slate-700/80 rounded-2xl p-4 sm:p-5 space-y-5">
        <div className="flex items-center gap-2 border-b border-slate-750/70 pb-3">
          <Palette className="w-4 h-4 text-sky-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Tema Visual y Escala de Interfaz
          </h3>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2.5">
            <label className="text-xs font-semibold text-slate-300 block">
              Temas de Color Ergonómicos (Bajo Cansancio Visual):
            </label>
            <span className="text-[11px] text-slate-400">
              Selecciona tu paleta favorita
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {TEMAS_INFO.map((t) => {
              const seleccionado = temaVisual === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onThemeChange(t.id)}
                  className={`p-3 rounded-xl border text-left transition-all relative flex flex-col justify-between ${
                    seleccionado
                      ? "bg-sky-500/15 border-sky-500 ring-2 ring-sky-500/30 shadow-md"
                      : "bg-slate-800/80 border-slate-700 hover:border-slate-500 hover:bg-slate-800"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex items-center -space-x-1">
                        <span
                          className="w-4 h-4 rounded-full border border-black/40 shadow-sm"
                          style={{ backgroundColor: t.previewBg }}
                          title="Fondo principal"
                        />
                        <span
                          className="w-4 h-4 rounded-full border border-black/40 shadow-sm"
                          style={{ backgroundColor: t.previewCard }}
                          title="Superficie de tarjetas"
                        />
                        <span
                          className="w-4 h-4 rounded-full border border-white/40 shadow-sm"
                          style={{ backgroundColor: t.previewAccent }}
                          title="Acentos y botones"
                        />
                      </div>
                      <span
                        className={`text-xs font-bold ${
                          seleccionado ? "text-sky-300" : "text-slate-200"
                        }`}
                      >
                        {t.nombre}
                      </span>
                    </div>
                    {seleccionado && (
                      <span className="flex items-center gap-1 text-[10px] font-bold text-sky-400 bg-sky-500/20 px-2 py-0.5 rounded-full border border-sky-500/30">
                        <Check className="w-3 h-3" /> Activo
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400 leading-snug">
                    {t.descripcion}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-750/70">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <Maximize2 className="w-3.5 h-3.5 text-sky-400" />
              <label className="text-xs font-semibold text-slate-300">
                Escala de UI (Tamaño global de la interfaz sin zoom):
              </label>
            </div>
            <span className="text-[11px] font-bold text-sky-400 bg-sky-500/15 border border-sky-500/30 px-2 py-0.5 rounded-md">
              x{uiScale} ({ESCALAS_UI.find((e) => e.factor === uiScale)?.desc || "Personalizada"})
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mb-3">
            Escala matemáticamente las fuentes, botones, campos y planillas de forma vectorial y nítida.
          </p>
          <div className="grid grid-cols-5 gap-2">
            {ESCALAS_UI.map((e) => {
              const activo = uiScale === e.factor;
              return (
                <button
                  key={e.factor}
                  type="button"
                  onClick={() => onScaleChange(e.factor)}
                  className={`py-2 px-1.5 rounded-xl text-xs font-bold transition-all flex flex-col items-center justify-center ${
                    activo
                      ? "bg-sky-600 text-white shadow-md ring-2 ring-sky-400/40"
                      : "bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-750 hover:text-white"
                  }`}
                >
                  <span className="text-sm">{e.label}</span>
                  <span
                    className={`text-[10px] font-normal ${
                      activo ? "text-sky-100" : "text-slate-400"
                    }`}
                  >
                    {e.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-slate-750/70">
          <div>
            <span className="text-xs font-semibold text-slate-200 block">
              Cantidad de Preguntas por Página
            </span>
            <span className="text-[11px] text-slate-400">
              Paginación del banco en el panel izquierdo (20, 50 o 100 por vista)
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            {[20, 50, 100].map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => onPageSizeChange(size)}
                className={`text-xs px-3.5 py-1.5 rounded-lg border font-medium transition-all ${
                  pageSize === size
                    ? "bg-sky-600 border-sky-500 text-white shadow-sm font-bold"
                    : "bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200 hover:border-slate-600"
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-slate-900/60 border border-slate-700/80 rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Ubicación de Datos en Disco
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Carpeta nativa donde BPMIM almacena las imágenes y caché local
            </p>
          </div>
          <button
            type="button"
            onClick={() => openDataFolderInOS()}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-sky-400 bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/30 rounded-lg transition-colors"
          >
            <FolderOpen className="w-3.5 h-3.5" />
            <span>Abrir en Explorador</span>
          </button>
        </div>
        <div className="p-2.5 bg-slate-950 border border-slate-750 rounded-lg text-xs font-mono text-slate-300 break-all select-all">
          {storagePath || "Cargando ruta..."}
        </div>
      </div>

      <div className="bg-slate-900/60 border border-slate-700/80 rounded-2xl p-4 sm:p-5 space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Gestión del Banco de Preguntas
        </h3>
        <p className="text-xs text-slate-400">
          Exporta una copia de seguridad o incorpora preguntas existentes desde tus archivos.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenExport();
            }}
            className="flex items-center justify-between p-3.5 bg-slate-800 hover:bg-slate-750 border border-slate-700 hover:border-emerald-500/50 rounded-xl transition-all group text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-600/20 text-emerald-400 flex items-center justify-center">
                <Download className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-100 block">
                  Respaldar Banco
                </span>
                <span className="text-[10px] text-slate-400">
                  Descargar archivo JSON con preguntas
                </span>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenImport();
            }}
            className="flex items-center justify-between p-3.5 bg-slate-800 hover:bg-slate-750 border border-slate-700 hover:border-sky-500/50 rounded-xl transition-all group text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-sky-600/20 text-sky-400 flex items-center justify-center">
                <Upload className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-100 block">
                  Importar Banco
                </span>
                <span className="text-[10px] text-slate-400">
                  Cargar preguntas desde archivo o texto
                </span>
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};
