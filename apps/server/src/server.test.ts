import { describe, expect, test } from "bun:test";
import { containsAlphabet, wrapText } from "@tracewell/core";
import app from "./index";
import { parseGoogleFontUrl } from "./fonts";
import { PRACTICE_PASSAGES } from "./practice";

describe("Google Fonts links", () => {
  test("normalizes specimen and CSS links", () => {
    expect(parseGoogleFontUrl("https://fonts.google.com/specimen/Roboto+Mono").family).toBe("Roboto Mono");
    expect(parseGoogleFontUrl("https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&display=swap").family).toBe("Playfair Display");
  });
  test("rejects other hosts and multiple families", () => {
    for (const url of ["https://example.com/specimen/Caveat", "http://fonts.google.com/specimen/Caveat", "https://fonts.googleapis.com/css2?family=A&family=B", "not a url"]) {
      expect(() => parseGoogleFontUrl(url)).toThrow();
    }
  });
});

test("all practice passages cover the alphabet", () => {
  for (const passage of PRACTICE_PASSAGES) expect(containsAlphabet(passage)).toBe(true);
});

test("wraps text and long words", () => {
  expect(wrapText("one two abcdef", 4, (s) => s.length)).toEqual(["one", "two", "abcd", "ef"]);
});

test("API responds with validation and passage data", async () => {
  expect((await app.request("/journal/practice/api/health")).status).toBe(200);
  expect((await app.request("/journal/practice/api/font?url=invalid")).status).toBe(400);
  expect((await app.request("/journal/practice/api/practice-text?variant=no")).status).toBe(400);
  const response = await app.request("/journal/practice/api/practice-text?variant=2");
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ variant: 2, text: PRACTICE_PASSAGES[2] });
});
