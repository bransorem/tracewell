# Tracewell

A handwriting tracing studio built with Bun 1.5, TypeScript 7, Turborepo, React, TanStack Router and Query, and Cloudflare Workers.

## Getting started

Install Bun 1.5.0 and Node.js 22.12 or newer for Vite and Wrangler, then run

```sh
bun install
bun run dev
```

Open `/journal/practice/` on the local origin printed by Vite. The client and Worker API run together on the same origin.

## Using the studio

1. Paste a Google Fonts specimen URL, such as `https://fonts.google.com/specimen/Caveat`, or a single-family Google Fonts CSS URL. Select **Apply**.
2. Choose A4, A5, or A6 and adjust letter size, trace darkness, and guide lines.
3. Select **Generate** to cycle through natural-language passages containing all 26 letters. You can also edit the text directly.
4. Select **Print sheet**. In the browser print dialog, choose the matching paper size, 100% scale, and disable headers and footers. You can also save the result as a PDF.

The preview uses the selected font's browser metrics to wrap text. Long passages span multiple pages, and short passages repeat to fill the sheet. Google Fonts is loaded directly by the browser and requires an internet connection. If the font fails to load, the studio shows a warning and uses a cursive fallback.

## Workspace

- `apps/client` contains the React SPA, live SVG sheet renderer, print styles, and TanStack routes and queries.
- `apps/server` contains the Hono API running as a Cloudflare Worker. It validates Google Fonts URLs and serves curated alphabet-covering passages.
- `packages/core` contains shared types, paper dimensions, and text helpers.

The Worker accepts Google Fonts specimen and CSS links and constructs a Google Fonts stylesheet URL. It never fetches arbitrary submitted URLs. Practice text is rendered in the browser and is not sent to the API.

## Commands

```sh
bun run check   # TypeScript 7 type checking
bun run test    # Bun unit tests
bun run build   # Build workspaces and Cloudflare assets
```

## Cloudflare deployment

The Cloudflare Vite plugin builds the SPA and Worker together. The Worker handles `/journal/practice/api/*`, while static assets and the SPA fallback are served by Cloudflare. Configuration lives in `apps/client/wrangler.jsonc`.

For Git deployment, connect the repository to Workers Builds. Set the root directory to `/`, the build command to `bun run build`, and the deploy command to `cd apps/client && bunx wrangler deploy`. Use Bun 1.5.0 and Node.js 22.12 or newer. The `bransorem.com` Cloudflare zone must have a proxied DNS record for the apex. The configured Worker routes cover the practice path.

Authenticate with Wrangler, then deploy

```sh
cd apps/client
bunx wrangler login
cd ../..
bun run deploy
```

For CI, provide `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` through your secret manager. To inspect the deployment without publishing, run `bun run build` followed by `bunx wrangler deploy --dry-run` from `apps/client`.

## API

- `GET /journal/practice/api/health` returns the health status.
- `GET /journal/practice/api/font?url=...` validates and normalizes a Google Fonts link.
- `GET /journal/practice/api/practice-text?variant=0` returns a passage. Variants cycle through the curated collection.
