import React from "react";
import { BloqueContenido } from "../../types/quiz";
import { resolveBlockImageSrc } from "../../utils/blockRenderer";
import { Sparkles } from "lucide-react";

interface BloqueImagenProps {
  block: Extract<BloqueContenido, { tipo: "image" }>;
  onUpdate: (updater: (b: BloqueContenido) => BloqueContenido) => void;
}

export const BloqueImagen: React.FC<BloqueImagenProps> = ({ block, onUpdate }) => (
  <div className="flex flex-col sm:flex-row items-center gap-3">
    <div className="w-24 h-24 rounded-lg bg-slate-950 border border-slate-700 shrink-0 flex items-center justify-center overflow-hidden">
      <img
        src={resolveBlockImageSrc(block.src)}
        alt={block.leyenda || "Imagen"}
        className="w-full h-full object-contain"
      />
    </div>
    <div className="flex-1 w-full space-y-2 text-xs">
      <input
        type="text"
        value={block.leyenda || ""}
        onChange={(e) =>
          onUpdate((b) => (b.tipo === "image" ? { ...b, leyenda: e.target.value } : b))
        }
        placeholder="Pie de figura o título (opcional)"
        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950/60 border border-slate-700 text-slate-100 text-xs"
      />
      <div className="flex items-center gap-1.5">
        <span className="text-[11px] text-slate-400">Tamaño:</span>
        {[25, 50, 75, 100].map((pct) => (
          <button
            key={pct}
            type="button"
            onClick={() =>
              onUpdate((b) => (b.tipo === "image" ? { ...b, anchoPorcentaje: pct } : b))
            }
            className={`text-[10px] px-2 py-0.5 rounded font-semibold ${
              block.anchoPorcentaje === pct
                ? "bg-sky-600 text-white"
                : "bg-slate-800 text-slate-400 hover:text-slate-200"
            }`}
          >
            {pct}%
          </button>
        ))}
      </div>
    </div>
  </div>
);

interface BloqueTablaProps {
  block: Extract<BloqueContenido, { tipo: "table" }>;
  onUpdate: (updater: (b: BloqueContenido) => BloqueContenido) => void;
}

export const BloqueTabla: React.FC<BloqueTablaProps> = ({ block, onUpdate }) => (
  <div className="space-y-2">
    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
      <span className="text-slate-400">
        Haz clic en cualquier celda para escribir o pulsa ✨ para convertirla en hueco:
      </span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() =>
            onUpdate((b) => {
              if (b.tipo !== "table") return b;
              const cols = b.filas[0]?.length || 3;
              return {
                ...b,
                filas: [...b.filas, Array.from({ length: cols }, () => ({ texto: "" }))],
              };
            })
          }
          className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-750 border border-slate-700 text-sky-400 font-semibold"
        >
          + Fila
        </button>
        <button
          type="button"
          onClick={() =>
            onUpdate((b) => {
              if (b.tipo !== "table") return b;
              return {
                ...b,
                filas: b.filas.map((r, ri) => [
                  ...r,
                  { texto: ri === 0 ? `Col ${r.length + 1}` : "" },
                ]),
              };
            })
          }
          className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-750 border border-slate-700 text-sky-400 font-semibold"
        >
          + Columna
        </button>
      </div>
    </div>

    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <tbody>
          {block.filas.map((row, rIdx) => (
            <tr key={rIdx}>
              {row.map((cell, cIdx) => (
                <td key={cIdx} className="p-0.5">
                  <div className="relative flex items-center">
                    <input
                      type="text"
                      value={cell.texto}
                      onChange={(e) =>
                        onUpdate((b) => {
                          if (b.tipo !== "table") return b;
                          return {
                            ...b,
                            filas: b.filas.map((rw, ri) =>
                              ri === rIdx
                                ? rw.map((cl, ci) =>
                                    ci === cIdx ? { ...cl, texto: e.target.value } : cl
                                  )
                                : rw
                            ),
                          };
                        })
                      }
                      placeholder={rIdx === 0 ? `Col ${cIdx + 1}` : "..."}
                      className={`w-full px-2 py-1 pr-6 rounded text-xs border ${
                        rIdx === 0
                          ? "bg-sky-500/10 border-sky-500/30 font-bold text-sky-300"
                          : cell.esHueco
                          ? "bg-amber-500/10 border-amber-500/50 text-amber-200"
                          : "bg-slate-950/60 border-slate-700 text-slate-200"
                      }`}
                    />
                    {rIdx > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdate((b) => {
                            if (b.tipo !== "table") return b;
                            return {
                              ...b,
                              filas: b.filas.map((rw, ri) =>
                                ri === rIdx
                                  ? rw.map((cl, ci) =>
                                      ci === cIdx ? { ...cl, esHueco: !cl.esHueco } : cl
                                    )
                                  : rw
                              ),
                            };
                          })
                        }
                        title="Alternar como espacio para completar"
                        className={`absolute right-1 p-0.5 ${
                          cell.esHueco ? "text-amber-400" : "text-slate-500 hover:text-amber-300"
                        }`}
                      >
                        <Sparkles className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);
