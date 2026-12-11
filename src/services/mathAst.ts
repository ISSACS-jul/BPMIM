export type MathList = MathNode[];

export type MathNode =
  | { id: string; type: "char"; value: string; latex?: string }
  | { id: string; type: "frac"; num: MathList; den: MathList }
  | { id: string; type: "sup"; exp: MathList }
  | { id: string; type: "sub"; sub: MathList }
  | { id: string; type: "sqrt"; index?: MathList; body: MathList }
  | { id: string; type: "int"; definite: boolean; lower: MathList; upper: MathList }
  | { id: string; type: "sum"; lower: MathList; upper: MathList }
  | { id: string; type: "lim"; varTo: MathList }
  | { id: string; type: "group"; prefix?: string; body: MathList; suffix?: string }
  | { id: string; type: "vec"; body: MathList }
  | { id: string; type: "abs"; body: MathList }
  | { id: string; type: "matrix2"; cells: [MathList, MathList, MathList, MathList] }
  | { id: string; type: "cases"; rows: [MathList, MathList] };

export interface CursorPathSegment {
  nodeId: string;
  slot: string; // e.g. "num" | "den" | "exp" | "sub" | "body" | "index" | "lower" | "upper" | "varTo" | "c0".."c3" | "r0" | "r1"
}

export interface MathCursor {
  path: CursorPathSegment[];
  index: number;
}

let uidCounter = 1;
export function nextMathId(): string {
  uidCounter += 1;
  return `mn-${Date.now()}-${uidCounter}`;
}

export function charNode(value: string, latex?: string): MathNode {
  return { id: nextMathId(), type: "char", value, latex };
}

/**
 * Convierte el AST visual a LaTeX limpio para KaTeX y exportadores.
 */
export function mathListToLatex(list: MathList): string {
  return list
    .map((node) => {
      switch (node.type) {
        case "char":
          return node.latex ?? node.value;
        case "frac":
          return `\\frac{${mathListToLatex(node.num) || "\\square"}}{${mathListToLatex(node.den) || "\\square"}}`;
        case "sup":
          return `^{${mathListToLatex(node.exp) || "\\square"}}`;
        case "sub":
          return `_{${mathListToLatex(node.sub) || "\\square"}}`;
        case "sqrt":
          if (node.index !== undefined) {
            return `\\sqrt[${mathListToLatex(node.index) || "\\square"}]{${mathListToLatex(node.body) || "\\square"}}`;
          }
          return `\\sqrt{${mathListToLatex(node.body) || "\\square"}}`;
        case "int":
          if (node.definite) {
            return `\\int_{${mathListToLatex(node.lower) || "\\square"}}^{${mathListToLatex(node.upper) || "\\square"}} `;
          }
          return `\\int `;
        case "sum":
          return `\\sum_{${mathListToLatex(node.lower) || "\\square"}}^{${mathListToLatex(node.upper) || "\\square"}} `;
        case "lim":
          return `\\lim_{${mathListToLatex(node.varTo) || "\\square"}} `;
        case "group":
          return `${node.prefix || ""}(${mathListToLatex(node.body)})${node.suffix || ""}`;
        case "vec":
          return `\\vec{${mathListToLatex(node.body) || "\\square"}}`;
        case "abs":
          return `\\left|${mathListToLatex(node.body)}\\right|`;
        case "matrix2":
          return `\\begin{pmatrix} ${mathListToLatex(node.cells[0]) || "\\square"} & ${mathListToLatex(node.cells[1]) || "\\square"} \\\\ ${mathListToLatex(node.cells[2]) || "\\square"} & ${mathListToLatex(node.cells[3]) || "\\square"} \\end{pmatrix}`;
        case "cases":
          return `\\begin{cases} ${mathListToLatex(node.rows[0]) || "\\square"} \\\\ ${mathListToLatex(node.rows[1]) || "\\square"} \\end{cases}`;
      }
    })
    .join("");
}

/**
 * Obtiene la lista (MathList) en una ruta dada.
 */
export function getListAtPath(root: MathList, path: CursorPathSegment[]): MathList | null {
  let current: MathList = root;
  for (const seg of path) {
    const node = current.find((n) => n.id === seg.nodeId);
    if (!node) return null;
    const child = getNodeSlot(node, seg.slot);
    if (!child) return null;
    current = child;
  }
  return current;
}

function getNodeSlot(node: MathNode, slot: string): MathList | null {
  switch (node.type) {
    case "frac":
      return slot === "num" ? node.num : slot === "den" ? node.den : null;
    case "sup":
      return slot === "exp" ? node.exp : null;
    case "sub":
      return slot === "sub" ? node.sub : null;
    case "sqrt":
      return slot === "index" ? node.index ?? null : slot === "body" ? node.body : null;
    case "int":
    case "sum":
      return slot === "lower" ? node.lower : slot === "upper" ? node.upper : null;
    case "lim":
      return slot === "varTo" ? node.varTo : null;
    case "group":
    case "vec":
    case "abs":
      return slot === "body" ? node.body : null;
    case "matrix2": {
      const idx = Number(slot.replace("c", ""));
      return idx >= 0 && idx < 4 ? node.cells[idx] : null;
    }
    case "cases": {
      const idx = Number(slot.replace("r", ""));
      return idx >= 0 && idx < 2 ? node.rows[idx] : null;
    }
    default:
      return null;
  }
}

function setNodeSlot(node: MathNode, slot: string, nextList: MathList): MathNode {
  switch (node.type) {
    case "frac":
      return slot === "num" ? { ...node, num: nextList } : { ...node, den: nextList };
    case "sup":
      return { ...node, exp: nextList };
    case "sub":
      return { ...node, sub: nextList };
    case "sqrt":
      return slot === "index" ? { ...node, index: nextList } : { ...node, body: nextList };
    case "int":
      return slot === "lower" ? { ...node, lower: nextList } : { ...node, upper: nextList };
    case "sum":
      return slot === "lower" ? { ...node, lower: nextList } : { ...node, upper: nextList };
    case "lim":
      return { ...node, varTo: nextList };
    case "group":
    case "vec":
    case "abs":
      return { ...node, body: nextList };
    case "matrix2": {
      const idx = Number(slot.replace("c", ""));
      const nextCells: [MathList, MathList, MathList, MathList] = [...node.cells] as [MathList, MathList, MathList, MathList];
      nextCells[idx] = nextList;
      return { ...node, cells: nextCells };
    }
    case "cases": {
      const idx = Number(slot.replace("r", ""));
      const nextRows: [MathList, MathList] = [...node.rows] as [MathList, MathList];
      nextRows[idx] = nextList;
      return { ...node, rows: nextRows };
    }
    default:
      return node;
  }
}

export function getNodeSlotNames(node: MathNode): string[] {
  switch (node.type) {
    case "frac":
      return ["num", "den"];
    case "sup":
      return ["exp"];
    case "sub":
      return ["sub"];
    case "sqrt":
      return node.index !== undefined ? ["index", "body"] : ["body"];
    case "int":
      return node.definite ? ["lower", "upper"] : [];
    case "sum":
      return ["lower", "upper"];
    case "lim":
      return ["varTo"];
    case "group":
    case "vec":
    case "abs":
      return ["body"];
    case "matrix2":
      return ["c0", "c1", "c2", "c3"];
    case "cases":
      return ["r0", "r1"];
    default:
      return [];
  }
}

export function updateListAtPath(
  root: MathList,
  path: CursorPathSegment[],
  updater: (list: MathList) => MathList
): MathList {
  if (path.length === 0) return updater(root);
  const [head, ...rest] = path;
  return root.map((n) => {
    if (n.id !== head.nodeId) return n;
    const child = getNodeSlot(n, head.slot);
    if (!child) return n;
    return setNodeSlot(n, head.slot, updateListAtPath(child, rest, updater));
  });
}

export function insertNodesAtCursor(
  root: MathList,
  cursor: MathCursor,
  newNodes: MathNode[],
  focusInside?: { nodeId: string; slot: string }
): { root: MathList; cursor: MathCursor } {
  const nextRoot = updateListAtPath(root, cursor.path, (list) => {
    const copy = [...list];
    copy.splice(cursor.index, 0, ...newNodes);
    return copy;
  });

  if (focusInside) {
    return {
      root: nextRoot,
      cursor: {
        path: [...cursor.path, focusInside],
        index: 0,
      },
    };
  }

  return {
    root: nextRoot,
    cursor: {
      path: cursor.path,
      index: cursor.index + newNodes.length,
    },
  };
}

export function deleteBeforeCursor(
  root: MathList,
  cursor: MathCursor
): { root: MathList; cursor: MathCursor } {
  if (cursor.index > 0) {
    const nextRoot = updateListAtPath(root, cursor.path, (list) => {
      const copy = [...list];
      copy.splice(cursor.index - 1, 1);
      return copy;
    });
    return {
      root: nextRoot,
      cursor: { path: cursor.path, index: cursor.index - 1 },
    };
  }

  // Si estamos al principio de un slot interno, salimos al padre (y si el nodo quedó vacío lo borramos)
  if (cursor.path.length > 0) {
    const parentPath = cursor.path.slice(0, -1);
    const seg = cursor.path[cursor.path.length - 1];
    const parentList = getListAtPath(root, parentPath) || root;
    const nodeIdx = parentList.findIndex((n) => n.id === seg.nodeId);
    if (nodeIdx === -1) return { root, cursor };

    const node = parentList[nodeIdx];
    const slots = getNodeSlotNames(node);
    const allEmpty = slots.every((s) => (getNodeSlot(node, s)?.length || 0) === 0);

    if (allEmpty) {
      const nextRoot = updateListAtPath(root, parentPath, (list) =>
        list.filter((n) => n.id !== seg.nodeId)
      );
      return {
        root: nextRoot,
        cursor: { path: parentPath, index: nodeIdx },
      };
    }

    // Mover al inicio del nodo padre
    return {
      root,
      cursor: { path: parentPath, index: nodeIdx },
    };
  }

  return { root, cursor };
}

/**
 * Navega con flechas izquierda/derecha o Tab por todo el árbol visual.
 */
export function moveCursor(
  root: MathList,
  cursor: MathCursor,
  direction: -1 | 1
): MathCursor {
  const list = getListAtPath(root, cursor.path);
  if (!list) return { path: [], index: 0 };

  if (direction === 1) {
    if (cursor.index < list.length) {
      const nextNode = list[cursor.index];
      const slots = getNodeSlotNames(nextNode);
      if (slots.length > 0) {
        return {
          path: [...cursor.path, { nodeId: nextNode.id, slot: slots[0] }],
          index: 0,
        };
      }
      return { path: cursor.path, index: cursor.index + 1 };
    }
    // Fin del slot actual: pasar al siguiente slot del padre o salir después del padre
    if (cursor.path.length > 0) {
      const parentPath = cursor.path.slice(0, -1);
      const seg = cursor.path[cursor.path.length - 1];
      const parentList = getListAtPath(root, parentPath) || root;
      const nodeIdx = parentList.findIndex((n) => n.id === seg.nodeId);
      if (nodeIdx !== -1) {
        const node = parentList[nodeIdx];
        const slots = getNodeSlotNames(node);
        const slotIdx = slots.indexOf(seg.slot);
        if (slotIdx !== -1 && slotIdx + 1 < slots.length) {
          return {
            path: [...parentPath, { nodeId: node.id, slot: slots[slotIdx + 1] }],
            index: 0,
          };
        }
        return { path: parentPath, index: nodeIdx + 1 };
      }
    }
    return cursor;
  } else {
    if (cursor.index > 0) {
      const prevNode = list[cursor.index - 1];
      const slots = getNodeSlotNames(prevNode);
      if (slots.length > 0) {
        const lastSlot = slots[slots.length - 1];
        const slotList = getNodeSlot(prevNode, lastSlot) || [];
        return {
          path: [...cursor.path, { nodeId: prevNode.id, slot: lastSlot }],
          index: slotList.length,
        };
      }
      return { path: cursor.path, index: cursor.index - 1 };
    }
    // Inicio del slot actual: ir al slot anterior del padre o salir antes del padre
    if (cursor.path.length > 0) {
      const parentPath = cursor.path.slice(0, -1);
      const seg = cursor.path[cursor.path.length - 1];
      const parentList = getListAtPath(root, parentPath) || root;
      const nodeIdx = parentList.findIndex((n) => n.id === seg.nodeId);
      if (nodeIdx !== -1) {
        const node = parentList[nodeIdx];
        const slots = getNodeSlotNames(node);
        const slotIdx = slots.indexOf(seg.slot);
        if (slotIdx > 0) {
          const prevSlot = slots[slotIdx - 1];
          const slotList = getNodeSlot(node, prevSlot) || [];
          return {
            path: [...parentPath, { nodeId: node.id, slot: prevSlot }],
            index: slotList.length,
          };
        }
        return { path: parentPath, index: nodeIdx };
      }
    }
    return cursor;
  }
}

/**
 * Parser ligero de LaTeX a AST visual para poder editar fórmulas ya creadas haciendo clic en sus espacios.
 */
const LATEX_SYMBOL_MAP: Record<string, string> = {
  "\\pi": "π",
  "\\theta": "θ",
  "\\alpha": "α",
  "\\beta": "β",
  "\\gamma": "γ",
  "\\mu": "μ",
  "\\Delta": "Δ",
  "\\Omega": "Ω",
  "\\infty": "∞",
  "\\le": "≤",
  "\\ge": "≥",
  "\\neq": "≠",
  "\\approx": "≈",
  "\\pm": "±",
  "\\cdot": "·",
  "\\times": "×",
  "\\div": "÷",
  "\\implies": "⇒",
  "\\to": "→",
  "\\circ": "∘",
  "\\partial": "∂",
};

export function latexToMathList(input: string): MathList {
  let i = 0;
  const s = (input || "").trim();

  function readBraced(): string {
    while (i < s.length && s[i] === " ") i++;
    if (s[i] !== "{") {
      const ch = s[i] || "";
      i++;
      return ch;
    }
    i++; // skip {
    let depth = 1;
    let out = "";
    while (i < s.length && depth > 0) {
      if (s[i] === "{") depth++;
      else if (s[i] === "}") {
        depth--;
        if (depth === 0) {
          i++;
          break;
        }
      }
      out += s[i];
      i++;
    }
    return out;
  }

  function readBracketed(): string | undefined {
    while (i < s.length && s[i] === " ") i++;
    if (s[i] !== "[") return undefined;
    i++;
    let out = "";
    while (i < s.length && s[i] !== "]") {
      out += s[i];
      i++;
    }
    if (s[i] === "]") i++;
    return out;
  }

  const list: MathList = [];

  while (i < s.length) {
    if (s[i] === " ") {
      i++;
      continue;
    }

    if (s.startsWith("\\square", i)) {
      i += 7;
      continue;
    }

    if (s.startsWith("\\frac{", i) || s.startsWith("\\frac ", i)) {
      i += 5;
      const numStr = readBraced();
      const denStr = readBraced();
      list.push({
        id: nextMathId(),
        type: "frac",
        num: latexToMathList(numStr),
        den: latexToMathList(denStr),
      });
      continue;
    }

    if (s.startsWith("\\sqrt", i)) {
      i += 5;
      const idxStr = readBracketed();
      const bodyStr = readBraced();
      list.push({
        id: nextMathId(),
        type: "sqrt",
        index: idxStr !== undefined ? latexToMathList(idxStr) : undefined,
        body: latexToMathList(bodyStr),
      });
      continue;
    }

    if (s.startsWith("\\vec", i)) {
      i += 4;
      const bodyStr = readBraced();
      list.push({
        id: nextMathId(),
        type: "vec",
        body: latexToMathList(bodyStr),
      });
      continue;
    }

    if (s.startsWith("\\int_{", i)) {
      i += 5; // at _
      i++; // skip _
      const lowerStr = readBraced();
      let upperStr = "";
      if (s[i] === "^") {
        i++;
        upperStr = readBraced();
      }
      list.push({
        id: nextMathId(),
        type: "int",
        definite: true,
        lower: latexToMathList(lowerStr),
        upper: latexToMathList(upperStr),
      });
      continue;
    }

    if (s.startsWith("\\int", i)) {
      i += 4;
      list.push({
        id: nextMathId(),
        type: "int",
        definite: false,
        lower: [],
        upper: [],
      });
      continue;
    }

    if (s.startsWith("\\sum_{", i)) {
      i += 5;
      i++; // skip _
      const lowerStr = readBraced();
      let upperStr = "";
      if (s[i] === "^") {
        i++;
        upperStr = readBraced();
      }
      list.push({
        id: nextMathId(),
        type: "sum",
        lower: latexToMathList(lowerStr),
        upper: latexToMathList(upperStr),
      });
      continue;
    }

    if (s.startsWith("\\lim_{", i)) {
      i += 5;
      i++; // skip _
      const varStr = readBraced();
      list.push({
        id: nextMathId(),
        type: "lim",
        varTo: latexToMathList(varStr),
      });
      continue;
    }

    if (s.startsWith("\\begin{pmatrix}", i)) {
      const endIdx = s.indexOf("\\end{pmatrix}", i);
      if (endIdx !== -1) {
        const inner = s.slice(i + 15, endIdx);
        i = endIdx + 13;
        const rows = inner.split("\\\\");
        const r0 = (rows[0] || "").split("&");
        const r1 = (rows[1] || "").split("&");
        list.push({
          id: nextMathId(),
          type: "matrix2",
          cells: [
            latexToMathList(r0[0] || ""),
            latexToMathList(r0[1] || ""),
            latexToMathList(r1[0] || ""),
            latexToMathList(r1[1] || ""),
          ],
        });
        continue;
      }
    }

    if (s[i] === "^") {
      i++;
      const expStr = readBraced();
      list.push({
        id: nextMathId(),
        type: "sup",
        exp: latexToMathList(expStr),
      });
      continue;
    }

    if (s[i] === "_") {
      i++;
      const subStr = readBraced();
      list.push({
        id: nextMathId(),
        type: "sub",
        sub: latexToMathList(subStr),
      });
      continue;
    }

    if (s.startsWith("\\,", i)) {
      i += 2;
      continue;
    }

    if (s.startsWith("\\text{", i)) {
      i += 5;
      const txt = readBraced();
      for (const ch of txt) {
        list.push(charNode(ch, ch));
      }
      continue;
    }

    if (s[i] === "\\") {
      let cmd = "\\";
      i++;
      while (i < s.length && /[a-zA-Z]/.test(s[i])) {
        cmd += s[i];
        i++;
      }
      const display = LATEX_SYMBOL_MAP[cmd] || cmd.replace("\\", "");
      list.push(charNode(display, `${cmd} `));
      continue;
    }

    if (s[i] === "{" || s[i] === "}") {
      i++;
      continue;
    }

    list.push(charNode(s[i]));
    i++;
  }

  return list;
}
