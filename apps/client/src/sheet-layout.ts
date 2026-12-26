import { PAPER_SIZES, wrapText, type SheetSettings } from "@tracewell/core";

export interface SheetLayout {
  width: number;
  height: number;
  margin: number;
  firstBaseline: number;
  rowHeight: number;
  rows: number;
  pages: string[][];
}

export function createSheetLayout(
  settings: SheetSettings,
  measure: (value: string) => number,
): SheetLayout {
  const { width, height } = PAPER_SIZES[settings.size];
  const margin = settings.size === "A6" ? 9 : 14;
  // Keep the first writing line below the name field and scale the spacing
  // with the letters so smaller sizes can use more of the page.
  const firstBaseline = 39 + settings.fontSize * 0.9;
  const rowHeight = settings.fontSize * 1.85;
  const rows = Math.max(1, Math.floor((height - firstBaseline - 10) / rowHeight) + 1);
  const textRows = settings.alternateLines ? Math.ceil(rows / 2) : rows;
  const availableWidth = width - margin * 2;
  let lines = wrapText(settings.text, availableWidth, measure);
  // Repeat the passage across rows. Bound repetition for zero-width characters.
  if (settings.text.trim() && lines.length < textRows) {
    let repeated = settings.text.trim();
    for (let i = 1; i < textRows && lines.length < textRows; i++) {
      repeated += " " + settings.text.trim();
      lines = wrapText(repeated, availableWidth, measure);
    }
    lines = lines.slice(0, textRows);
  }
  const pages: string[][] = [];
  for (let i = 0; i < Math.max(1, lines.length); i += textRows) {
    const page = lines.slice(i, i + textRows);
    if (page.length) {
      for (let j = page.length; j < textRows; j++) page.push(lines[j % lines.length]!);
    }
    pages.push(settings.alternateLines && page.length
      ? Array.from({ length: rows }, (_, row) => row % 2 === 0 ? page[row / 2]! : "")
      : page);
  }
  return { width, height, margin, firstBaseline, rowHeight, rows, pages };
}
