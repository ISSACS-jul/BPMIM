import React from 'react';
import {
  Layout,
  Type,
  Grid,
  Sigma,
  ListOrdered,
  Table,
  CreditCard,
  HelpCircle,
  AlertCircle,
  Image as ImageIcon,
  Video,
  Minus,
  Plus,
} from 'lucide-react';
import { TipoBloque } from '../types/documento';

interface PropiedadesPaletaBloques {
  alAgregarBloque: (tipo: TipoBloque) => void;
}

interface DefinicionBloque {
  tipo: TipoBloque;
  etiqueta: string;
  descripcion: string;
  icono: React.FC<{ className?: string }>;
}

const BLOQUES_DISPONIBLES: DefinicionBloque[] = [
  { tipo: 'portada', etiqueta: 'Portada', descripcion: 'Encabezado destacado de guía', icono: Layout },
  { tipo: 'texto', etiqueta: 'Texto y LaTeX', descripcion: 'Párrafos teóricos o explicaciones', icono: Type },
  { tipo: 'tarjetas_concepto', etiqueta: 'Tarjetas de Concepto', descripcion: 'Cuadrícula de ideas y fórmulas', icono: Grid },
  { tipo: 'caja_formula', etiqueta: 'Caja de Fórmula', descripcion: 'Ecuación principal y variables', icono: Sigma },
  { tipo: 'ejemplo_paso_a_paso', etiqueta: 'Ejemplo Paso a Paso', descripcion: 'Resolución guiada con respuesta', icono: ListOrdered },
  { tipo: 'preguntas', etiqueta: 'Cuestionario / Taller', descripcion: 'Selección, V/F y preguntas abiertas', icono: HelpCircle },
  { tipo: 'tabla', etiqueta: 'Tabla', descripcion: 'Filas, columnas y registro de datos', icono: Table },
  { tipo: 'tarjetas_info', etiqueta: 'Datos Rápidos', descripcion: 'Métricas, duración o puntaje', icono: CreditCard },
  { tipo: 'caja_alerta', etiqueta: 'Nota / Alerta', descripcion: 'Avisos, consejos o instrucciones', icono: AlertCircle },
  { tipo: 'imagen', etiqueta: 'Imagen', descripcion: 'Ilustración, gráfica o esquema', icono: ImageIcon },
  { tipo: 'video', etiqueta: 'Video y QR', descripcion: 'Enlace de video con QR al imprimir', icono: Video },
  { tipo: 'separador', etiqueta: 'Separador / Salto', descripcion: 'Línea, espacio o salto de página', icono: Minus },
];

export const PaletaBloques: React.FC<PropiedadesPaletaBloques> = ({ alAgregarBloque }) => {
  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col shrink-0 print:hidden">
      <div className="p-3.5 border-b border-slate-100">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Insertar Bloques
        </h2>
        <p className="text-[11px] text-slate-400 mt-0.5">
          Haz clic para añadir al final del documento
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5">
        {BLOQUES_DISPONIBLES.map((item) => {
          const Icono = item.icono;
          return (
            <button
              key={item.tipo}
              type="button"
              onClick={() => alAgregarBloque(item.tipo)}
              className="w-full text-left p-2.5 rounded-lg border border-transparent hover:border-blue-200 hover:bg-blue-50/60 transition flex items-start gap-2.5 group"
            >
              <div className="w-7 h-7 rounded-md bg-slate-100 group-hover:bg-blue-100 text-slate-600 group-hover:text-blue-700 flex items-center justify-center shrink-0 mt-0.5 transition">
                <Icono className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-semibold text-slate-800 group-hover:text-blue-900 truncate">
                    {item.etiqueta}
                  </span>
                  <Plus className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 shrink-0" />
                </div>
                <p className="text-[11px] text-slate-500 line-clamp-1">{item.descripcion}</p>
              </div>
            </button>
          );
        })}
      </div>
    </aside>
  );
};
