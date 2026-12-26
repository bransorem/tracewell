import { useMemo } from "react";
import type { SheetSettings } from "@tracewell/core";
import { createSheetLayout, type SheetLayout } from "./sheet-layout";

export function useSheetLayout(settings: SheetSettings, fontVersion: number): SheetLayout {
  const { size, font, text, fontSize, alternateLines } = settings;
  return useMemo(() => {
    const context = document.createElement("canvas").getContext("2d");
    const family = JSON.stringify(font.family);
    if (context) context.font = `${fontSize}px ${family}, cursive`;
    const measure = (value: string) => context?.measureText(value).width ?? value.length * fontSize * 0.55;
    return createSheetLayout(settings, measure);
    // Font loading changes the canvas metrics even when settings are unchanged.
  }, [size, font.family, text, fontSize, alternateLines, fontVersion]);
}

export function PracticeSheet({
  settings, layout, page,
}: {
  settings: SheetSettings;
  layout: SheetLayout;
  page: number;
}) {
  const { width, height, margin, firstBaseline, rowHeight } = layout;
  const lines = layout.pages[page] ?? [];
  const right = width - margin;
  return (
    <svg
      className="practice-sheet"
      viewBox={`0 0 ${width} ${height}`}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`Handwriting practice sheet, ${settings.size}, page ${page + 1}`}
    >
      <rect width={width} height={height} fill="#ffffff" />
      <text x={margin} y={16} fontFamily="Georgia, serif" fontSize={sizeTitle(settings.size)} fill="#222222">
        Handwriting practice
      </text>
      <text x={margin} y={23} fontFamily="Arial, sans-serif" fontSize="2.8" fill="#666666">
        {settings.font.family.length > 24 ? settings.font.family.slice(0, 23) + "…" : settings.font.family} · {settings.size} practice sheet
      </text>
      <g fontFamily="Arial, sans-serif" fontSize="2.8" fill="#666666" stroke="none">
        <text x={margin} y={34}>Name</text>
        <text x={width * 0.59} y={34}>Date</text>
      </g>
      <g stroke="#999999" strokeWidth="0.3">
        <line x1={margin + 10} x2={width * 0.53} y1={35} y2={35} />
        <line x1={width * 0.59 + 8} x2={right} y1={35} y2={35} />
      </g>
      {lines.map((line, i) => {
        const baseline = firstBaseline + i * rowHeight;
        return (
          <g key={i}>
            {settings.guideLines && (
              <g fill="none" stroke="#b5b5b5" strokeWidth="0.28">
                <line x1={margin} x2={right} y1={baseline - settings.fontSize * 0.9} y2={baseline - settings.fontSize * 0.9} />
                <line x1={margin} x2={right} y1={baseline - settings.fontSize * 0.43} y2={baseline - settings.fontSize * 0.43} strokeDasharray="1.2 1.1" />
                <line x1={margin} x2={right} y1={baseline + settings.fontSize * 0.275} y2={baseline + settings.fontSize * 0.275} />
              </g>
            )}
            {line && <text
              x={margin}
              y={baseline}
              fontFamily={`${JSON.stringify(settings.font.family)}, cursive`}
              fontSize={settings.fontSize}
              fill="#000000"
              opacity={settings.traceOpacity / 100}
            >{line}</text>}
          </g>
        );
      })}
      <text x={right} y={height - 5} textAnchor="end" fontFamily="Arial, sans-serif" fontSize="2.4" fill="#666666">
        {page + 1}
      </text>
    </svg>
  );
}

function sizeTitle(size: SheetSettings["size"]) {
  return size === "A6" ? 6 : 8;
}
