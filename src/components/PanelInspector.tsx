import React, { useState } from 'react';
import {
  Settings,
  Sliders,
  ListTree,
  RotateCcw,
  Plus,
  Trash2,
  GripVertical,
} from 'lucide-react';
import {
  Documento,
  BloqueDocumento,
  EncabezadoDocumento,
  PieDocumento,
  EstiloDocumento,
} from '../types/documento';

interface PropiedadesPanelInspector {
  documento: Documento;
  bloqueSeleccionado: BloqueDocumento | null;
  alSeleccionarBloque: (id: string | null) => void;
  alActualizarEncabezado: (cambios: Partial<EncabezadoDocumento>) => void;
  alActualizarPie: (cambios: Partial<PieDocumento>) => void;
  alActualizarEstilo: (cambios: Partial<EstiloDocumento>) => void;
  alRestablecerEstilo: () => void;
  alActualizarBloque: <T extends BloqueDocumento>(id: string, cambios: Partial<T>) => void;
  alEliminarBloque: (id: string) => void;
  alReordenarBloques: (indiceOrigen: number, indiceDestino: number) => void;
}

export const PanelInspector: React.FC<PropiedadesPanelInspector> = ({
  documento,
  bloqueSeleccionado,
  alSeleccionarBloque,
  alActualizarEncabezado,
  alActualizarPie,
  alActualizarEstilo,
  alRestablecerEstilo,
  alActualizarBloque,
  alEliminarBloque,
  alReordenarBloques,
}) => {
  const [pestanaActiva, setPestanaActiva] = useState<'bloque' | 'documento' | 'esquema'>('documento');
  const [indiceArrastre, setIndiceArrastre] = useState<number | null>(null);

  const pestanaEfectiva = bloqueSeleccionado && pestanaActiva === 'documento' ? 'bloque' : pestanaActiva;

  const renderizarEditorBloque = (bloque: BloqueDocumento) => {
    switch (bloque.tipo) {
      case 'portada':
        return (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Etiqueta superior</label>
              <input
                type="text"
                value={bloque.etiqueta}
                onChange={(e) => alActualizarBloque(bloque.id, { etiqueta: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Título</label>
              <input
                type="text"
                value={bloque.titulo}
                onChange={(e) => alActualizarBloque(bloque.id, { titulo: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Subtítulo</label>
              <textarea
                rows={3}
                value={bloque.subtitulo}
                onChange={(e) => alActualizarBloque(bloque.id, { subtitulo: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Estilo visual</label>
              <select
                value={bloque.variante}
                onChange={(e) =>
                  alActualizarBloque(bloque.id, { variante: e.target.value as 'gradiente' | 'minimal' | 'dividida' })
                }
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
              >
                <option value="gradiente">Gradiente</option>
                <option value="minimal">Minimalista</option>
                <option value="dividida">Tarjeta lateral</option>
              </select>
            </div>
          </div>
        );

      case 'texto':
        return (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Título (opcional)</label>
              <input
                type="text"
                value={bloque.titulo || ''}
                onChange={(e) => alActualizarBloque(bloque.id, { titulo: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Contenido (admite $LaTeX$ y **negrita**)
              </label>
              <textarea
                rows={6}
                value={bloque.contenido}
                onChange={(e) => alActualizarBloque(bloque.id, { contenido: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Alineación</label>
              <select
                value={bloque.alineacion}
                onChange={(e) =>
                  alActualizarBloque(bloque.id, {
                    alineacion: e.target.value as 'left' | 'center' | 'right' | 'justify',
                  })
                }
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
              >
                <option value="left">Izquierda</option>
                <option value="center">Centrado</option>
                <option value="right">Derecha</option>
                <option value="justify">Justificado</option>
              </select>
            </div>
          </div>
        );

      case 'caja_formula':
        return (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Título</label>
              <input
                type="text"
                value={bloque.titulo}
                onChange={(e) => alActualizarBloque(bloque.id, { titulo: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Expresión LaTeX</label>
              <textarea
                rows={3}
                value={bloque.formula}
                onChange={(e) => alActualizarBloque(bloque.id, { formula: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Descripción</label>
              <textarea
                rows={2}
                value={bloque.descripcion || ''}
                onChange={(e) => alActualizarBloque(bloque.id, { descripcion: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
              />
            </div>
          </div>
        );

      case 'caja_alerta':
        return (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Título</label>
              <input
                type="text"
                value={bloque.titulo}
                onChange={(e) => alActualizarBloque(bloque.id, { titulo: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Tipo de aviso</label>
              <select
                value={bloque.variante}
                onChange={(e) =>
                  alActualizarBloque(bloque.id, {
                    variante: e.target.value as 'info' | 'advertencia' | 'consejo' | 'importante',
                  })
                }
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
              >
                <option value="info">Información</option>
                <option value="consejo">Consejo</option>
                <option value="importante">Importante</option>
                <option value="advertencia">Advertencia</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Contenido</label>
              <textarea
                rows={4}
                value={bloque.contenido}
                onChange={(e) => alActualizarBloque(bloque.id, { contenido: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
              />
            </div>
          </div>
        );

      case 'imagen':
        return (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">URL o ruta de imagen</label>
              <input
                type="text"
                value={bloque.url}
                onChange={(e) => alActualizarBloque(bloque.id, { url: e.target.value })}
                placeholder="https://..."
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Pie de foto</label>
              <input
                type="text"
                value={bloque.pieDeFoto || ''}
                onChange={(e) => alActualizarBloque(bloque.id, { pieDeFoto: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Ancho ({bloque.ancho}%)
              </label>
              <input
                type="range"
                min={25}
                max={100}
                value={bloque.ancho}
                onChange={(e) => alActualizarBloque(bloque.id, { ancho: Number(e.target.value) })}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Alineación</label>
              <select
                value={bloque.alineacion}
                onChange={(e) =>
                  alActualizarBloque(bloque.id, {
                    alineacion: e.target.value as 'left' | 'center' | 'right',
                  })
                }
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
              >
                <option value="left">Izquierda</option>
                <option value="center">Centrado</option>
                <option value="right">Derecha</option>
              </select>
            </div>
          </div>
        );

      case 'video':
        return (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">URL del video</label>
              <input
                type="text"
                value={bloque.url}
                onChange={(e) => alActualizarBloque(bloque.id, { url: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Título</label>
              <input
                type="text"
                value={bloque.titulo || ''}
                onChange={(e) => alActualizarBloque(bloque.id, { titulo: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Descripción</label>
              <textarea
                rows={2}
                value={bloque.descripcion || ''}
                onChange={(e) => alActualizarBloque(bloque.id, { descripcion: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={bloque.mostrarQrEnImpresion}
                onChange={(e) =>
                  alActualizarBloque(bloque.id, { mostrarQrEnImpresion: e.target.checked })
                }
              />
              <span>Mostrar código QR al imprimir</span>
            </label>
          </div>
        );

      case 'separador':
        return (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Estilo</label>
              <select
                value={bloque.estilo}
                onChange={(e) =>
                  alActualizarBloque(bloque.id, {
                    estilo: e.target.value as 'linea' | 'punteado' | 'espacio' | 'salto_pagina',
                  })
                }
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
              >
                <option value="linea">Línea continua</option>
                <option value="punteado">Línea punteada</option>
                <option value="espacio">Espacio en blanco</option>
                <option value="salto_pagina">Salto de página</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Separación / altura ({bloque.altura} px)
              </label>
              <input
                type="range"
                min={4}
                max={64}
                value={bloque.altura}
                onChange={(e) => alActualizarBloque(bloque.id, { altura: Number(e.target.value) })}
                className="w-full"
              />
            </div>
          </div>
        );

      case 'preguntas':
        return (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Título de la sección</label>
              <input
                type="text"
                value={bloque.titulo}
                onChange={(e) => alActualizarBloque(bloque.id, { titulo: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Instrucciones</label>
              <textarea
                rows={2}
                value={bloque.instrucciones || ''}
                onChange={(e) => alActualizarBloque(bloque.id, { instrucciones: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Columnas</label>
                <select
                  value={bloque.columnas}
                  onChange={(e) =>
                    alActualizarBloque(bloque.id, { columnas: Number(e.target.value) as 1 | 2 })
                  }
                  className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-md"
                >
                  <option value={1}>1 columna</option>
                  <option value={2}>2 columnas</option>
                </select>
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={bloque.mostrarPuntaje}
                onChange={(e) => alActualizarBloque(bloque.id, { mostrarPuntaje: e.target.checked })}
              />
              <span>Mostrar puntaje por pregunta</span>
            </label>
            <label className="flex items-center gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={bloque.mostrarRespuestas}
                onChange={(e) => alActualizarBloque(bloque.id, { mostrarRespuestas: e.target.checked })}
              />
              <span>Mostrar respuestas y explicaciones</span>
            </label>

            <div className="pt-2 border-t border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700">
                  Preguntas ({bloque.preguntas.length})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const nueva = {
                      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                      numero: bloque.preguntas.length + 1,
                      tipoPregunta: 'abierta' as const,
                      enunciado: 'Nueva pregunta de desarrollo...',
                      lineasRespuesta: 3,
                      puntaje: 1.0,
                    };
                    alActualizarBloque(bloque.id, { preguntas: [...bloque.preguntas, nueva] });
                  }}
                  className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium bg-blue-50 text-blue-700 rounded hover:bg-blue-100"
                >
                  <Plus className="w-3 h-3" /> Añadir
                </button>
              </div>

              {bloque.preguntas.map((preg, pIdx) => (
                <div key={preg.id} className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-600">Pregunta #{preg.numero}</span>
                    <button
                      type="button"
                      onClick={() => {
                        const filtradas = bloque.preguntas
                          .filter((item) => item.id !== preg.id)
                          .map((item, idx) => ({ ...item, numero: idx + 1 }));
                        alActualizarBloque(bloque.id, { preguntas: filtradas });
                      }}
                      className="text-rose-600 hover:bg-rose-100 p-1 rounded"
                      title="Eliminar pregunta"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={preg.enunciado}
                    onChange={(e) => {
                      const actualizadas = bloque.preguntas.map((item, idx) =>
                        idx === pIdx ? { ...item, enunciado: e.target.value } : item
                      );
                      alActualizarBloque(bloque.id, { preguntas: actualizadas });
                    }}
                    className="w-full px-2 py-1 text-xs bg-white border border-slate-300 rounded"
                  />
                </div>
              ))}
            </div>
          </div>
        );

      default:
        return (
          <p className="text-xs text-slate-500">
            Este tipo de bloque (<strong>{bloque.tipo}</strong>) ya está listo en el lienzo. Puedes duplicarlo, moverlo o eliminarlo desde sus controles.
          </p>
        );
    }
  };

  return (
    <aside className="w-80 bg-white border-l border-slate-200 flex flex-col shrink-0 print:hidden">
      {/* Pestañas */}
      <div className="grid grid-cols-3 border-b border-slate-200 text-xs font-semibold">
        <button
          type="button"
          onClick={() => setPestanaActiva('bloque')}
          className={`py-2.5 flex items-center justify-center gap-1 border-b-2 transition ${
            pestanaEfectiva === 'bloque'
              ? 'border-blue-600 text-blue-600 bg-blue-50/40'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Bloque</span>
        </button>
        <button
          type="button"
          onClick={() => setPestanaActiva('documento')}
          className={`py-2.5 flex items-center justify-center gap-1 border-b-2 transition ${
            pestanaEfectiva === 'documento'
              ? 'border-blue-600 text-blue-600 bg-blue-50/40'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Settings className="w-3.5 h-3.5" />
          <span>Estilo</span>
        </button>
        <button
          type="button"
          onClick={() => setPestanaActiva('esquema')}
          className={`py-2.5 flex items-center justify-center gap-1 border-b-2 transition ${
            pestanaEfectiva === 'esquema'
              ? 'border-blue-600 text-blue-600 bg-blue-50/40'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <ListTree className="w-3.5 h-3.5" />
          <span>Esquema</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {pestanaEfectiva === 'bloque' && (
          bloqueSeleccionado ? (
            <div>
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {bloqueSeleccionado.tipo.replace(/_/g, ' ')}
                </span>
                <button
                  type="button"
                  onClick={() => alEliminarBloque(bloqueSeleccionado.id)}
                  className="text-xs text-rose-600 hover:underline"
                >
                  Eliminar
                </button>
              </div>
              {renderizarEditorBloque(bloqueSeleccionado)}
            </div>
          ) : (
            <div className="text-center py-10 text-xs text-slate-400">
              Selecciona un bloque en el lienzo para editar sus propiedades.
            </div>
          )
        )}

        {pestanaEfectiva === 'documento' && (
          <div className="space-y-5">
            <section className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Encabezado
              </h3>
              <div>
                <label className="block text-xs text-slate-600 mb-1">Institución</label>
                <input
                  type="text"
                  value={documento.encabezado.institucion}
                  onChange={(e) => alActualizarEncabezado({ institucion: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">Grado / Asignatura</label>
                <input
                  type="text"
                  value={documento.encabezado.grado}
                  onChange={(e) => alActualizarEncabezado({ grado: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">Título del documento</label>
                <input
                  type="text"
                  value={documento.encabezado.titulo}
                  onChange={(e) => alActualizarEncabezado({ titulo: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">Subtítulo</label>
                <input
                  type="text"
                  value={documento.encabezado.subtitulo}
                  onChange={(e) => alActualizarEncabezado({ subtitulo: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-slate-600 mb-1">Docente</label>
                  <input
                    type="text"
                    value={documento.encabezado.docente}
                    onChange={(e) => alActualizarEncabezado({ docente: e.target.value })}
                    className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1">Fecha</label>
                  <input
                    type="text"
                    value={documento.encabezado.fecha}
                    onChange={(e) => alActualizarEncabezado({ fecha: e.target.value })}
                    className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-md"
                  />
                </div>
              </div>
            </section>

            <section className="space-y-2.5 pt-3 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Apariencia y Página
                </h3>
                <button
                  type="button"
                  onClick={alRestablecerEstilo}
                  className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-800"
                >
                  <RotateCcw className="w-3 h-3" /> Restablecer
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] text-slate-600 mb-1">Primario</label>
                  <input
                    type="color"
                    value={documento.estilo.colorPrimario}
                    onChange={(e) => alActualizarEstilo({ colorPrimario: e.target.value })}
                    className="w-full h-8 rounded cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-600 mb-1">Secundario</label>
                  <input
                    type="color"
                    value={documento.estilo.colorSecundario}
                    onChange={(e) => alActualizarEstilo({ colorSecundario: e.target.value })}
                    className="w-full h-8 rounded cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-600 mb-1">Acento</label>
                  <input
                    type="color"
                    value={documento.estilo.colorAcento}
                    onChange={(e) => alActualizarEstilo({ colorAcento: e.target.value })}
                    className="w-full h-8 rounded cursor-pointer"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-slate-600 mb-1">Fuente</label>
                  <select
                    value={documento.estilo.familiaFuente}
                    onChange={(e) =>
                      alActualizarEstilo({
                        familiaFuente: e.target.value as 'sans' | 'serif' | 'mono',
                      })
                    }
                    className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-md"
                  >
                    <option value="sans">Sans-serif</option>
                    <option value="serif">Serif (Clásica)</option>
                    <option value="mono">Monoespaciada</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1">Tamaño de hoja</label>
                  <select
                    value={documento.estilo.tamanoPagina}
                    onChange={(e) =>
                      alActualizarEstilo({
                        tamanoPagina: e.target.value as 'letter' | 'a4' | 'legal',
                      })
                    }
                    className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-md"
                  >
                    <option value="letter">Carta (Letter)</option>
                    <option value="a4">A4</option>
                    <option value="legal">Oficio (Legal)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-600 mb-1">
                  Tamaño de letra ({documento.estilo.tamanoTexto} pt)
                </label>
                <input
                  type="range"
                  min={9}
                  max={14}
                  step={0.5}
                  value={documento.estilo.tamanoTexto}
                  onChange={(e) => alActualizarEstilo({ tamanoTexto: Number(e.target.value) })}
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-600 mb-1">
                  Interlineado ({documento.estilo.interlineado})
                </label>
                <input
                  type="range"
                  min={1.1}
                  max={2.0}
                  step={0.1}
                  value={documento.estilo.interlineado}
                  onChange={(e) => alActualizarEstilo({ interlineado: Number(e.target.value) })}
                  className="w-full"
                />
              </div>
            </section>

            <section className="space-y-2.5 pt-3 border-t border-slate-100">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Pie de página
              </h3>
              <div>
                <label className="block text-xs text-slate-600 mb-1">Texto izquierdo</label>
                <input
                  type="text"
                  value={documento.pie.textoIzquierda}
                  onChange={(e) => alActualizarPie({ textoIzquierda: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">Texto derecho</label>
                <input
                  type="text"
                  value={documento.pie.textoDerecha}
                  onChange={(e) => alActualizarPie({ textoDerecha: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
                />
              </div>
            </section>
          </div>
        )}

        {pestanaEfectiva === 'esquema' && (
          <div className="space-y-1.5">
            <p className="text-[11px] text-slate-500 mb-2">
              Arrastra los bloques para reordenarlos o haz clic para seleccionarlos.
            </p>
            {documento.bloques.map((bloque, idx) => (
              <div
                key={bloque.id}
                draggable
                onDragStart={() => setIndiceArrastre(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (indiceArrastre !== null && indiceArrastre !== idx) {
                    alReordenarBloques(indiceArrastre, idx);
                  }
                  setIndiceArrastre(null);
                }}
                onClick={() => {
                  alSeleccionarBloque(bloque.id);
                  setPestanaActiva('bloque');
                }}
                className={`flex items-center gap-2 p-2 rounded-lg border text-xs cursor-pointer transition ${
                  bloqueSeleccionado?.id === bloque.id
                    ? 'border-blue-500 bg-blue-50 text-blue-900 font-semibold'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <GripVertical className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="text-[11px] text-slate-400 w-4">{idx + 1}.</span>
                <span className="truncate flex-1">
                  {'titulo' in bloque && bloque.titulo
                    ? bloque.titulo
                    : bloque.tipo.replace(/_/g, ' ')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
};
