import { useState, useEffect, useCallback } from 'react';
import {
  Documento,
  BloqueDocumento,
  TipoBloque,
  EncabezadoDocumento,
  PieDocumento,
  EstiloDocumento,
} from '../types/documento';
import {
  ESTILO_POR_DEFECTO,
  PLANTILLAS_PREAJUSTE,
  crearBloquePorDefecto,
  generarId,
} from '../data/preajustes';

const CLAVE_ALMACENAMIENTO = 'guia_docente_documento_actual_v1';

const construirDocumentoInicial = (): Documento => {
  try {
    const guardado = localStorage.getItem(CLAVE_ALMACENAMIENTO);
    if (guardado) {
      const parseado = JSON.parse(guardado) as Documento;
      if (parseado && Array.isArray(parseado.bloques) && parseado.encabezado) {
        return parseado;
      }
    }
  } catch {
    // Si falla el parseo, usamos la plantilla por defecto
  }

  const plantillaBase = PLANTILLAS_PREAJUSTE[0];
  return {
    ...plantillaBase.documento,
    id: generarId(),
    actualizadoEn: new Date().toISOString(),
  };
};

export const useDocumento = () => {
  const [documento, setDocumento] = useState<Documento>(construirDocumentoInicial);
  const [bloqueSeleccionadoId, setBloqueSeleccionadoId] = useState<string | null>(null);
  const [historialPasado, setHistorialPasado] = useState<Documento[]>([]);
  const [historialFuturo, setHistorialFuturo] = useState<Documento[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE_ALMACENAMIENTO, JSON.stringify(documento));
    } catch {
      // Ignorar errores de cuota de almacenamiento
    }
  }, [documento]);

  const aplicarCambio = useCallback((actualizador: (actual: Documento) => Documento) => {
    setDocumento((actual) => {
      const siguiente = actualizador(actual);
      if (siguiente === actual) return actual;
      setHistorialPasado((prev) => [...prev.slice(-29), actual]);
      setHistorialFuturo([]);
      return {
        ...siguiente,
        actualizadoEn: new Date().toISOString(),
      };
    });
  }, []);

  const deshacer = useCallback(() => {
    setHistorialPasado((pasado) => {
      if (pasado.length === 0) return pasado;
      const anterior = pasado[pasado.length - 1];
      setDocumento((actual) => {
        setHistorialFuturo((futuro) => [actual, ...futuro]);
        return anterior;
      });
      return pasado.slice(0, -1);
    });
  }, []);

  const rehacer = useCallback(() => {
    setHistorialFuturo((futuro) => {
      if (futuro.length === 0) return futuro;
      const siguiente = futuro[0];
      setDocumento((actual) => {
        setHistorialPasado((pasado) => [...pasado, actual]);
        return siguiente;
      });
      return futuro.slice(1);
    });
  }, []);

  const actualizarEncabezado = useCallback(
    (cambios: Partial<EncabezadoDocumento>) => {
      aplicarCambio((doc) => ({
        ...doc,
        encabezado: { ...doc.encabezado, ...cambios },
      }));
    },
    [aplicarCambio]
  );

  const actualizarPie = useCallback(
    (cambios: Partial<PieDocumento>) => {
      aplicarCambio((doc) => ({
        ...doc,
        pie: { ...doc.pie, ...cambios },
      }));
    },
    [aplicarCambio]
  );

  const actualizarEstilo = useCallback(
    (cambios: Partial<EstiloDocumento>) => {
      aplicarCambio((doc) => ({
        ...doc,
        estilo: { ...doc.estilo, ...cambios },
      }));
    },
    [aplicarCambio]
  );

  const restablecerEstilo = useCallback(() => {
    actualizarEstilo(ESTILO_POR_DEFECTO);
  }, [actualizarEstilo]);

  const agregarBloque = useCallback(
    (tipo: TipoBloque, indice?: number) => {
      const nuevoBloque = crearBloquePorDefecto(tipo);
      aplicarCambio((doc) => {
        const bloques = [...doc.bloques];
        if (typeof indice === 'number' && indice >= 0 && indice <= bloques.length) {
          bloques.splice(indice, 0, nuevoBloque);
        } else {
          bloques.push(nuevoBloque);
        }
        return { ...doc, bloques };
      });
      setBloqueSeleccionadoId(nuevoBloque.id);
      return nuevoBloque.id;
    },
    [aplicarCambio]
  );

  const actualizarBloque = useCallback(
    <T extends BloqueDocumento>(id: string, cambios: Partial<T>) => {
      aplicarCambio((doc) => ({
        ...doc,
        bloques: doc.bloques.map((b) => (b.id === id ? ({ ...b, ...cambios } as BloqueDocumento) : b)),
      }));
    },
    [aplicarCambio]
  );

  const eliminarBloque = useCallback(
    (id: string) => {
      aplicarCambio((doc) => ({
        ...doc,
        bloques: doc.bloques.filter((b) => b.id !== id),
      }));
      setBloqueSeleccionadoId((actual) => (actual === id ? null : actual));
    },
    [aplicarCambio]
  );

  const duplicarBloque = useCallback(
    (id: string) => {
      aplicarCambio((doc) => {
        const indice = doc.bloques.findIndex((b) => b.id === id);
        if (indice === -1) return doc;
        const original = doc.bloques[indice];
        const copia = JSON.parse(JSON.stringify(original)) as BloqueDocumento;
        copia.id = generarId();
        const bloques = [...doc.bloques];
        bloques.splice(indice + 1, 0, copia);
        return { ...doc, bloques };
      });
    },
    [aplicarCambio]
  );

  const moverBloque = useCallback(
    (id: string, direccion: 'arriba' | 'abajo') => {
      aplicarCambio((doc) => {
        const indice = doc.bloques.findIndex((b) => b.id === id);
        if (indice === -1) return doc;
        const destino = direccion === 'arriba' ? indice - 1 : indice + 1;
        if (destino < 0 || destino >= doc.bloques.length) return doc;
        const bloques = [...doc.bloques];
        const [item] = bloques.splice(indice, 1);
        bloques.splice(destino, 0, item);
        return { ...doc, bloques };
      });
    },
    [aplicarCambio]
  );

  const reordenarBloques = useCallback(
    (indiceOrigen: number, indiceDestino: number) => {
      aplicarCambio((doc) => {
        if (
          indiceOrigen === indiceDestino ||
          indiceOrigen < 0 ||
          indiceDestino < 0 ||
          indiceOrigen >= doc.bloques.length ||
          indiceDestino >= doc.bloques.length
        ) {
          return doc;
        }
        const bloques = [...doc.bloques];
        const [movido] = bloques.splice(indiceOrigen, 1);
        bloques.splice(indiceDestino, 0, movido);
        return { ...doc, bloques };
      });
    },
    [aplicarCambio]
  );

  const cargarPlantilla = useCallback(
    (idPlantilla: string) => {
      const encontrada = PLANTILLAS_PREAJUSTE.find((p) => p.id === idPlantilla);
      if (!encontrada) return;
      aplicarCambio(() => ({
        ...JSON.parse(JSON.stringify(encontrada.documento)),
        id: generarId(),
        actualizadoEn: new Date().toISOString(),
      }));
      setBloqueSeleccionadoId(null);
    },
    [aplicarCambio]
  );

  const importarDocumentoDesdeJson = useCallback(
    (contenidoJson: string): boolean => {
      try {
        const parseado = JSON.parse(contenidoJson) as Documento;
        if (!parseado || !Array.isArray(parseado.bloques) || !parseado.encabezado) {
          return false;
        }
        aplicarCambio(() => ({
          ...parseado,
          id: parseado.id || generarId(),
          estilo: { ...ESTILO_POR_DEFECTO, ...(parseado.estilo || {}) },
          actualizadoEn: new Date().toISOString(),
        }));
        setBloqueSeleccionadoId(null);
        return true;
      } catch {
        return false;
      }
    },
    [aplicarCambio]
  );

  const bloqueSeleccionado =
    documento.bloques.find((b) => b.id === bloqueSeleccionadoId) || null;

  return {
    documento,
    bloqueSeleccionado,
    bloqueSeleccionadoId,
    setBloqueSeleccionadoId,
    puedeDeshacer: historialPasado.length > 0,
    puedeRehacer: historialFuturo.length > 0,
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
  };
};
