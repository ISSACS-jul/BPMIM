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
  slot: string;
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

export function getNodeSlot(node: MathNode, slot: string): MathList | null {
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

export function setNodeSlot(node: MathNode, slot: string, nextList: MathList): MathNode {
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
      const nextCells: [MathList, MathList, MathList, MathList] = [...node.cells] as [
        MathList,
        MathList,
        MathList,
        MathList,
      ];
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
