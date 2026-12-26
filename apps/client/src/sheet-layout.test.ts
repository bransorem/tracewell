import { expect, test } from "bun:test";
import { DEFAULT_FONT, DEFAULT_PRACTICE_TEXT, type SheetSettings } from "@tracewell/core";
import { createSheetLayout } from "./sheet-layout";

const settings: SheetSettings = {
  size: "A4", font: DEFAULT_FONT, text: DEFAULT_PRACTICE_TEXT,
  fontSize: 8, traceOpacity: 42, guideLines: true, alternateLines: false,
};

test("fills a page with repeated text for each paper size", () => {
  for (const size of ["A4", "A5", "A6"] as const) {
    const layout = createSheetLayout({ ...settings, size }, (text) => text.length * 3);
    expect(layout.pages).toHaveLength(1);
    expect(layout.pages[0]).toHaveLength(layout.rows);
    expect(layout.firstBaseline + (layout.rows - 1) * layout.rowHeight).toBeLessThan(layout.height);
  }
});

test("paginates long passages and handles empty or zero-width text", () => {
  const layout = createSheetLayout({ ...settings, size: "A6", text: "word ".repeat(120) }, (text) => text.length * 4);
  expect(layout.pages.length).toBeGreaterThan(1);
  expect(createSheetLayout({ ...settings, text: "" }, () => 0).pages).toEqual([[]]);
  expect(createSheetLayout({ ...settings, text: "\u200b" }, () => 0).pages).toHaveLength(1);
});

test("scales writing rows with letter size and fills the usable page height", () => {
  for (const size of ["A4", "A5", "A6"] as const) {
    const layouts = [2.5, 5, 8, 14].map((fontSize) =>
      createSheetLayout({ ...settings, size, fontSize }, (text) => text.length * fontSize / 2),
    );
    expect(layouts[0]!.rows).toBeGreaterThan(layouts[1]!.rows);
    expect(layouts[1]!.rows).toBeGreaterThan(layouts[2]!.rows);
    expect(layouts[2]!.rows).toBeGreaterThan(layouts[3]!.rows);
    for (const layout of layouts) {
      const lastBaseline = layout.firstBaseline + (layout.rows - 1) * layout.rowHeight;
      expect(lastBaseline).toBeLessThanOrEqual(layout.height - 10);
      expect(lastBaseline + layout.rowHeight).toBeGreaterThan(layout.height - 10);
      expect(layout.pages[0]).toHaveLength(layout.rows);
    }
  }
});

test("leaves alternating rows blank while preserving text across pages", () => {
  const measure = (text: string) => text.length * 4;
  const options = { ...settings, size: "A6" as const, text: "word ".repeat(120), alternateLines: true };
  const layout = createSheetLayout(options, measure);
  const fullLayout = createSheetLayout({ ...options, alternateLines: false }, measure);
  expect(layout.pages.length).toBeGreaterThan(1);
  for (const page of layout.pages) {
    expect(page).toHaveLength(layout.rows);
    page.forEach((line, index) => {
      if (index % 2 === 1) expect(line).toBe("");
      else expect(line.length).toBeGreaterThan(0);
    });
  }
  const tracedLines = layout.pages.flatMap((page) => page.filter(Boolean));
  const fullLines = fullLayout.pages.flat();
  expect(tracedLines.slice(0, fullLines.length - fullLayout.rows)).toEqual(
    fullLines.slice(0, fullLines.length - fullLayout.rows),
  );
});
