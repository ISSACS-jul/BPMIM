/**
 * Abre el diálogo nativo de "Guardar como..." del sistema operativo (Arch Linux / GTK / Windows)
 * para que el usuario pueda elegir libremente en qué carpeta guardar el archivo (texto o binario).
 */

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const lector = new FileReader();
    lector.onload = () => resolve(lector.result as string);
    lector.onerror = () => reject(lector.error);
    lector.readAsDataURL(blob);
  });
}

export async function saveFileWithDialog(
  nombreArchivoPorDefecto: string,
  contenido: string | Blob,
  nombreFiltro: string = "Archivo JSON (*.json)",
  extensionFiltro: string = "json"
): Promise<{ success: boolean; path?: string; canceled?: boolean }> {
  const esBinario = contenido instanceof Blob;

  // 1. Intentar mediante el comando nativo de Tauri
  try {
    const esTauri =
      typeof window !== "undefined" &&
      (Boolean((window as any).__TAURI_INTERNALS__) ||
        Boolean((window as any).__TAURI__));

    if (esTauri) {
      const { invoke } = await import("@tauri-apps/api/core");

      if (esBinario) {
        const datosBase64 = await blobToBase64(contenido as Blob);
        const rutaGuardada = await invoke<string | null>("save_binary_file_native", {
          defaultFilename: nombreArchivoPorDefecto,
          dataBase64: datosBase64,
          filterName: nombreFiltro,
          filterExt: extensionFiltro,
        });
        if (rutaGuardada) return { success: true, path: rutaGuardada };
        return { success: false, canceled: true };
      } else {
        const rutaGuardada = await invoke<string | null>("save_file_native", {
          defaultFilename: nombreArchivoPorDefecto,
          content: contenido as string,
          filterName: nombreFiltro,
          filterExt: extensionFiltro,
        });
        if (rutaGuardada) return { success: true, path: rutaGuardada };
        return { success: false, canceled: true };
      }
    }
  } catch (errorTauri) {
    console.warn("Tauri native save dialog not available, trying browser API:", errorTauri);
  }

  // 2. Intentar mediante la File System Access API del navegador (showSaveFilePicker)
  try {
    if ("showSaveFilePicker" in window) {
      const mime =
        extensionFiltro === "json"
          ? "application/json"
          : extensionFiltro === "zip"
          ? "application/zip"
          : extensionFiltro === "tex"
          ? "text/plain"
          : "application/octet-stream";

      const manejador = await (window as any).showSaveFilePicker({
        suggestedName: nombreArchivoPorDefecto,
        types: [
          {
            description: nombreFiltro,
            accept: { [mime]: [`.${extensionFiltro}`] },
          },
        ],
      });

      const escribible = await manejador.createWritable();
      if (esBinario) {
        await escribible.write(contenido as Blob);
      } else {
        await escribible.write(contenido as string);
      }
      await escribible.close();
      return { success: true, path: manejador.name };
    }
  } catch (errorSelector: any) {
    if (errorSelector.name === "AbortError") {
      return { success: false, canceled: true };
    }
    console.warn("showSaveFilePicker failed, falling back to download:", errorSelector);
  }

  // 3. Fallback estándar mediante descarga clásica del navegador
  try {
    let blob: Blob;
    if (esBinario) {
      blob = contenido as Blob;
    } else {
      const tipoMime = extensionFiltro === "json" ? "application/json" : "text/plain";
      blob = new Blob([contenido as string], { type: `${tipoMime};charset=utf-8` });
    }
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = nombreArchivoPorDefecto;
    document.body.appendChild(enlace);
    enlace.click();
    document.body.removeChild(enlace);
    URL.revokeObjectURL(url);
    return { success: true };
  } catch (errorFallback) {
    console.error("All save methods failed:", errorFallback);
    return { success: false };
  }
}
