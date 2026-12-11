import React, { useState } from "react";
import katex from "katex";
import { SymbolabTile } from "./symbolabTiles";
import { ChevronDown, ChevronUp } from "lucide-react";

interface PaletaSimbolosMathProps {
  row1: SymbolabTile[];
  row2: SymbolabTile[];
  extraTiles: SymbolabTile[];
}

export const PaletaSimbolosMath: React.FC<PaletaSimbolosMathProps> = ({
  row1,
  row2,
  extraTiles,
}) => {
  const [showMoreTiles, setShowMoreTiles] = useState(false);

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
  );
};
