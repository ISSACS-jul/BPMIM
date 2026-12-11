import React from 'react';
import {
  ChevronUp,
  ChevronDown,
  Copy,
  Trash2,
  FilePlus2,
} from 'lucide-react';
import { Documento, BloqueDocumento, TipoBloque } from '../types/documento';
import { TextoMatematico, BloqueMatematico } from './TextoMatematico';
import { TarjetaVideoInteractiva } from './TarjetaVideoInteractiva';

interface PropiedadesLienzoDocumento {
  documento: Documento;
  bloqueSeleccionadoId: string | null;
  alSeleccionarBloque: (id: string | null) => void;
  alMoverBloque: (id: string, direccion: 'arriba' | 'abajo') => void;
  alDuplicarBloque: (id: string) => void;
  alEliminarBloque: (id: string) => void;
  alAgregarBloque: (tipo: TipoBloque) => void;
}

const ANCHO_PAGINA_CSS: Record<Documento['estilo']['tamanoPagina'], string> = {
  letter: 'max-w-[816px]',
  a4: 'max-w-[794px]',
  legal: 'max-w-[816px]',
};

const FUENTE_DOC_CSS: Record<Documento['estilo']['familiaFuente'], string> = {
  sans: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  serif: "Georgia, 'Times New Roman', serif",
  mono: "'JetBrains Mono', monospace",
};

export const LienzoDocumento: React.FC<PropiedadesLienzoDocumento> = ({
  documento,
  bloqueSeleccionadoId,
  alSeleccionarBloque,
  alMoverBloque,
  alDuplicarBloque,
  alEliminarBloque,
  alAgregarBloque,
}) => {
  const { encabezado, pie, estilo, bloques } = documento;

  const renderizarContenidoBloque = (bloque: BloqueDocumento) => {
    switch (bloque.tipo) {
      case 'portada':
        return (
          <div
            className="rounded-xl p-6 mb-2"
            style={{
              background:
                bloque.variante === 'gradiente'
                  ? `linear-gradient(135deg, ${estilo.colorPrimario}, ${estilo.colorSecundario})`
                  : bloque.variante === 'dividida'
                  ? '#f8fafc'
                  : 'transparent',
              color: bloque.variante === 'gradiente' ? '#ffffff' : '#0f172a',
              borderLeft:
                bloque.variante === 'minimal' || bloque.variante === 'dividida'
                  ? `5px solid ${estilo.colorSecundario}`
                  : undefined,
            }}
          >
            <span
              className="inline-block text-[10px] font-bold tracking-widest uppercase px-2.5 py-0.5 rounded mb-2"
              style={{
                backgroundColor:
                  bloque.variante === 'gradiente' ? 'rgba(255,255,255,0.18)' : `${estilo.colorSecundario}18`,
                color: bloque.variante === 'gradiente' ? '#ffffff' : estilo.colorSecundario,
              }}
            >
              {bloque.etiqueta}
            </span>
            <h2 className="text-2xl font-extrabold leading-tight">
              <TextoMatematico texto={bloque.titulo} />
            </h2>
            {bloque.subtitulo && (
              <p
                className="mt-1.5 text-sm opacity-90"
                style={{
                  color: bloque.variante === 'gradiente' ? '#f1f5f9' : '#475569',
                }}
              >
                <TextoMatematico texto={bloque.subtitulo} />
              </p>
            )}
          </div>
        );

      case 'texto':
        return (
          <div style={{ textAlign: bloque.alineacion }}>
            {bloque.titulo && (
              <h3 className="text-base font-bold mb-1.5" style={{ color: estilo.colorPrimario }}>
                <TextoMatematico texto={bloque.titulo} />
              </h3>
            )}
            <p className="text-slate-700 whitespace-pre-line">
              <TextoMatematico texto={bloque.contenido} />
            </p>
          </div>
        );

      case 'tarjetas_concepto':
        return (
          <div>
            {bloque.titulo && (
              <h3 className="text-base font-bold mb-3" style={{ color: estilo.colorPrimario }}>
                <TextoMatematico texto={bloque.titulo} />
              </h3>
            )}
            <div
              className={`grid gap-3 ${
                bloque.columnas === 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-3'
              }`}
            >
              {bloque.tarjetas.map((tarjeta) => (
                <div
                  key={tarjeta.id}
                  className="border border-slate-200 rounded-lg p-3.5 bg-white"
                  style={{ borderTopWidth: '4px', borderTopColor: tarjeta.color || estilo.colorSecundario }}
                >
                  <h4 className="font-bold text-slate-900 text-sm mb-1">
                    <TextoMatematico texto={tarjeta.titulo} />
                  </h4>
                  <p className="text-xs text-slate-600 mb-2">
                    <TextoMatematico texto={tarjeta.descripcion} />
                  </p>
                  {tarjeta.formula && (
                    <div className="bg-slate-50 rounded px-2 py-1 text-center text-xs">
                      <BloqueMatematico formula={tarjeta.formula} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        );

      case 'caja_formula':
        return (
          <div
            className="rounded-xl p-4 border"
            style={{
              borderColor: `${estilo.colorSecundario}40`,
              backgroundColor: '#f8fafc',
              borderLeftWidth: '4px',
              borderLeftColor: estilo.colorSecundario,
            }}
          >
            <h3 className="text-sm font-bold mb-2" style={{ color: estilo.colorPrimario }}>
              <TextoMatematico texto={bloque.titulo} />
            </h3>
            <div className="py-2 px-3 bg-white rounded-lg border border-slate-100 text-center">
              <BloqueMatematico formula={bloque.formula} />
            </div>
            {bloque.descripcion && (
              <p className="text-xs text-slate-600 mt-2">
                <TextoMatematico texto={bloque.descripcion} />
              </p>
            )}
            {bloque.variables && bloque.variables.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-700">
                {bloque.variables.map((v, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    <span className="font-mono font-semibold text-slate-900">
                      <TextoMatematico texto={`$${v.simbolo}$`} />
                    </span>
                    <span>— {v.significado}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'ejemplo_paso_a_paso':
        return (
          <div className="border border-slate-200 rounded-xl p-4 bg-white">
            <h3 className="text-base font-bold mb-1" style={{ color: estilo.colorPrimario }}>
              <TextoMatematico texto={bloque.titulo} />
            </h3>
            <p className="text-sm text-slate-700 mb-3">
              <TextoMatematico texto={bloque.enunciado} />
            </p>

            <div className="space-y-2.5 pl-3 border-l-2 border-slate-200">
              {bloque.pasos.map((paso) => (
                <div key={paso.id} className="text-sm">
                  <div className="font-semibold text-slate-800">
                    Paso {paso.numero}: <TextoMatematico texto={paso.titulo} />
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">
                    <TextoMatematico texto={paso.explicacion} />
                  </p>
                  {paso.expresion && (
                    <div className="mt-1 bg-slate-50 rounded px-2 py-1 text-xs">
                      <BloqueMatematico formula={paso.expresion} />
                    </div>
                  )}
                </div>
              ))}
            </div>

            {bloque.respuestaFinal && (
              <div
                className="mt-3 px-3 py-2 rounded-lg text-sm font-semibold"
                style={{
                  backgroundColor: `${estilo.colorAcento}15`,
                  color: estilo.colorAcento,
                }}
              >
                Respuesta final: <BloqueMatematico formula={bloque.respuestaFinal} className="inline-block ml-1" />
              </div>
            )}
          </div>
        );

      case 'tabla':
        return (
          <div>
            {bloque.titulo && (
              <h3 className="text-sm font-bold mb-2" style={{ color: estilo.colorPrimario }}>
                <TextoMatematico texto={bloque.titulo} />
              </h3>
            )}
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr
                    style={{
                      backgroundColor:
                        bloque.estiloEncabezado === 'oscuro'
                          ? '#0f172a'
                          : bloque.estiloEncabezado === 'sutil'
                          ? '#f1f5f9'
                          : estilo.colorPrimario,
                      color: bloque.estiloEncabezado === 'sutil' ? '#0f172a' : '#ffffff',
                    }}
                  >
                    {bloque.encabezados.map((enc, idx) => (
                      <th key={idx} className="border border-slate-300 px-3 py-2 text-left font-semibold">
                        <TextoMatematico texto={enc} />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {bloque.filas.map((fila, rIdx) => (
                    <tr
                      key={rIdx}
                      className={bloque.rayado && rIdx % 2 === 1 ? 'bg-slate-50' : 'bg-white'}
                    >
                      {fila.map((celda, cIdx) => (
                        <td key={cIdx} className="border border-slate-300 px-3 py-1.5 text-slate-700">
                          <TextoMatematico texto={celda} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'tarjetas_info':
        return (
          <div>
            {bloque.titulo && (
              <h3 className="text-sm font-bold mb-2" style={{ color: estilo.colorPrimario }}>
                <TextoMatematico texto={bloque.titulo} />
              </h3>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {bloque.tarjetas.map((t) => (
                <div key={t.id} className="border border-slate-200 rounded-lg p-3 bg-slate-50/70">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {t.etiqueta}
                  </div>
                  <div className="text-sm font-bold mt-0.5" style={{ color: estilo.colorPrimario }}>
                    <TextoMatematico texto={t.valor} />
                  </div>
                  {t.detalle && <div className="text-xs text-slate-500 mt-0.5">{t.detalle}</div>}
                </div>
              ))}
            </div>
          </div>
        );

      case 'preguntas':
        return (
          <div>
            <h3 className="text-base font-bold" style={{ color: estilo.colorPrimario }}>
              <TextoMatematico texto={bloque.titulo} />
            </h3>
            {bloque.instrucciones && (
              <p className="text-xs text-slate-600 mt-0.5 mb-3">
                <TextoMatematico texto={bloque.instrucciones} />
              </p>
            )}
            <div
              className={`grid gap-3.5 ${
                bloque.columnas === 2 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
              }`}
            >
              {bloque.preguntas.map((p) => (
                <div key={p.id} className="border border-slate-200 rounded-lg p-3.5 bg-white">
                  <div className="flex items-start justify-between gap-2 text-sm font-semibold text-slate-800">
                    <div>
                      <span className="mr-1.5">{p.numero}.</span>
                      <TextoMatematico texto={p.enunciado} />
                    </div>
                    {bloque.mostrarPuntaje && typeof p.puntaje === 'number' && (
                      <span className="text-xs font-medium text-slate-500 shrink-0">
                        ({p.puntaje} pts)
                      </span>
                    )}
                  </div>

                  {p.formula && (
                    <div className="my-2 bg-slate-50 rounded p-2 text-center">
                      <BloqueMatematico formula={p.formula} />
                    </div>
                  )}

                  {p.opciones && p.opciones.length > 0 && (
                    <ul className="mt-2 space-y-1 text-xs text-slate-700">
                      {p.opciones.map((op) => (
                        <li key={op.id} className="flex items-baseline gap-1.5">
                          <span className="font-bold text-slate-900">{op.letra}.</span>
                          <span className="flex-1">
                            <TextoMatematico texto={op.texto} />
                          </span>
                          {bloque.mostrarRespuestas && op.esCorrecta && (
                            <span className="text-[11px] font-bold text-emerald-600">[Correcta]</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}

                  {p.tipoPregunta === 'abierta' && (
                    <div className="mt-2.5 space-y-2.5">
                      {Array.from({ length: p.lineasRespuesta || 3 }).map((_, idx) => (
                        <div key={idx} className="border-b border-dashed border-slate-300 h-4" />
                      ))}
                    </div>
                  )}

                  {bloque.mostrarRespuestas && p.explicacion && (
                    <div className="mt-2.5 p-2 rounded bg-emerald-50 border-l-2 border-emerald-500 text-xs text-emerald-950">
                      <strong>Explicación:</strong> <TextoMatematico texto={p.explicacion} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        );

      case 'caja_alerta':
        return (
          <div
            className="rounded-lg p-3.5 border-l-4 bg-slate-50"
            style={{
              borderLeftColor:
                bloque.variante === 'advertencia'
                  ? '#dc2626'
                  : bloque.variante === 'importante'
                  ? '#d97706'
                  : bloque.variante === 'consejo'
                  ? estilo.colorAcento
                  : estilo.colorSecundario,
            }}
          >
            <div className="font-bold text-xs text-slate-900 mb-1">
              <TextoMatematico texto={bloque.titulo} />
            </div>
            <p className="text-xs text-slate-700">
              <TextoMatematico texto={bloque.contenido} />
            </p>
          </div>
        );

      case 'imagen':
        return (
          <figure style={{ textAlign: bloque.alineacion }}>
            {bloque.url ? (
              <img
                src={bloque.url}
                alt={bloque.pieDeFoto || 'Imagen del documento'}
                style={{ width: `${bloque.ancho}%` }}
                className={`inline-block max-w-full ${bloque.bordeRedondeado ? 'rounded-lg' : ''} ${
                  bloque.sombra ? 'shadow-md' : ''
                }`}
              />
            ) : (
              <div className="border-2 border-dashed border-slate-200 rounded-lg py-8 text-xs text-slate-400">
                Sin imagen configurada. Agrega una URL o ruta en el panel derecho.
              </div>
            )}
            {bloque.pieDeFoto && (
              <figcaption className="text-[11px] text-slate-500 mt-1.5">{bloque.pieDeFoto}</figcaption>
            )}
          </figure>
        );

      case 'video':
        return (
          <TarjetaVideoInteractiva
            url={bloque.url}
            titulo={bloque.titulo}
            descripcion={bloque.descripcion}
            mostrarQrEnImpresion={bloque.mostrarQrEnImpresion}
            colorPrimario={estilo.colorPrimario}
          />
        );

      case 'separador':
        if (bloque.estilo === 'salto_pagina') {
          return (
            <div className="my-3 py-1 border-y border-dashed border-indigo-300 text-center text-[10px] font-semibold uppercase tracking-wider text-indigo-500 print:border-none print:text-transparent print:break-after-page">
              Salto de página
            </div>
          );
        }
        if (bloque.estilo === 'espacio') {
          return <div style={{ height: `${bloque.altura}px` }} />;
        }
        return (
          <hr
            style={{ margin: `${bloque.altura}px 0` }}
            className={
              bloque.estilo === 'punteado'
                ? 'border-0 border-t border-dashed border-slate-300'
                : 'border-0 border-t border-slate-300'
            }
          />
        );
    }
  };

  return (
    <main
      className="flex-1 overflow-y-auto bg-slate-100 p-6 print:p-0 print:bg-white"
      onClick={() => alSeleccionarBloque(null)}
    >
      <div
        className={`mx-auto bg-white shadow-sm border border-slate-200/80 min-h-[1056px] flex flex-col justify-between print:shadow-none print:border-0 print:max-w-none ${
          ANCHO_PAGINA_CSS[estilo.tamanoPagina]
        }`}
        style={{
          fontFamily: FUENTE_DOC_CSS[estilo.familiaFuente],
          fontSize: `${estilo.tamanoTexto}pt`,
          lineHeight: estilo.interlineado,
          padding: `${estilo.margenSuperior}mm ${estilo.margenDerecho}mm ${estilo.margenInferior}mm ${estilo.margenIzquierdo}mm`,
        }}
      >
        <div>
          {/* Encabezado institucional */}
          <header
            className="pb-3 mb-5 border-b-2 flex flex-wrap items-start justify-between gap-4"
            style={{ borderBottomColor: estilo.colorPrimario }}
          >
            <div>
              <div
                className="text-xs font-bold uppercase tracking-wide"
                style={{ color: estilo.colorSecundario }}
              >
                {encabezado.institucion} {encabezado.grado ? `— ${encabezado.grado}` : ''}
              </div>
              <h1 className="text-xl font-extrabold mt-0.5" style={{ color: estilo.colorPrimario }}>
                {encabezado.titulo}
              </h1>
              {encabezado.subtitulo && (
                <p className="text-xs text-slate-600 mt-0.5">
                  <TextoMatematico texto={encabezado.subtitulo} />
                </p>
              )}
            </div>
            <div className="text-right text-xs text-slate-600 shrink-0">
              {encabezado.docente && (
                <div>
                  <span className="font-semibold">Docente:</span> {encabezado.docente}
                </div>
              )}
              {encabezado.fecha && (
                <div>
                  <span className="font-semibold">Fecha:</span> {encabezado.fecha}
                </div>
              )}
            </div>
          </header>

          {/* Bloques del documento */}
          {bloques.length === 0 ? (
            <div className="border-2 border-dashed border-slate-200 rounded-xl p-10 text-center text-slate-400 print:hidden">
              <FilePlus2 className="w-8 h-8 mx-auto mb-2 opacity-60" />
              <p className="text-sm font-medium text-slate-600">Tu documento está vacío</p>
              <p className="text-xs mt-1 mb-4">Agrega un bloque desde la barra izquierda o empieza con un texto.</p>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  alAgregarBloque('texto');
                }}
                className="px-3 py-1.5 text-xs font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Añadir bloque de texto
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {bloques.map((bloque, indice) => {
                const seleccionado = bloque.id === bloqueSeleccionadoId;
                return (
                  <div
                    key={bloque.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      alSeleccionarBloque(bloque.id);
                    }}
                    className={`relative group rounded-lg transition ${
                      seleccionado
                        ? 'ring-2 ring-blue-500 bg-blue-50/15 p-2 -m-2'
                        : 'hover:ring-1 hover:ring-slate-300 p-1 -m-1'
                    } print:ring-0 print:p-0 print:m-0`}
                  >
                    {/* Controles flotantes del bloque */}
                    <div
                      className={`absolute -top-3 right-2 z-10 flex items-center gap-0.5 bg-white border border-slate-200 shadow-sm rounded-md px-1 py-0.5 print:hidden ${
                        seleccionado ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                      } transition-opacity`}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        disabled={indice === 0}
                        onClick={() => alMoverBloque(bloque.id, 'arriba')}
                        title="Subir bloque"
                        className="p-1 text-slate-600 hover:bg-slate-100 rounded disabled:opacity-30"
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={indice === bloques.length - 1}
                        onClick={() => alMoverBloque(bloque.id, 'abajo')}
                        title="Bajar bloque"
                        className="p-1 text-slate-600 hover:bg-slate-100 rounded disabled:opacity-30"
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => alDuplicarBloque(bloque.id)}
                        title="Duplicar bloque"
                        className="p-1 text-slate-600 hover:bg-slate-100 rounded"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => alEliminarBloque(bloque.id)}
                        title="Eliminar bloque"
                        className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {renderizarContenidoBloque(bloque)}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Pie de página */}
        <footer className="mt-8 pt-2.5 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>{pie.textoIzquierda}</span>
          <span>{pie.textoDerecha}</span>
        </footer>
      </div>
    </main>
  );
};
