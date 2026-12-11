import { MathList, charNode, nextMathId, insertNodesAtCursor } from "../../utils/mathAst";

export interface SymbolabTile {
  preview: string;
  title: string;
  action: () => void;
}

type InsertFn = (
  nodes: Parameters<typeof insertNodesAtCursor>[2],
  focusInside?: { nodeId: string; slot: string }
) => void;

export function buildSymbolabTileRows(
  root: MathList,
  applyInsert: InsertFn,
  insertFractionSmart: () => void
): { row1: SymbolabTile[]; row2: SymbolabTile[]; extraTiles: SymbolabTile[] } {
  void root;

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

  return { row1, row2, extraTiles };
}
