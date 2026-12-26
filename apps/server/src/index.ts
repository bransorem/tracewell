import { Hono } from "hono";
import { parseGoogleFontUrl } from "./fonts";
import { getPracticeText } from "./practice";

const app = new Hono().basePath("/journal/practice");

app.get("/api/health", (c) => c.json({ status: "ok" }));

app.get("/api/font", (c) => {
  const input = c.req.query("url");
  if (!input || input.length > 2048) {
    return c.json({ error: "Enter a Google Fonts link." }, 400);
  }
  try {
    return c.json(parseGoogleFontUrl(input));
  } catch (error) {
    return c.json({ error: error instanceof Error ? error.message : "Invalid font link." }, 400);
  }
});

app.get("/api/practice-text", (c) => {
  const raw = c.req.query("variant") ?? "0";
  if (!/^\d{1,8}$/.test(raw)) {
    return c.json({ error: "Invalid passage number." }, 400);
  }
  return c.json(getPracticeText(Number(raw)));
});

app.notFound((c) => c.json({ error: "Not found." }, 404));

export default app;
