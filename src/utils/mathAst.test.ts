import { describe, it, expect } from 'vitest';
import {
  latexToMathList,
  mathListToLatex,
  insertNodesAtCursor,
  deleteBeforeCursor,
  charNode,
} from './mathAst';

describe('mathAst', () => {
  it('convierte expresiones LaTeX básicas y fracciones ida y vuelta', () => {
    const ast = latexToMathList('\\frac{x+1}{2}=5');
    const latex = mathListToLatex(ast);
    expect(latex).toContain('\\frac');
    expect(latex).toContain('x+1');
    expect(latex).toContain('=5');
  });

  it('inserta y borra nodos respetando la posición del cursor', () => {
    const inicial = latexToMathList('ab');
    const trasInsertar = insertNodesAtCursor(inicial, { path: [], index: 1 }, [charNode('X')]);
    expect(mathListToLatex(trasInsertar.root)).toBe('aXb');
    expect(trasInsertar.cursor.index).toBe(2);

    const trasBorrar = deleteBeforeCursor(trasInsertar.root, trasInsertar.cursor);
    expect(mathListToLatex(trasBorrar.root)).toBe('ab');
    expect(trasBorrar.cursor.index).toBe(1);
  });
});
