<div align="center">
  <img src="./Assets/favicon.png" alt="CF Visualizer Logo" width="64" height="64" />
  <h1>CF Visualizer</h1>
  <p>
    <strong>Modern Codeforces Analytics, Contest Diagnostics &amp; AI Coaching Platform</strong>
  </p>
  <p>
    <a href="https://cf-visualizer-project.vercel.app">Live Demo</a> ·
    <a href="#features">Features</a> ·
    <a href="#architecture">Architecture</a> ·
    <a href="#getting-started">Getting Started</a> ·
    <a href="#api-reference">API Reference</a> ·
    <a href="#deployment">Deployment</a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=white" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite 6" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
    <img src="https://img.shields.io/badge/Express-4-000000?style=flat-square&logo=express&logoColor=white" alt="Express 4" />
    <img src="https://img.shields.io/badge/libSQL-Turso_%2F_SQLite-4FF8D2?style=flat-square&logo=turso&logoColor=black" alt="Turso libSQL" />
    <img src="https://img.shields.io/badge/Deploy-Vercel-000000?style=flat-square&logo=vercel&logoColor=white" alt="Vercel" />
  </p>
</div>

---

## Overview

**CF Visualizer** is a full-stack web application that transforms any Codeforces profile into a responsive analytics dashboard with AI-powered coaching, contest breakdowns, rating predictions, comparisons, leaderboards, and exportable social cards.

Built with an **obsidian hairline-glass UI** (inspired by **shadcn/ui**, **BoardUI**, **KokonutUI**, and **React Bits**), it supports both **Dark and Light modes**, collapsible sidebar navigation (`Ctrl+B`), URL-synced tabs (`?tab=...&tool=...`), and graceful fallbacks when external APIs or image hosts are unavailable.

---

## Features

### 10-Tab Dashboard (`/dashboard/:handle`)

| Tab | Query Param | Highlights |
| :--- | :--- | :--- |
| **Overview** | *(default)* | Profile summary hero bento, current & peak rating cards, performance snapshot, AI next-move insight, KPI strip, rating history chart, interactive activity heatmap, and upcoming contests grid |
| **Contest Analyzer** | `?tab=contest-analyzer` | Pick any rated round to inspect rank, rating swing, solve timeline, submissions, AI contest debrief, and problems left to upsolve |
| **Rating Predictor** | `?tab=predictor` | Estimate post-contest rating delta from contest ID and rank (or fill from a past round), with optional head-to-head friend comparison and tie handling |
| **AI Command Center** | `?tab=ai` | Three tools (`?tool=chat \| roadmap \| weakness`): conversational AI coach with private saved history, 4-phase training roadmap generator, and topic solve-rate weakness analyzer |
| **Preparation** | `?tab=prep` | Priority topic & target range summary, 90-day rating forecast, progress check, interactive weekly checklist, recommended problems, unsolved attempts tracker, and dynamic rank progress |
| **Saved** | `?tab=bookmarks` | Account-protected bookmarks and private notes with `#hashtag` filtering, search, inline editing, and signed-out state handling |
| **Analytics** | `?tab=analytics` | Snapshot KPI strip, problem difficulty distribution, tag strengths radar chart, solved-by-rating chart, contest heatmap, problem index stats (A/B/C…), and contest history |
| **Journey** | `?tab=journey` | Career timeline combining registration, first AC, solve milestones (`50`–`2000`), first contest, rank promotions, peak rating, and best rank with direct Codeforces links |
| **History** | `?tab=submissions` | Searchable submission archive with verdict & language filters, sortable desktop table, stacked mobile card view, pagination, and full submission detail modal |
| **Social & Share** | `?tab=social` | Exportable shareable stat cards, public Codeforces blog posts & community stats, and a private friends list with quick compare |

### Additional Pages

- **Landing Page (`/`)**: Three.js animated `MagicRings` background, command-bar handle search, recent searches, and sign-in/register modal.
- **Global Leaderboards (`/leaderboards`)**: Top rated Codeforces users (filtered server-side via proxy) with search, plus recent finished contest filters (`DIV1`, `DIV2`, `DIV3`, `EDU`).
- **Multi-User Compare (`/compare`)**: Side-by-side time-synchronized rating comparison for up to 4 Codeforces handles.

### UX & Resilience

- **Collapsible shadcn-style Sidebar** with grouped navigation, tooltips in icon-only mode, `localStorage` persistence, edge rail toggle, and `Ctrl+B` / `Cmd+B` shortcut.
- **Adaptive Navigation**: Floating dock navbar with sliding spring active pill on Landing/Elite/Compare and mobile Dashboard; unified single-row top header inside Desktop/Tablet Dashboard.
- **Resilient Avatars (`UserAvatar`)**: Automatically falls back to clean gradient initials whenever `userpic.codeforces.org` is down or blocked.
- **AI Error Transparency**: Clear fallback badges when live AI responses are unavailable, and fallback replies are never persisted to chat history.
- **Simulated Offline Mode**: `src/lib/fallbackData.ts` keeps the dashboard interactive if the Codeforces API experiences outages or rate limits.

---

## Architecture

```mermaid
flowchart LR
    Browser["Browser (React 19 + Vite 6 SPA)"]
    CF["Codeforces Public API"]
    API["Express / Vercel Serverless API"]
    DB["Turso (libSQL) / Local SQLite"]
    AI["OpenRouter / Google Gemini"]

    Browser -->|"user.info, rating, status, problemset, contests (300ms queue + 5m cache)"| CF
    Browser -->|"GET /api/codeforces/user.ratedList (filtered server-side)"| API
    Browser -->|"POST /api/ai/generate (rate-limited)"| API
    Browser -->|"/api/auth/*, /api/chat/*, /api/friends/*, /api/bookmarks/*, /api/notes/*"| API
    API --> CF
    API --> DB
    API --> AI
```

### Dual-Backend Setup

- **`server.ts`** — Local dev/production Express server. Integrates Vite middleware in dev, serves `dist/` in production, listens on `PORT` (default `3000`), and falls back to `file:database.sqlite` when Turso isn't configured.
- **`api/index.ts`** — Vercel serverless entrypoint routed from `/api/*` via `vercel.json`. Requires `TURSO_DATABASE_URL` (no local SQLite fallback on serverless).

> Both entrypoints expose the same routes, auth middleware, rate limiting, and caching behavior. When changing backend logic, keep `server.ts`, `api/index.ts`, and `src/lib/geminiConfig.ts` in sync.

### Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript 5.8, React Router 7, Tailwind CSS v4 (`@tailwindcss/vite`), Framer Motion (`motion`), Recharts 3, Three.js, `react-markdown`, `lucide-react`, `date-fns` |
| **Typography** | Self-hosted `@fontsource` fonts (`Inter`, `Outfit`, `JetBrains Mono`, `Geist Variable`) bundled in `src/main.tsx` |
| **Backend** | Node.js, Express 4, Axios, `bcryptjs`, `jsonwebtoken`, `cookie-parser`, `dotenv`, `esbuild` |
| **Database** | `@libsql/client` — Turso (production) / SQLite WAL (local fallback) |
| **AI Providers** | OpenRouter (`sk-or-*` → `openai/gpt-4o-mini`) or Google Gemini (`AIza*` → `gemini-2.5-flash` via `@google/genai`) |

### Database Schema

Tables are auto-created on server startup with performance indexes:
- `users` — `handle` (PK), `password_hash`, `created_at`
- `friends` — `user_handle`, `friend_handle`, `created_at` (`idx_friends_user`)
- `chat_history` — `handle`, `role`, `content`, `created_at` (`idx_chat_handle`)
- `bookmarks` — `user_handle`, `problem_id`, `problem_name`, `created_at` (`idx_bookmarks_user`)
- `notes` — `user_handle`, `problem_id`, `note`, `created_at` (`idx_notes_user`)

---

## Getting Started

### Prerequisites

- **Node.js** `>= 18`
- **npm** `>= 9`

### Installation

```bash
git clone https://github.com/Nafiz-365/cf-visualizer-project.git
cd cf-visualizer-project
npm install
```

### Environment Variables

Create a `.env` file in the project root:

```env
# Required for AI features (provide one; key prefix selects the provider automatically)
OPENROUTER_API_KEY=sk-or-...
# GEMINI_API_KEY=AIza...

# Strongly recommended (required in production)
JWT_SECRET=replace-with-a-long-random-secret

# Database (optional locally — falls back to file:database.sqlite; required on Vercel)
TURSO_DATABASE_URL=libsql://your-db.turso.io
TURSO_AUTH_TOKEN=your-turso-auth-token

# Optional
PORT=3000
SITE_URL=https://cf-visualizer-project.vercel.app
DISABLE_HMR=false
```

| Variable | Purpose |
| :--- | :--- |
| `OPENROUTER_API_KEY` | OpenRouter API key (must start with `sk-or-` → uses `openai/gpt-4o-mini`) |
| `GEMINI_API_KEY` | Google AI Studio key (must start with `AIza` → uses `gemini-2.5-flash`) |
| `JWT_SECRET` | Secret used to sign `HttpOnly` auth JWT cookies |
| `TURSO_DATABASE_URL` | Turso/libSQL connection URL (local fallback: `file:database.sqlite`) |
| `TURSO_AUTH_TOKEN` | Auth token for Turso |
| `SITE_URL` | Referer URL sent to OpenRouter (`HTTP-Referer` header) |
| `PORT` | Local Express server port (default `3000`) |
| `DISABLE_HMR` | Set to `true` to disable Vite HMR |

---

## Scripts & Workflow

| Command | Description |
| :--- | :--- |
| `npm run dev` | Full-stack dev server (Express + Vite middleware on `http://localhost:3000`) |
| `npm run dev:api` | Backend API only on `http://localhost:3000` (`tsx server.ts --api-only`) |
| `npm run dev:ui` | Frontend Vite dev server on `http://localhost:5173` (proxies `/api` to `3000`) |
| `npm run build` | Builds frontend to `dist/` and bundles `server.ts` to `dist/server.cjs` |
| `npm run start` | Runs the production server (`node dist/server.cjs`) |
| `npm run lint` | Runs TypeScript typechecking (`tsc --noEmit`) |
| `npm run clean` | Deletes the `dist/` directory |

> **Tip:** `vite.config.ts` ignores `**/database.sqlite*` so writing to local SQLite (chat, bookmarks, notes, friends) doesn't trigger full-page reloads during `npm run dev`.

---

## API Reference

| Endpoint | Auth | Description |
| :--- | :--- | :--- |
| `GET /api/codeforces/:method` | Public | Throttled (250ms) + LRU-cached (500 entries) Codeforces proxy. Filters & slices `user.ratedList` server-side (`?max=200&country=...`) so browsers never download the full ~30 MB payload |
| `POST /api/ai/generate` | Public *(rate-limited)* | Proxies prompts to OpenRouter/Gemini with 1-hour cache (non-raw mode), 30k char limit, and per-IP rate limiting (20 req/min) |
| `POST /api/auth/register` | Public | Validates handle on Codeforces, hashes password with `bcryptjs`, issues `HttpOnly` JWT cookie |
| `POST /api/auth/login` | Public | Verifies credentials and issues `HttpOnly` JWT cookie |
| `GET /api/auth/me` | Required | Returns the currently authenticated handle |
| `POST /api/auth/logout` | Public | Clears the auth cookie |
| `GET /api/chat/:handle` | Owner Only | Fetches saved AI chat history |
| `POST /api/chat/:handle` | Owner Only | Saves a chat message |
| `DELETE /api/chat/:handle` | Owner Only | Clears saved chat history |
| `GET /api/friends/:handle` | Public | Lists saved friend handles |
| `POST /api/friends/:handle` | Owner Only | Adds a validated Codeforces handle to friends |
| `DELETE /api/friends/:handle/:friend` | Owner Only | Removes a friend handle |
| `GET / POST / DELETE /api/bookmarks` | Required | Manages bookmarked problems (delete cascades associated notes) |
| `GET / POST /api/notes` | Required | Manages private problem notes |

### Security Highlights

- **HttpOnly JWT Cookies** with `SameSite=Lax` and `Secure` enabled in production.
- **Ownership Checks** on all private routes (`/api/chat/:handle`, `POST`/`DELETE /api/friends/:handle`).
- **Password Hashing** via `bcryptjs` (10 salt rounds).
- **Server-Side AI Keys** — `OPENROUTER_API_KEY` / `GEMINI_API_KEY` are never exposed to the browser.
- **Rate Limiting** on `POST /api/ai/generate` (20 requests/min per IP).
- **No wildcard CORS + credentials** in `vercel.json`.

---

## Project Structure

```text
cf-visualizer-project/
├── api/
│   └── index.ts                  # Vercel serverless Express entrypoint
├── Assets/
│   └── favicon.png               # App icon
├── src/
│   ├── components/
│   │   ├── charts/               # Heatmaps, rating chart, solved-by-rating, verdict pie, level stats
│   │   ├── dashboard/            # OverviewTab, AnalyticsTab, PrepTab, AiTab, SocialTab, SubmissionsTab
│   │   ├── ui/                   # Card (spotlight + StatCard), Button, Sidebar (shadcn), UserAvatar, Skeleton
│   │   ├── AIChatCoach.tsx       # Conversational AI coach with KokonutUI-style composer
│   │   ├── AIContestDebrief.tsx  # Post-contest AI analysis
│   │   ├── AIRoadmap.tsx         # 4-phase AI training roadmap
│   │   ├── AIWeaknessAnalyzer.tsx# Tag solve-rate weakness diagnostics
│   │   ├── BookmarksAndNotes.tsx # Saved problems & #tag note manager
│   │   ├── Compare.tsx           # Multi-user comparison page
│   │   ├── ContestAnalyzer.tsx   # Round-by-round contest breakdown
│   │   ├── Dashboard.tsx         # Main dashboard shell, sidebar, unified header & URL-synced tabs
│   │   ├── LandingPage.tsx       # Hero, command-bar search, MagicRings 3D bg & auth modal
│   │   ├── Leaderboards.tsx      # Global elite standings & recent contest filters
│   │   ├── PracticeCoach.tsx     # 90-day rating forecast & weekly checklist
│   │   ├── RatingPredictor.tsx   # Post-contest rating delta estimator
│   │   ├── Recommendations.tsx   # Rating-matched problem suggestions
│   │   ├── SocialCards.tsx       # Canvas-based exportable stat cards
│   │   ├── Timeline.tsx          # Career & solve milestones timeline
│   │   ├── UnsolvedProblems.tsx  # Pending attempted problems tracker
│   │   └── UpcomingContests.tsx  # Responsive upcoming contest schedule
│   ├── contexts/                 # AuthContext, ThemeContext
│   ├── lib/                      # geminiConfig, fallbackData, coachProfile, utils
│   ├── services/                 # codeforces.ts (300ms queue + cache), geminiService.ts
│   ├── App.tsx                   # Routes, ErrorBoundary & floating dock navbar
│   ├── index.css                 # Tailwind v4 tokens, spotlight/shiny animations & themes
│   ├── main.tsx                  # Entrypoint & @fontsource imports
│   └── types.ts                  # Shared TypeScript interfaces
├── server.ts                     # Local Express + Vite middleware server
├── tailwind.config.ts            # Design token bridge
├── vercel.json                   # Vercel rewrites & headers
└── vite.config.ts                # Vite build, manual chunks & /api proxy
```

---

## Deployment

Deployed on **Vercel** using `vercel.json`:
- `/api/*` requests rewrite to `api/index.ts`.
- All other paths rewrite to `index.html` for SPA routing.

Before deploying to Vercel, configure these Environment Variables in **Project Settings → Environment Variables**, then redeploy:
- `OPENROUTER_API_KEY` *(or `GEMINI_API_KEY`)*
- `TURSO_DATABASE_URL`
- `TURSO_AUTH_TOKEN`
- `JWT_SECRET`
- `SITE_URL` *(optional)*

---

## Verification

```bash
npm run lint    # TypeScript typecheck (tsc --noEmit)
npm run build   # Production frontend + server bundle build
```

---

<div align="center">
  <p>Built by <strong>Nafiz Kamal Talha</strong> · <a href="https://github.com/Nafiz-365/cf-visualizer-project">GitHub</a> · <a href="https://cf-visualizer-project.vercel.app">Live Site</a></p>
</div>
