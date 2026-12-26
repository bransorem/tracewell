import { DEFAULT_PRACTICE_TEXT, type PracticeText } from "@tracewell/core";

export const PRACTICE_PASSAGES = [
  DEFAULT_PRACTICE_TEXT,
  "Pack my box with five dozen liquor jugs. A gentle breeze moves through the garden.",
  "Sphinx of black quartz, judge my vow. The bright morning sun warms the quiet valley.",
  "Jaded zombies acted quaintly but kept driving their oxen forward.",
  "The five boxing wizards jump quickly. Soft clouds drift over the green meadow.",
] as const;

export function getPracticeText(variant: number): PracticeText {
  const index = ((variant % PRACTICE_PASSAGES.length) + PRACTICE_PASSAGES.length) % PRACTICE_PASSAGES.length;
  return { variant: index, text: PRACTICE_PASSAGES[index]! };
}
