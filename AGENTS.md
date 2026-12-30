# AGENTS.md

CF Visualizer: React 19 + Vite 6 + Tailwind v4 SPA with an Express API, deployed on Vercel. No test suite and no ESLint config; `npm run lint` is plain `tsc --noEmit` (currently passing).

## Commands

- `npm run dev` — Express + Vite middleware on port 3000 (full stack)
- `npm run dev:ui` — Vite only on port 5173, proxies `/api` to 3000 (needs `dev:api` running)
- `npm run dev:api` — Express only (`tsx server.ts --api-only`), no Vite compile
- `npm run build` — `vite build` to `dist/` + esbuild bundles `server.ts` to `dist/server.cjs`
- `npm run start` — runs `dist/server.cjs`; `npm run lint` — typecheck only

## Dual backend — keep both in sync

API routes are duplicated in two files:

- `server.ts` — local dev/prod server, imports Vite middleware and listens on `PORT` (default 3000). `api/index.ts` does not listen; it exports the Express app.
- `api/index.ts` — Vercel serverless entrypoint. `vercel.json` rewrites `/api/*` to it and all other paths to `/index.html`. Vite dev middleware and the local SQLite fallback do not exist here.

Any route/auth/proxy change must be applied to both. AI helpers (`src/lib/geminiConfig.ts`) are imported by `server.ts` but re-inlined in `api/index.ts`; keep them aligned.

## Database & env

- `.env` is loaded via `dotenv` (gitignored; `.env.example` is almost empty — README's env list is closer to reality).
- `TURSO_DATABASE_URL` + `TURSO_AUTH_TOKEN` for libSQL/Turso. `server.ts` falls back to `file:database.sqlite`; `api/index.ts` has no local fallback, so DB-backed endpoints 500 without Turso. Tables are auto-created on startup; schema lives only in those `CREATE TABLE` blocks.
- `database.sqlite`, `-shm`, `-wal` are tracked in git. Running the local server dirties the `-shm`/`-wal` files — don't commit those changes.
- AI key: `OPENROUTER_API_KEY` (must start with `sk-or-` → `openai/gpt-4o-mini`) or `GEMINI_API_KEY` (must start with `AIza` → `gemini-2.5-flash`). Other key prefixes are rejected. Frontend never sees the key; all AI calls go through `POST /api/ai/generate`.
- Quirk: `server.ts` defines `JWT_SECRET` before calling `dotenv.config()`, so a `JWT_SECRET` in `.env` is ignored locally and the hardcoded fallback is used.

## Codeforces data flow

- `src/services/codeforces.ts` calls `https://codeforces.com/api` directly from the browser for user info/rating/status/problemset/contests, serialized through a 300ms request queue with a 5-min in-memory cache.
- Only `user.ratedList` goes through the server proxy (`GET /api/codeforces/:method`; 250ms upstream throttle, 500-entry LRU, `max`/`country` filtered server-side). Keep that filtering server-side — the full list is ~30MB.
- `src/lib/fallbackData.ts` supplies mock profile/rating/submission data when Codeforces fails; Dashboard then renders a "simulated/fallback" state. Don't remove it when touching Dashboard data loading.

## Frontend conventions

- Entry: `src/main.tsx` → `src/App.tsx` (lazy-loaded LandingPage, Dashboard, Compare, Leaderboards). Shared types in `src/types.ts`; AI service in `src/services/geminiService.ts` (localStorage-cached responses); auth state in `src/contexts/AuthContext.tsx` (optimistic `localStorage` handle, background `/api/auth/me` check).
- Tailwind v4 via `@tailwindcss/vite` (no PostCSS). `@import "tailwindcss"` must remain the first line of `src/index.css`; fonts are imported in `src/main.tsx`, not CSS — moving either previously broke preflight/layout.
- Design tokens are CSS variables in `src/index.css`, exposed as Tailwind colors (`bg-app`, `card-app`, `text-app`, `muted-app`, `border-app`, `brand-*`) via `tailwind.config.ts`. Prefer tokens over hardcoded colors.
- Vite sets `hmr: false` when `DISABLE_HMR=true`; keep that in mind if HMR isn't updating.
- `dist/` is build output (gitignored). `Assets/` only holds `favicon.png`, referenced by `index.html`.
