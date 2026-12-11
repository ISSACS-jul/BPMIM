import { useEffect } from 'react';
import 'katex/dist/katex.min.css';
import { useDocumento } from './hooks/useDocumento';
import { BarraSuperior } from './components/BarraSuperior';
import { PaletaBloques } from './components/PaletaBloques';
import { LienzoDocumento } from './components/LienzoDocumento';
import { PanelInspector } from './components/PanelInspector';

export function App() {
  const {
    documento,
    bloqueSeleccionado,
    bloqueSeleccionadoId,
    setBloqueSeleccionadoId,
    puedeDeshacer,
    puedeRehacer,
    deshacer,
    rehacer,
    actualizarEncabezado,
    actualizarPie,
    actualizarEstilo,
    restablecerEstilo,
    agregarBloque,
    actualizarBloque,
    eliminarBloque,
    duplicarBloque,
    moverBloque,
    reordenarBloques,
    cargarPlantilla,
    importarDocumentoDesdeJson,
  } = useDocumento();

  useEffect(() => {
    const manejarAtajoTeclado = (evento: KeyboardEvent) => {
      if ((evento.metaKey || evento.ctrlKey) && evento.key.toLowerCase() === 'z') {
        if (evento.shiftKey) {
          evento.preventDefault();
          rehacer();
        } else {
          evento.preventDefault();
          deshacer();
        }
      } else if ((evento.metaKey || evento.ctrlKey) && evento.key.toLowerCase() === 'y') {
        evento.preventDefault();
        rehacer();
      }
    };

    window.addEventListener('keydown', manejarAtajoTeclado);
    return () => window.removeEventListener('keydown', manejarAtajoTeclado);
  }, [deshacer, rehacer]);

  const manejarImprimir = () => {
    window.print();
  };

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-slate-100 text-slate-900 print:h-auto print:overflow-visible print:bg-white">
      <BarraSuperior
        documento={documento}
        puedeDeshacer={puedeDeshacer}
        puedeRehacer={puedeRehacer}
        alDeshacer={deshacer}
        alRehacer={rehacer}
        alCargarPlantilla={cargarPlantilla}
        alImportarJson={importarDocumentoDesdeJson}
        alImprimir={manejarImprimir}
      />

      <div className="flex-1 flex min-h-0 overflow-hidden print:block print:overflow-visible">
        <PaletaBloques alAgregarBloque={(tipo) => agregarBloque(tipo)} />

        <LienzoDocumento
          documento={documento}
          bloqueSeleccionadoId={bloqueSeleccionadoId}
          alSeleccionarBloque={setBloqueSeleccionadoId}
          alMoverBloque={moverBloque}
          alDuplicarBloque={duplicarBloque}
          alEliminarBloque={eliminarBloque}
          alAgregarBloque={(tipo) => agregarBloque(tipo)}
        />

        <PanelInspector
          documento={documento}
          bloqueSeleccionado={bloqueSeleccionado}
          alSeleccionarBloque={setBloqueSeleccionadoId}
          alActualizarEncabezado={actualizarEncabezado}
          alActualizarPie={actualizarPie}
          alActualizarEstilo={actualizarEstilo}
          alRestablecerEstilo={restablecerEstilo}
          alActualizarBloque={actualizarBloque}
          alEliminarBloque={eliminarBloque}
          alReordenarBloques={reordenarBloques}
        />
      </div>
    </div>
  );
}

export default App;
