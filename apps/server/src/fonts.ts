import type { FontDefinition } from "@tracewell/core";

/** Accept Google Fonts specimen and CSS URLs. Never fetch a user-supplied URL. */
export function parseGoogleFontUrl(input: string): FontDefinition {
  let url: URL;
  try {
    url = new URL(input.trim());
  } catch {
    throw new Error("Enter a valid Google Fonts link.");
  }
  if (url.protocol !== "https:" || url.username || url.password || url.port) {
    throw new Error("Use a secure Google Fonts link.");
  }

  let family: string | null = null;
  if (url.hostname === "fonts.google.com") {
    const match = /^\/specimen\/([^/]+)\/?$/.exec(url.pathname);
    if (match?.[1]) {
      try {
        family = decodeURIComponent(match[1].replace(/\+/g, " "));
      } catch {
        throw new Error("The font name could not be read.");
      }
    }
  } else if (
    url.hostname === "fonts.googleapis.com" &&
    ["/css", "/css2"].includes(url.pathname)
  ) {
    const families = url.searchParams.getAll("family");
    if (families.length === 1) family = families[0]?.split(":")[0] ?? null;
  }
  family = family?.trim().replace(/\s+/g, " ") ?? null;
  if (!family || family.length > 100 || !/^[\p{L}\p{N}][\p{L}\p{N} -]*$/u.test(family)) {
    throw new Error("Use a Google Fonts specimen or single-family CSS link.");
  }

  const css = new URL("https://fonts.googleapis.com/css2");
  css.searchParams.set("family", family);
  css.searchParams.set("display", "swap");
  return {
    family,
    cssUrl: css.toString(),
    sourceUrl: `https://fonts.google.com/specimen/${encodeURIComponent(family).replace(/%20/g, "+")}`,
  };
}
