import { MathList, charNode, nextMathId } from "./typesAndSlots";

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
    i++;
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
      i += 5;
      i++;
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
      i++;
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
      i++;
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
