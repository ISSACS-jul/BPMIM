import React from "react";
import { MathList, MathNode, MathCursor, CursorPathSegment } from "../services/mathAst";

interface VisualMathFieldProps {
  root: MathList;
  cursor: MathCursor;
  onSetCursor: (next: MathCursor) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => void;
  containerRef: React.RefObject<HTMLDivElement>;
}

function pathsEqual(a: CursorPathSegment[], b: CursorPathSegment[]): boolean {
  if (a.length !== b.length) return false;
  return a.every((seg, i) => seg.nodeId === b[i].nodeId && seg.slot === b[i].slot);
}

const Caret: React.FC = () => (
  <span className="inline-block w-[2px] h-[1.25em] bg-sky-400 align-middle animate-pulse mx-[1px] rounded-full shadow-[0_0_6px_rgba(56,189,248,0.8)]" />
);

export const VisualMathField: React.FC<VisualMathFieldProps> = ({
  root,
  cursor,
  onSetCursor,
  onKeyDown,
  containerRef,
}) => {
  const renderList = (
    list: MathList,
    path: CursorPathSegment[],
    small = false
  ): React.ReactNode => {
    const isHere = pathsEqual(cursor.path, path);
    const isEmpty = list.length === 0;

    return (
      <span
        onClick={(e) => {
          e.stopPropagation();
          onSetCursor({ path, index: list.length });
          containerRef.current?.focus();
        }}
        className={`inline-flex items-center flex-wrap align-middle cursor-text transition-all ${
          isEmpty
            ? `min-w-[1.35em] min-h-[1.35em] px-1 justify-center rounded border ${
                isHere
                  ? "border-sky-400 bg-sky-500/20"
                  : "border-dashed border-slate-500/70 bg-slate-800/40 hover:border-sky-400/60"
              }`
            : ""
        }`}
      >
        {isEmpty && isHere && <Caret />}
        {isEmpty && !isHere && (
          <span className="text-[0.75em] text-slate-500 select-none">□</span>
        )}

        {list.map((node, idx) => (
          <React.Fragment key={node.id}>
            {isHere && cursor.index === idx && <Caret />}
            {renderNode(node, idx, path, small)}
          </React.Fragment>
        ))}

        {!isEmpty && isHere && cursor.index === list.length && <Caret />}
      </span>
    );
  };

  const renderNode = (
    node: MathNode,
    idx: number,
    parentPath: CursorPathSegment[],
    small: boolean
  ): React.ReactNode => {
    const clickNode = (e: React.MouseEvent) => {
      e.stopPropagation();
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const after = e.clientX > rect.left + rect.width / 2;
      onSetCursor({ path: parentPath, index: after ? idx + 1 : idx });
      containerRef.current?.focus();
    };

    switch (node.type) {
      case "char": {
        const isOp = ["+", "-", "=", "≤", "≥", "≠", "≈", "±", "·", "×", "÷", "⇒", "→"].includes(
          node.value
        );
        return (
          <span
            onClick={clickNode}
            className={`inline-block select-none leading-tight ${
              isOp ? "mx-1 text-sky-300" : "mx-[0.5px] text-slate-100"
            } ${/[a-zA-Z]/.test(node.value) ? "italic font-serif" : "font-sans"}`}
          >
            {node.value}
          </span>
        );
      }

      case "frac":
        return (
          <span
            onClick={clickNode}
            className="inline-flex flex-col items-center justify-center align-middle mx-1 px-0.5"
          >
            <span className="pb-0.5 border-b-[1.5px] border-slate-200 min-w-[1.6em] flex justify-center text-[0.85em]">
              {renderList(node.num, [...parentPath, { nodeId: node.id, slot: "num" }], true)}
            </span>
            <span className="pt-0.5 min-w-[1.6em] flex justify-center text-[0.85em]">
              {renderList(node.den, [...parentPath, { nodeId: node.id, slot: "den" }], true)}
            </span>
          </span>
        );

      case "sup":
        return (
          <span
            onClick={clickNode}
            className={`inline-block align-super ${small ? "text-[0.72em]" : "text-[0.75em]"} -mt-2 ml-[1px]`}
          >
            {renderList(node.exp, [...parentPath, { nodeId: node.id, slot: "exp" }], true)}
          </span>
        );

      case "sub":
        return (
          <span
            onClick={clickNode}
            className={`inline-block align-sub ${small ? "text-[0.72em]" : "text-[0.75em]"} mt-2 ml-[1px]`}
          >
            {renderList(node.sub, [...parentPath, { nodeId: node.id, slot: "sub" }], true)}
          </span>
        );

      case "sqrt":
        return (
          <span onClick={clickNode} className="inline-flex items-stretch align-middle mx-1">
            {node.index !== undefined && (
              <span className="text-[0.65em] -mr-1 self-start mt-0.5">
                {renderList(node.index, [...parentPath, { nodeId: node.id, slot: "index" }], true)}
              </span>
            )}
            <span className="text-[1.35em] leading-none text-slate-200 font-light select-none pr-0.5">
              √
            </span>
            <span className="border-t-[1.5px] border-slate-200 pt-0.5 px-1 inline-flex items-center">
              {renderList(node.body, [...parentPath, { nodeId: node.id, slot: "body" }], small)}
            </span>
          </span>
        );

      case "int":
        return (
          <span onClick={clickNode} className="inline-flex items-center align-middle mx-1 gap-0.5">
            <span className="text-[1.55em] leading-none font-serif text-slate-100 select-none">
              ∫
            </span>
            {node.definite && (
              <span className="inline-flex flex-col justify-between text-[0.68em] gap-1 -ml-0.5">
                <span>
                  {renderList(node.upper, [...parentPath, { nodeId: node.id, slot: "upper" }], true)}
                </span>
                <span>
                  {renderList(node.lower, [...parentPath, { nodeId: node.id, slot: "lower" }], true)}
                </span>
              </span>
            )}
          </span>
        );

      case "sum":
        return (
          <span onClick={clickNode} className="inline-flex flex-col items-center align-middle mx-1">
            <span className="text-[0.68em]">
              {renderList(node.upper, [...parentPath, { nodeId: node.id, slot: "upper" }], true)}
            </span>
            <span className="text-[1.35em] leading-none text-slate-100 select-none">∑</span>
            <span className="text-[0.68em]">
              {renderList(node.lower, [...parentPath, { nodeId: node.id, slot: "lower" }], true)}
            </span>
          </span>
        );

      case "lim":
        return (
          <span onClick={clickNode} className="inline-flex flex-col items-center align-middle mx-1">
            <span className="font-serif text-slate-100 leading-none select-none">lim</span>
            <span className="text-[0.68em] mt-0.5">
              {renderList(node.varTo, [...parentPath, { nodeId: node.id, slot: "varTo" }], true)}
            </span>
          </span>
        );

      case "group":
        return (
          <span onClick={clickNode} className="inline-flex items-center align-middle mx-0.5">
            {node.prefix && <span className="font-serif mr-0.5">{node.prefix}</span>}
            <span className="text-slate-300 select-none">(</span>
            {renderList(node.body, [...parentPath, { nodeId: node.id, slot: "body" }], small)}
            <span className="text-slate-300 select-none">)</span>
            {node.suffix && <span className="ml-0.5">{node.suffix}</span>}
          </span>
        );

      case "vec":
        return (
          <span onClick={clickNode} className="inline-flex flex-col items-center align-middle mx-0.5">
            <span className="text-[0.65em] leading-none text-sky-300 select-none">→</span>
            <span>
              {renderList(node.body, [...parentPath, { nodeId: node.id, slot: "body" }], small)}
            </span>
          </span>
        );

      case "abs":
        return (
          <span onClick={clickNode} className="inline-flex items-center align-middle mx-0.5">
            <span className="text-slate-300 px-0.5 select-none">|</span>
            {renderList(node.body, [...parentPath, { nodeId: node.id, slot: "body" }], small)}
            <span className="text-slate-300 px-0.5 select-none">|</span>
          </span>
        );

      case "matrix2":
        return (
          <span
            onClick={clickNode}
            className="inline-flex items-center align-middle mx-1 px-2 py-1 border-x-2 border-slate-200 rounded-lg"
          >
            <span className="grid grid-cols-2 gap-1.5 text-[0.85em]">
              <span>{renderList(node.cells[0], [...parentPath, { nodeId: node.id, slot: "c0" }], true)}</span>
              <span>{renderList(node.cells[1], [...parentPath, { nodeId: node.id, slot: "c1" }], true)}</span>
              <span>{renderList(node.cells[2], [...parentPath, { nodeId: node.id, slot: "c2" }], true)}</span>
              <span>{renderList(node.cells[3], [...parentPath, { nodeId: node.id, slot: "c3" }], true)}</span>
            </span>
          </span>
        );

      case "cases":
        return (
          <span
            onClick={clickNode}
            className="inline-flex items-center align-middle mx-1 pl-2 border-l-2 border-slate-200 rounded-l-lg"
          >
            <span className="flex flex-col gap-1 text-[0.85em]">
              <span>{renderList(node.rows[0], [...parentPath, { nodeId: node.id, slot: "r0" }], true)}</span>
              <span>{renderList(node.rows[1], [...parentPath, { nodeId: node.id, slot: "r1" }], true)}</span>
            </span>
          </span>
        );
    }
  };

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onClick={() => {
        onSetCursor({ path: [], index: root.length });
        containerRef.current?.focus();
      }}
      className="min-h-[110px] w-full rounded-xl p-5 bg-slate-900 border-2 border-slate-700 focus:border-sky-500 outline-none flex items-center justify-center flex-wrap text-xl cursor-text transition-colors overflow-x-auto"
    >
      {root.length === 0 && cursor.path.length === 0 ? (
        <div className="flex items-center gap-1">
          <Caret />
          <span className="text-sm text-slate-400 italic select-none">
            Haz clic aquí y escribe con tu teclado o pulsa una estructura arriba...
          </span>
        </div>
      ) : (
        renderList(root, [])
      )}
    </div>
  );
};
