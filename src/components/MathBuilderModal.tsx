import React, { useState, useEffect, useRef } from "react";
import {
  MathList,
  MathCursor,
  charNode,
  nextMathId,
  mathListToLatex,
  latexToMathList,
  insertNodesAtCursor,
  deleteBeforeCursor,
  moveCursor,
  getListAtPath,
  updateListAtPath,
} from "../utils/mathAst";
import { VisualMathField } from "./VisualMathField";
import { buildSymbolabTileRows } from "./math-builder/symbolabTiles";
import { PaletaSimbolosMath } from "./math-builder/PaletaSimbolosMath";
import { X, Check, Sigma, Eraser, ArrowLeft, ArrowRight } from "lucide-react";

interface MathBuilderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsert: (latexWrapped: string) => void;
  initialLatex?: string;
  initialBlockMode?: boolean;
}

export const MathBuilderModal: React.FC<MathBuilderModalProps> = ({
  isOpen,
  onClose,
  onInsert,
  initialLatex = "",
  initialBlockMode = false,
}) => {
  const [root, setRoot] = useState<MathList>([]);
  const [cursor, setCursor] = useState<MathCursor>({ path: [], index: 0 });
  const [displayMode, setDisplayMode] = useState<"inline" | "block">(
    initialBlockMode ? "block" : "inline"
  );
  const fieldRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      const parsed = initialLatex ? latexToMathList(initialLatex) : [];
      setRoot(parsed);
      setCursor({ path: [], index: parsed.length });
      setDisplayMode(initialBlockMode ? "block" : "inline");
      setTimeout(() => fieldRef.current?.focus(), 60);
    }
  }, [isOpen, initialLatex, initialBlockMode]);

  const applyInsert = (
    nodes: Parameters<typeof insertNodesAtCursor>[2],
    focusInside?: { nodeId: string; slot: string }
  ) => {
    const res = insertNodesAtCursor(root, cursor, nodes, focusInside);
    setRoot(res.root);
    setCursor(res.cursor);
    setTimeout(() => fieldRef.current?.focus(), 0);
  };

  const insertFractionSmart = () => {
    const list = getListAtPath(root, cursor.path) || [];
    let takeCount = 0;
    for (let k = cursor.index - 1; k >= 0; k--) {
      const n = list[k];
      if (n.type === "char" && /[a-zA-Z0-9.]/.test(n.value)) {
        takeCount++;
      } else {
        break;
      }
    }

    const id = nextMathId();
    if (takeCount > 0) {
      const taken = list.slice(cursor.index - takeCount, cursor.index);
      const nextRoot = updateListAtPath(root, cursor.path, (l) => {
        const copy = [...l];
        copy.splice(cursor.index - takeCount, takeCount, {
          id,
          type: "frac",
          num: taken,
          den: [],
        });
        return copy;
      });
      setRoot(nextRoot);
      setCursor({
        path: [...cursor.path, { nodeId: id, slot: "den" }],
        index: 0,
      });
      setTimeout(() => fieldRef.current?.focus(), 0);
    } else {
      applyInsert([{ id, type: "frac", num: [], den: [] }], { nodeId: id, slot: "num" });
    }
  };

  const handleConfirm = () => {
    const latex = mathListToLatex(root).trim();
    if (!latex) return;
    const wrapped = displayMode === "block" ? `\n$$${latex}$$\n` : `$${latex}$`;
    onInsert(wrapped);
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleConfirm();
      return;
    }

    if (e.key === "Backspace") {
      e.preventDefault();
      const res = deleteBeforeCursor(root, cursor);
      setRoot(res.root);
      setCursor(res.cursor);
      return;
    }

    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setCursor((prev) => moveCursor(root, prev, -1));
      return;
    }

    if (e.key === "ArrowRight" || e.key === "Tab") {
      e.preventDefault();
      setCursor((prev) => moveCursor(root, prev, e.shiftKey ? -1 : 1));
      return;
    }

    if (e.ctrlKey || e.metaKey || e.altKey) return;

    if (e.key === "/") {
      e.preventDefault();
      insertFractionSmart();
      return;
    }

    if (e.key === "^") {
      e.preventDefault();
      const id = nextMathId();
      applyInsert([{ id, type: "sup", exp: [] }], { nodeId: id, slot: "exp" });
      return;
    }

    if (e.key === "_") {
      e.preventDefault();
      const id = nextMathId();
      applyInsert([{ id, type: "sub", sub: [] }], { nodeId: id, slot: "sub" });
      return;
    }

    if (e.key === "*") {
      e.preventDefault();
      applyInsert([charNode("·", "\\cdot ")]);
      return;
    }

    if (e.key.length === 1) {
      e.preventDefault();
      applyInsert([charNode(e.key)]);
    }
  };

  if (!isOpen) return null;

  const { row1, row2, extraTiles } = buildSymbolabTileRows(
    root,
    applyInsert,
    insertFractionSmart
  );

  return (
    <div className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-850 border border-slate-700 w-full max-w-3xl rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-750 bg-slate-900 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sky-500/20 text-sky-400 border border-sky-500/30 flex items-center justify-center">
              <Sigma className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100">
                {initialLatex ? "Editar Fórmula Directamente" : "Editor Visual de Fórmulas"}
              </h3>
              <p className="text-[11px] text-slate-400">
                Haz clic en la pizarra o en cualquier cuadrito □ para escribir directamente (sin código)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-750"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto max-h-[82vh]">
          <PaletaSimbolosMath row1={row1} row2={row2} extraTiles={extraTiles} />

          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>
                Pizarra interactiva: escribe directo, usa <code className="text-sky-400">/</code> para fracción,{" "}
                <code className="text-sky-400">^</code> para exponente, o haz clic en cualquier espacio{" "}
                <code className="text-sky-400">□</code>
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setCursor((prev) => moveCursor(root, prev, -1));
                    fieldRef.current?.focus();
                  }}
                  className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-300 flex items-center gap-1"
                >
                  <ArrowLeft className="w-3 h-3" /> Anterior
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCursor((prev) => moveCursor(root, prev, 1));
                    fieldRef.current?.focus();
                  }}
                  className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-300 flex items-center gap-1"
                >
                  Siguiente <ArrowRight className="w-3 h-3" />
                </button>
                {root.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setRoot([]);
                      setCursor({ path: [], index: 0 });
                      fieldRef.current?.focus();
                    }}
                    className="px-2 py-0.5 rounded bg-slate-800 hover:bg-rose-950/40 border border-slate-700 text-slate-400 hover:text-rose-400 flex items-center gap-1"
                  >
                    <Eraser className="w-3 h-3" /> Limpiar
                  </button>
                )}
              </div>
            </div>

            <VisualMathField
              root={root}
              cursor={cursor}
              onSetCursor={setCursor}
              onKeyDown={handleKeyDown}
              containerRef={fieldRef}
            />
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400 font-medium">Ubicación:</span>
            <button
              type="button"
              onClick={() => setDisplayMode("inline")}
              className={`px-2.5 py-1 rounded-lg border font-medium ${
                displayMode === "inline"
                  ? "bg-sky-600/20 border-sky-500 text-sky-400"
                  : "bg-slate-800 border-slate-700 text-slate-400"
              }`}
            >
              En la misma línea
            </button>
            <button
              type="button"
              onClick={() => setDisplayMode("block")}
              className={`px-2.5 py-1 rounded-lg border font-medium ${
                displayMode === "block"
                  ? "bg-sky-600/20 border-sky-500 text-sky-400"
                  : "bg-slate-800 border-slate-700 text-slate-400"
              }`}
            >
              Centrada en bloque
            </button>
          </div>
        </div>

        <div className="px-5 py-3 bg-slate-900 border-t border-slate-750 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 border border-slate-700 rounded-lg"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={root.length === 0}
            onClick={handleConfirm}
            className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 rounded-lg disabled:opacity-40"
          >
            <Check className="w-3.5 h-3.5" />
            <span>{initialLatex ? "Actualizar Fórmula" : "Insertar Fórmula"}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
