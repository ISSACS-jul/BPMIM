import React, { useRef } from 'react';
import {
  Undo2,
  Redo2,
  Printer,
  Upload,
  FileCode2,
  FileText,
  FileJson,
  LayoutTemplate,
  Sparkles,
} from 'lucide-react';
import { Documento } from '../types/documento';
import { PLANTILLAS_PREAJUSTE } from '../data/preajustes';
import {
  exportarAHtml,
  exportarALatex,
  exportarDocumentoAJson,
  descargarArchivo,
} from '../utils/exportadores';

interface PropiedadesBarraSuperior {
  documento: Documento;
  puedeDeshacer: boolean;
  puedeRehacer: boolean;
  alDeshacer: () => void;
  alRehacer: () => void;
  alCargarPlantilla: (idPlantilla: string) => void;
  alImportarJson: (contenidoJson: string) => boolean;
  alImprimir: () => void;
}

export const BarraSuperior: React.FC<PropiedadesBarraSuperior> = ({
  documento,
  puedeDeshacer,
  puedeRehacer,
  alDeshacer,
  alRehacer,
  alCargarPlantilla,
  alImportarJson,
  alImprimir,
}) => {
  const inputArchivoRef = useRef<HTMLInputElement | null>(null);

  const nombreBase = (documento.encabezado.titulo || 'guia-academica')
    .toLowerCase()
    .replace(/[^a-z0-9áéíóúñü]+/gi, '-')
    .replace(/^-|-$/g, '');

  const manejarExportarHtml = () => {
    const html = exportarAHtml(documento);
    descargarArchivo(html, `${nombreBase || 'guia'}.html`, 'text/html;charset=utf-8');
  };

  const manejarExportarLatex = () => {
    const tex = exportarALatex(documento);
    descargarArchivo(tex, `${nombreBase || 'guia'}.tex`, 'application/x-tex;charset=utf-8');
  };

  const manejarSeleccionArchivo = (evento: React.ChangeEvent<HTMLInputElement>) => {
    const archivo = evento.target.files?.[0];
    if (!archivo) return;
    const lector = new FileReader();
    lector.onload = () => {
      const texto = String(lector.result || '');
      const exito = alImportarJson(texto);
      if (!exito) {
        alert('El archivo seleccionado no tiene un formato de documento válido.');
      }
    };
    lector.readAsText(archivo);
    evento.target.value = '';
  };

  return (
    <header className="h-14 bg-white border-b border-slate-200 px-4 flex items-center justify-between gap-3 shrink-0 print:hidden">
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
          <Sparkles className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <h1 className="text-sm font-bold text-slate-800 truncate">
            Editor de Guías y Evaluaciones
          </h1>
          <p className="text-[11px] text-slate-500 truncate">
            {documento.encabezado.titulo || 'Sin título'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <div className="flex items-center bg-slate-100 rounded-lg p-0.5">
          <button
            type="button"
            onClick={alDeshacer}
            disabled={!puedeDeshacer}
            title="Deshacer"
            className="p-1.5 rounded-md text-slate-700 hover:bg-white disabled:opacity-40 disabled:hover:bg-transparent transition"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={alRehacer}
            disabled={!puedeRehacer}
            title="Rehacer"
            className="p-1.5 rounded-md text-slate-700 hover:bg-white disabled:opacity-40 disabled:hover:bg-transparent transition"
          >
            <Redo2 className="w-4 h-4" />
          </button>
        </div>

        <div className="relative flex items-center">
          <LayoutTemplate className="w-4 h-4 text-slate-400 absolute left-2.5 pointer-events-none" />
          <select
            aria-label="Cargar plantilla"
            defaultValue=""
            onChange={(e) => {
              if (e.target.value) {
                alCargarPlantilla(e.target.value);
                e.target.value = '';
              }
            }}
            className="pl-8 pr-3 py-1.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="" disabled>
              Plantillas...
            </option>
            {PLANTILLAS_PREAJUSTE.map((plantilla) => (
              <option key={plantilla.id} value={plantilla.id}>
                {plantilla.nombre}
              </option>
            ))}
          </select>
        </div>

        <input
          ref={inputArchivoRef}
          type="file"
          accept=".json,application/json"
          onChange={manejarSeleccionArchivo}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => inputArchivoRef.current?.click()}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
          title="Importar respaldo JSON"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>Importar</span>
        </button>

        <button
          type="button"
          onClick={() => exportarDocumentoAJson(documento)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
          title="Guardar proyecto como JSON"
        >
          <FileJson className="w-3.5 h-3.5 text-amber-600" />
          <span>JSON</span>
        </button>

        <button
          type="button"
          onClick={manejarExportarHtml}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
          title="Exportar a HTML independiente"
        >
          <FileCode2 className="w-3.5 h-3.5 text-indigo-600" />
          <span>HTML</span>
        </button>

        <button
          type="button"
          onClick={manejarExportarLatex}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
          title="Exportar código fuente LaTeX (.tex)"
        >
          <FileText className="w-3.5 h-3.5 text-emerald-600" />
          <span>LaTeX</span>
        </button>

        <button
          type="button"
          onClick={alImprimir}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-sm"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>Imprimir / PDF</span>
        </button>
      </div>
    </header>
  );
};
