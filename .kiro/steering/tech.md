# Tech steering — Haunted Audit

- Stack: Vite + React + TypeScript, pure CSS. No Tailwind, no UI framework,
  no backend, no database.
- Audit engine (`src/lib/audit.ts`) is a pure function: HTML string in,
  structured result out. No DOM, no network, no I/O — unit-testable in Node
  with Vitest. Parse HTML with regular expressions, deliberately, so the
  same code runs in tests and in the browser.
- URL fetching: direct `fetch()` first; on failure, one retry via the public
  `api.allorigins.win` proxy (no key). Both failures = honest failure message.
- Styling: CSS custom properties, dark haunted theme, phosphor-green accent
  `#a6ff00`. Ghosts are inline SVG/CSS, never AI-generated images.
- Accessibility: contrast-checked text, labelled buttons, flashlight can be
  switched off, findings never conveyed by colour alone (severity is also
  written as text).
- Commands: `npm install`, `npm run dev`, `npm run build`, `npm test`,
  `npm run typecheck`.
