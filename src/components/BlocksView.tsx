import React from "react";
import katex from "katex";
import { ContentBlock } from "../types/quiz";
import { renderInlineRichText, resolveBlockImageSrc } from "../services/blockRenderer";
import { VideoEmbedList } from "./VideoEmbedList";

interface BlocksViewProps {
  blocks: ContentBlock[];
  showBlankAnswers?: boolean;
  compact?: boolean;
}

export const BlocksView: React.FC<BlocksViewProps> = ({
  blocks,
  showBlankAnswers = false,
  compact = false,
}) => {
  if (!blocks || blocks.length === 0) return null;

  return (
    <div className={compact ? "space-y-2" : "space-y-3"}>
      {blocks.map((block) => {
        if (block.type === "text") {
          return (
            <div
              key={block.id}
              className="text-xs leading-relaxed text-slate-200 break-words"
              dangerouslySetInnerHTML={{
                __html: renderInlineRichText(block.text, { showBlankAnswers }),
              }}
            />
          );
        }

        if (block.type === "math") {
          let html = block.latex;
          try {
            html = katex.renderToString(block.latex || "\\square", {
              displayMode: true,
              throwOnError: false,
            });
          } catch {}
          return (
            <div
              key={block.id}
              className="katex-display-wrapper my-1.5 overflow-x-auto text-center"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        }

        if (block.type === "image") {
          const resolved = resolveBlockImageSrc(block.src);
          return (
            <div key={block.id} className="my-2 flex flex-col items-center">
              <img
                src={resolved}
                alt={block.caption || "Imagen de pregunta"}
                style={{ maxWidth: `${block.widthPercent || 50}%` }}
                className={`rounded-lg border border-slate-700 object-contain ${
                  compact ? "max-h-48" : "max-h-80"
                }`}
              />
              {block.caption && (
                <span className="text-[10px] text-slate-400 italic mt-1">
                  {block.caption}
                </span>
              )}
            </div>
          );
        }

        if (block.type === "table") {
          const hasHeader = block.hasHeader !== false;
          return (
            <div key={block.id} className="overflow-x-auto my-2">
              <table className="w-full border-collapse text-xs rounded-lg overflow-hidden border border-slate-700">
                <tbody>
                  {block.rows.map((row, rIdx) => {
                    const isHeaderRow = hasHeader && rIdx === 0;
                    return (
                      <tr key={rIdx}>
                        {row.map((cell, cIdx) => {
                          const Tag = isHeaderRow ? "th" : "td";
                          return (
                            <Tag
                              key={cIdx}
                              className={`px-2.5 py-1.5 border border-slate-700 text-left ${
                                isHeaderRow
                                  ? "bg-slate-800/90 text-sky-400 font-semibold"
                                  : "bg-slate-900/50 text-slate-200"
                              }`}
                            >
                              {cell.isBlank ? (
                                showBlankAnswers ? (
                                  <span className="inline-block px-2 py-0.5 rounded bg-emerald-600/20 border border-emerald-500/50 text-emerald-400 font-semibold">
                                    {cell.text || "—"}
                                  </span>
                                ) : (
                                  <span className="inline-block min-w-[6ch] border-b-2 border-sky-400/70 bg-sky-500/10 rounded-t px-1 text-transparent select-none">
                                    {cell.text || "____"}
                                  </span>
                                )
                              ) : (
                                <span
                                  dangerouslySetInnerHTML={{
                                    __html: renderInlineRichText(cell.text, { showBlankAnswers }),
                                  }}
                                />
                              )}
                            </Tag>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          );
        }

        if (block.type === "video") {
          return <VideoEmbedList key={block.id} videos={[block.video]} compact={compact} />;
        }

        return null;
      })}
    </div>
  );
};
