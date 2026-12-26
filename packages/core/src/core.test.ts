import { describe, expect, test } from "bun:test";
import { containsAlphabet, DEFAULT_PRACTICE_TEXT, PAPER_SIZES, wrapText } from "./index";

describe("sheet helpers", () => {
  test("uses ISO paper dimensions", () => {
    expect(PAPER_SIZES).toEqual({
      A4: { width: 210, height: 297 },
      A5: { width: 148, height: 210 },
      A6: { width: 105, height: 148 },
    });
  });
  test("default passage covers the alphabet", () => {
    expect(containsAlphabet(DEFAULT_PRACTICE_TEXT)).toBe(true);
  });
  test("wraps empty text and oversized words", () => {
    expect(wrapText("  ", 5, (s) => s.length)).toEqual([]);
    expect(wrapText("hello world", 3, (s) => s.length)).toEqual(["hel", "lo", "wor", "ld"]);
  });
});
