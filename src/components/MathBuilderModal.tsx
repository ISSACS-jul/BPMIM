import React, { useState, useEffect, useRef } from "react";
import katex from "katex";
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
} from "../services/mathAst";
import { VisualMathField } from "./VisualMathField";
import {
  X,
  Check,
  Sigma,
  Eraser,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";

interface MathBuilderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsert: (latexWrapped: string) => void;
  initialLatex?: string;
  initialBlockMode?: boolean;
}

interface SymbolabTile {
  preview: string;
  title: string;
  action: () => void;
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
  const [showMoreTiles, setShowMoreTiles] = useState(false);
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
    // Si hay caracteres simples justo antes del cursor (ej. "1" o "x"), moverlos al numerador
    let takeCount = 0;
    for (let k = cursor.index - 1; k >= 0; k--) {
      const n = list[k];
      if (
        n.type === "char" &&
        /[a-zA-Z0-9.]/.test(n.value)
      ) {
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

  const handleConfirm = () => {
    const latex = mathListToLatex(root).trim();
    if (!latex) return;
    const wrapped = displayMode === "block" ? `\n$$${latex}$$\n` : `$${latex}$`;
    onInsert(wrapped);
    onClose();
  };

  if (!isOpen) return null;

  const row1: SymbolabTile[] = [
    {
      preview: "x^2",
      title: "Al cuadrado",
      action: () => {
        const id = nextMathId();
        applyInsert([{ id, type: "sup", exp: [charNode("2")] }]);
      },
    },
    {
      preview: "x^{\\square}",
      title: "Potencia",
      action: () => {
        const id = nextMathId();
        applyInsert([{ id, type: "sup", exp: [] }], { nodeId: id, slot: "exp" });
      },
    },
    {
      preview: "\\log_{\\square}",
      title: "Logaritmo",
      action: () => {
        const subId = nextMathId();
        const grpId = nextMathId();
        applyInsert(
          [
            charNode("l"),
            charNode("o"),
            charNode("g"),
            { id: subId, type: "sub", sub: [] },
            { id: grpId, type: "group", body: [] },
          ],
          { nodeId: subId, slot: "sub" }
        );
      },
    },
    {
      preview: "\\sqrt{\\square}",
      title: "Raíz cuadrada",
      action: () => {
        const id = nextMathId();
        applyInsert([{ id, type: "sqrt", body: [] }], { nodeId: id, slot: "body" });
      },
    },
    {
      preview: "\\sqrt[\\square]{\\square}",
      title: "Raíz n-ésima",
      action: () => {
        const id = nextMathId();
        applyInsert([{ id, type: "sqrt", index: [], body: [] }], { nodeId: id, slot: "index" });
      },
    },
    {
      preview: "\\le",
      title: "Menor o igual",
      action: () => applyInsert([charNode("≤", "\\le ")]),
    },
    {
      preview: "\\ge",
      title: "Mayor o igual",
      action: () => applyInsert([charNode("≥", "\\ge ")]),
    },
    {
      preview: "\\frac{\\square}{\\square}",
      title: "Fracción",
      action: insertFractionSmart,
    },
    {
      preview: "\\cdot",
      title: "Multiplicación",
      action: () => applyInsert([charNode("·", "\\cdot ")]),
    },
    {
      preview: "\\div",
      title: "División",
      action: () => applyInsert([charNode("÷", "\\div ")]),
    },
    {
      preview: "x^{\\circ}",
      title: "Grados",
      action: () => {
        const id = nextMathId();
        applyInsert([{ id, type: "sup", exp: [charNode("°", "\\circ")] }]);
      },
    },
    {
      preview: "\\pi",
      title: "Pi",
      action: () => applyInsert([charNode("π", "\\pi ")]),
    },
  ];

  const row2: SymbolabTile[] = [
    {
      preview: "(\\square)'",
      title: "Derivada prima",
      action: () => {
        const id = nextMathId();
        applyInsert([{ id, type: "group", body: [], suffix: "'" }], { nodeId: id, slot: "body" });
      },
    },
    {
      preview: "\\frac{d}{dx}",
      title: "Derivada d/dx",
      action: () => {
        const id = nextMathId();
        applyInsert([
          { id, type: "frac", num: [charNode("d")], den: [charNode("d"), charNode("x")] },
        ]);
      },
    },
    {
      preview: "\\frac{\\partial}{\\partial x}",
      title: "Derivada parcial",
      action: () => {
        const id = nextMathId();
        applyInsert([
          {
            id,
            type: "frac",
            num: [charNode("∂", "\\partial ")],
            den: [charNode("∂", "\\partial "), charNode("x")],
          },
        ]);
      },
    },
    {
      preview: "\\int",
      title: "Integral",
      action: () => {
        const id = nextMathId();
        applyInsert([{ id, type: "int", definite: false, lower: [], upper: [] }]);
      },
    },
    {
      preview: "\\int_{\\square}^{\\square}",
      title: "Integral definida",
      action: () => {
        const id = nextMathId();
        applyInsert([{ id, type: "int", definite: true, lower: [], upper: [] }], {
          nodeId: id,
          slot: "lower",
        });
      },
    },
    {
      preview: "\\lim",
      title: "Límite",
      action: () => {
        const id = nextMathId();
        applyInsert(
          [{ id, type: "lim", varTo: [charNode("x"), charNode("→", "\\to ")] }],
          { nodeId: id, slot: "varTo" }
        );
      },
    },
    {
      preview: "\\sum",
      title: "Sumatoria",
      action: () => {
        const id = nextMathId();
        applyInsert([{ id, type: "sum", lower: [], upper: [] }], {
          nodeId: id,
          slot: "lower",
        });
      },
    },
    {
      preview: "\\infty",
      title: "Infinito",
      action: () => applyInsert([charNode("∞", "\\infty ")]),
    },
    {
      preview: "\\theta",
      title: "Theta",
      action: () => applyInsert([charNode("θ", "\\theta ")]),
    },
    {
      preview: "(f\\circ g)",
      title: "Composición",
      action: () => {
        const id = nextMathId();
        applyInsert(
          [
            charNode("("),
            charNode("f"),
            charNode("∘", "\\circ "),
            charNode("g"),
            charNode(")"),
            { id, type: "group", body: [charNode("x")] },
          ],
          { nodeId: id, slot: "body" }
        );
      },
    },
    {
      preview: "f(x)",
      title: "Función f(x)",
      action: () => {
        const id = nextMathId();
        applyInsert([{ id, type: "group", prefix: "f", body: [charNode("x")] }], {
          nodeId: id,
          slot: "body",
        });
      },
    },
    {
      preview: "\\begin{pmatrix} \\square & \\square \\\\ \\square & \\square \\end{pmatrix}",
      title: "Matriz 2×2",
      action: () => {
        const id = nextMathId();
        applyInsert([{ id, type: "matrix2", cells: [[], [], [], []] }], {
          nodeId: id,
          slot: "c0",
        });
      },
    },
  ];

  const extraTiles: SymbolabTile[] = [
    {
      preview: "x_{\\square}",
      title: "Subíndice",
      action: () => {
        const id = nextMathId();
        applyInsert([{ id, type: "sub", sub: [] }], { nodeId: id, slot: "sub" });
      },
    },
    { preview: "\\pm", title: "Más / Menos", action: () => applyInsert([charNode("±", "\\pm ")]) },
    { preview: "\\neq", title: "Diferente", action: () => applyInsert([charNode("≠", "\\neq ")]) },
    { preview: "\\approx", title: "Aproximado", action: () => applyInsert([charNode("≈", "\\approx ")]) },
    { preview: "\\times", title: "Por (×)", action: () => applyInsert([charNode("×", "\\times ")]) },
    {
      preview: "\\vec{v}",
      title: "Vector",
      action: () => {
        const id = nextMathId();
        applyInsert([{ id, type: "vec", body: [] }], { nodeId: id, slot: "body" });
      },
    },
    { preview: "\\Delta", title: "Delta", action: () => applyInsert([charNode("Δ", "\\Delta ")]) },
    { preview: "\\alpha", title: "Alfa", action: () => applyInsert([charNode("α", "\\alpha ")]) },
    { preview: "\\beta", title: "Beta", action: () => applyInsert([charNode("β", "\\beta ")]) },
    { preview: "\\mu", title: "Mu", action: () => applyInsert([charNode("μ", "\\mu ")]) },
    { preview: "\\Omega", title: "Ohmios (Ω)", action: () => applyInsert([charNode("Ω", "\\Omega ")]) },
    { preview: "\\implies", title: "Entonces (⇒)", action: () => applyInsert([charNode("⇒", "\\implies ")]) },
    {
      preview: "\\begin{cases} \\square \\\\ \\square \\end{cases}",
      title: "Sistema de ecuaciones",
      action: () => {
        const id = nextMathId();
        applyInsert([{ id, type: "cases", rows: [[], []] }], { nodeId: id, slot: "r0" });
      },
    },
    {
      preview: "|x|",
      title: "Valor absoluto",
      action: () => {
        const id = nextMathId();
        applyInsert([{ id, type: "abs", body: [] }], { nodeId: id, slot: "body" });
      },
    },
    {
      preview: "\\text{m/s}",
      title: "m/s",
      action: () => applyInsert([charNode(" m/s", "\\,\\text{m/s}")]),
    },
    {
      preview: "\\text{m/s}^2",
      title: "m/s²",
      action: () => applyInsert([charNode(" m/s²", "\\,\\text{m/s}^2")]),
    },
  ];

  const renderTileButton = (tile: SymbolabTile, idx: number) => {
    let rendered = tile.title;
    try {
      rendered = katex.renderToString(tile.preview, { throwOnError: false });
    } catch {}
    return (
      <button
        key={idx}
        type="button"
        onClick={tile.action}
        title={tile.title}
        className="h-11 px-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-750 hover:border-sky-500/60 flex items-center justify-center transition-all active:scale-95"
      >
        <span
          className="text-sm text-slate-100 pointer-events-none"
          dangerouslySetInnerHTML={{ __html: rendered }}
        />
      </button>
    );
  };

  return (
    <div className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-850 border border-slate-700 w-full max-w-3xl rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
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

        {/* Body */}
        <div className="p-5 space-y-4 overflow-y-auto max-h-[82vh]">
          {/* 1. Paleta Visual Estilo Symbolab */}
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-750 space-y-1.5">
            <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
              {row1.map(renderTileButton)}
            </div>
            <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
              {row2.map(renderTileButton)}
            </div>

            {showMoreTiles && (
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 pt-1.5 border-t border-slate-800">
                {extraTiles.map(renderTileButton)}
              </div>
            )}

            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => setShowMoreTiles(!showMoreTiles)}
                className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-sky-400 px-3 py-0.5 rounded-full bg-slate-900 border border-slate-750 transition-colors"
              >
                {showMoreTiles ? (
                  <>
                    <ChevronUp className="w-3 h-3" /> Menos símbolos
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-3 h-3" /> Más símbolos y unidades
                  </>
                )}
              </button>
            </div>
          </div>

          {/* 2. Pizarra / Vista Previa Directamente Editable (WYSIWYG) */}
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

          {/* 3. Ubicación */}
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

        {/* Footer */}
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
