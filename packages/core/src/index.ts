export const PAPER_SIZES = {
  A4: { width: 210, height: 297 },
  A5: { width: 148, height: 210 },
  A6: { width: 105, height: 148 },
} as const;

export type PaperSize = keyof typeof PAPER_SIZES;

export interface FontDefinition {
  family: string;
  cssUrl: string;
  sourceUrl: string;
}

export interface SheetSettings {
  size: PaperSize;
  font: FontDefinition;
  text: string;
  fontSize: number;
  traceOpacity: number;
  guideLines: boolean;
  alternateLines: boolean;
}

export interface PracticeText {
  variant: number;
  text: string;
}

export const DEFAULT_FONT: FontDefinition = {
  family: "Caveat",
  cssUrl: "https://fonts.googleapis.com/css2?family=Caveat&display=swap",
  sourceUrl: "https://fonts.google.com/specimen/Caveat",
};

export const DEFAULT_PRACTICE_TEXT =
  "The quick brown fox jumps over the lazy dog. Bright stars glow in the quiet night sky.";

export function containsAlphabet(text: string): boolean {
  return [..."abcdefghijklmnopqrstuvwxyz"].every((letter) =>
    text.toLowerCase().includes(letter),
  );
}

/** Wrap using the same font metrics that the sheet renderer uses. */
export function wrapText(
  text: string,
  maxWidth: number,
  measure: (value: string) => number,
): string[] {
  if (maxWidth <= 0) return [];
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (measure(candidate) <= maxWidth) {
      line = candidate;
      continue;
    }
    if (line) lines.push(line);
    line = "";
    for (const char of word) {
      if (line && measure(line + char) > maxWidth) {
        lines.push(line);
        line = "";
      }
      line += char;
    }
  }
  if (line) lines.push(line);
  return lines;
}
