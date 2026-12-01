# Haunted Audit — Design

**Project:** Haunted Audit — Kiroween 2026, Costume Contest entry
**Stack:** Vite + React + TypeScript, pure CSS (no Tailwind — keeps the build fast and dependency-light), static output.
**Date:** 1 December 2026

## Architecture

```
┌─────────────────────────────────────────────────────┐
│  Browser (static dist/, no server)                  │
│                                                     │
│  App.tsx                                            │
│   ├─ Header / Hero (30-second test)                 │
│   ├─ InputPanel  (URL | Paste HTML | Demo sites)    │
│   │    └─ fetchUrl() → direct fetch → allorigins    │
│   │         fallback → honest failure message       │
│   ├─ HouseMap    (6 rooms, flashlight, ghosts)      │
│   ├─ RoomDetail  (findings: evidence + fix)         │
│   ├─ ScorePanel  (Haunted Score 0–100 + grade)      │
│   └─ EscapePlan  (prioritised checklist, copy)      │
│                                                     │
│  src/lib/audit.ts  — pure function, no DOM / I/O    │
│  src/lib/demoSites.ts — 3 built-in HTML documents   │
└─────────────────────────────────────────────────────┘
```

## Data flow

1. User picks a mode. URL mode fetches HTML as text; Paste HTML uses the pasted
   string; Demo mode uses the built-in string.
2. `analyzeHtml(html)` runs synchronously, client-side, and returns
   `AuditResult`: score, grade, per-room summaries, findings, and stats
   (word count, image count, link count, size in KB).
3. `App` stores the result in state and renders Score → House → Room detail →
   Escape Plan. No data leaves the browser except the user's own fetch request
   to the URL they entered (and, on CORS failure, to the public allorigins proxy).

## Audit engine (`src/lib/audit.ts`)

Pure string parsing with regular expressions — deliberately **not** `DOMParser`,
so the same function runs in the browser and in Node unit tests (Vitest).

- Tags are matched case-insensitively; attributes are parsed with a small
  attribute reader (`getAttr(tag, name)`).
- Word count: strip `<script>`/`<style>` blocks and tags, decode common
  entities, split on whitespace.
- Size: `new TextEncoder().encode(html).length` (bytes), reported in KB.
- Each check emits at most one finding per distinct problem, except OG tags
  (one finding per missing tag) and images/links (one finding per class of
  problem, with counts and up to 3 evidence snippets).
- Scoring: `max(0, 100 − 15·critical − 7·warning − 2·info)`.
  Grades: 90–100 "Bebas Hantu", 70–89 "Sedikit Berhantu", 40–69 "Rumah Berhantu",
  0–39 "Sangat Berhantu".

### Room mapping

| Room | Checks |
|---|---|
| Ruang Judul (`title`) | title missing / too short / too long |
| Ruang Meta (`meta`) | meta description, og:title, og:description, og:image, favicon |
| Ruang Konten (`content`) | H1 missing / multiple, skipped heading levels, thin content |
| Ruang Gambar (`images`) | images without alt / empty alt |
| Ruang Tautan (`links`) | empty href, `href="#"` |
| Ruang Keamanan (`security`) | html lang, viewport meta, http:// links, heavy HTML |

## UI — Haunted House

- Dark theme: near-black background (`#0a0a12`), deep purple panels,
  phosphor-green accent (`#a6ff00`, Defvy's brand accent) for the flashlight
  rim and primary actions, amber for warnings, red for critical.
- Flashlight: a fixed-position radial-gradient overlay following the pointer
  (`pointermove` on the house container), with the house dimmed underneath.
  On touch devices the light is centred (no pointer to follow); the house is
  never unreadable — the overlay lightens, it does not hide content, and a
  "Matikan senter" toggle exists for accessibility.
- House map: CSS grid of 6 room cards, each with a roof silhouette and a
  door; haunted rooms show their ghost(s) (inline SVG ghost, colour by
  severity); clean rooms show a moon/calm state. Clicking a room selects it
  and scrolls to the detail panel.
- Ghosts: one inline SVG ghost component, recoloured per severity, with a
  name and one-line personality text that always names the concrete problem
  (e.g. "Aku Tino, hantu judul yang hilang — halamanmu tidak punya `<title>`").
- Escape Plan: ordered list, critical first; each item has a checkbox and the
  fix text; "Salin Escape Plan" copies a plain-text version to the clipboard.

## Demo sites (`src/lib/demoSites.ts`)

Three complete, hand-written HTML documents (real text, no lorem ipsum):

- **Good — "Toko Roti Sari Pagi"**: correct title (45 chars), meta description,
  one H1, proper heading order, alts on all images, HTTPS links, lang + viewport,
  full OG tags, favicon, >300 words. Expected score: 100.
- **Mediocre — "Bengkel Jaya Abadi"**: title too long, no meta description,
  two H1s, 2 of 5 images missing alt, one HTTP link, missing og:image, ~150 words.
  Expected score: ~50–60.
- **Terrible — "Situs Misterius"**: no title, no meta description, no H1,
  skipped headings, 4 images with no alt, `#` and empty links, HTTP links,
  no lang/viewport/OG/favicon, <100 words. Expected score: ~0–15.

## How Kiro was used (honest account)

This project was built with **spec-driven development in the Kiro format**:
the spec in `.kiro/specs/haunted-audit/` (requirements → design → tasks) was
written **before** implementation, and the implementation follows `tasks.md`.
Steering docs (`.kiro/steering/`) fix the product voice, stack, and repo layout;
a hook (`.kiro/hooks/`) runs typecheck + tests on save.

What was **not** used, honestly:

- **Kiro CLI** (`curl https://cli.kiro.dev/install`) was fetched as an install
  script in the workspace, but the full ~1.8 GB CLI package was not installed
  in this VM and no Builder ID login was performed — that login, and claiming
  the 4,000 free Kiro credits (deadline 2 Dec 2026 03:00 WIB), is a manual step
  for Defvy. No code in this repo was generated by Kiro CLI.
- **MCP:** Context7 was the planned MCP for documentation lookup, but no MCP
  server was connected during this build in this environment, so no MCP calls
  were made. `.kiro/settings/mcp.json` records the planned server honestly as
  planned-not-connected. No MCP usage is claimed in the submission write-up
  beyond this plan.
- The code itself was written by Muse (the agent building this repo) following
  the Kiro-format spec above. The Kiro usage being demonstrated is the
  spec-driven workflow: numbered EARS requirements, design-before-code, task
  checklist, steering, and hooks — all of which are real artefacts in this repo
  under `.kiro/`.

## Deployment

`npm run build` → static `dist/`. Deploy by uploading `dist/` to GitHub Pages,
Vercel, or Cloudflare Pages. No environment variables, no server, no rewrites
(except the standard SPA fallback, which is unnecessary — the app is one page).
