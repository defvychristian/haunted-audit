# Haunted Audit — Tasks

Spec: `.kiro/specs/haunted-audit/` — requirements.md → design.md → this file.
Check off `[x]` only when the step is done and verified.

## Phase 1 — Spec (done before code)

- [x] 1. Write `requirements.md` (EARS-style, numbered REQ-1..REQ-35)
- [x] 2. Write `design.md` (architecture, data flow, audit engine, UI, honest Kiro account)
- [x] 3. Write `tasks.md` (this file)

## Phase 2 — Kiro scaffolding

- [x] 4. Write `.kiro/steering/product.md`, `tech.md`, `structure.md`
- [x] 5. Write `.kiro/hooks/on-save.json` (typecheck + test on save)
- [x] 6. Write `.kiro/settings/mcp.json` (Context7 planned, not connected — honest)
- [x] 7. Write `.kiro/agents/audit-qc.md` (custom QC agent brief)

## Phase 3 — Project scaffold

- [x] 8. Create Vite + React + TypeScript scaffold (`package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`)
- [x] 9. Add `LICENSE` (MIT) and `.gitignore` (node_modules, dist — NOT `.kiro`)
- [x] 10. Add `README.md` (run, build, deploy, 3 audit modes, checks, `/.kiro` structure, licence)

## Phase 4 — Audit engine

- [x] 11. Implement `src/lib/audit.ts` — pure `analyzeHtml()`, all checks REQ-9..REQ-18, scoring REQ-20
- [x] 12. Implement `src/lib/demoSites.ts` — Good / Mediocre / Terrible complete HTML documents
- [x] 13. Implement `src/lib/fetchUrl.ts` — direct fetch → allorigins fallback → honest failure
- [x] 14. Add `src/lib/audit.test.ts` (Vitest) — title, H1, image-alt, link, scoring tests; `npm test` passes

## Phase 5 — UI

- [x] 15. Implement `src/index.css` — haunted dark theme, flashlight, ghost, responsive
- [x] 16. Implement `src/components/Ghost.tsx` — inline SVG ghost (severity colours)
- [x] 17. Implement `src/App.tsx` — header, hero, input (3 modes), score, house map (6 rooms), room detail, Escape Plan, footer
- [x] 18. Wire flashlight-follows-cursor + flashlight toggle (accessibility)

## Phase 6 — QC

- [x] 19. `npm run build` passes with no errors
- [x] 20. `npm run dev` serves the app; audit the 3 demo sites and record scores (Good high, Mediocre mid, Terrible low, all distinct)
- [x] 21. Verify every finding has evidence + fix; no API keys/secrets in repo; no placeholder/lorem ipsum; no dead links in README
- [x] 22. Visual check (render/screenshot if possible); record what was checked and what was not
