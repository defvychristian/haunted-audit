# Haunted Audit — Requirements (EARS-style)

**Project:** Haunted Audit — Kiroween 2026, Costume Contest entry
**Version:** 1.0.0 — 1 December 2026
**Status:** Spec written first, implementation follows `tasks.md`.

## Glossary

- **Audit:** analysis of one HTML document against a fixed set of SEO/health checks.
- **Finding:** one failed check, with severity, evidence, fix, room, and ghost.
- **Ghost:** the visual character that represents one finding (or one room's state).
- **Room:** one of 6 rooms of the haunted house, grouping related checks.
- **Haunted Score:** 0–100, where 100 = clean / not haunted.
- **Escape Plan:** prioritised checklist of fixes, copyable to clipboard.
- **Demo site:** one of 3 built-in sample HTML documents (Good / Mediocre / Terrible).

## Functional requirements

### Input

- **REQ-1:** WHEN the user opens the app, THE SYSTEM SHALL present three input modes: (a) Paste URL, (b) Paste HTML source, (c) one-click demo sites.
- **REQ-2:** WHEN the user submits a URL, THE SYSTEM SHALL attempt a direct `fetch()` first.
- **REQ-3:** WHEN the direct fetch fails (network error, CORS, or non-OK status), THE SYSTEM SHALL retry once via `https://api.allorigins.win/raw?url=<encoded-url>` (public, no API key).
- **REQ-4:** WHEN both fetches fail, THE SYSTEM SHALL display an honest failure message stating the fetch failed and directing the user to Paste HTML mode. THE SYSTEM SHALL NOT claim a successful audit in this case.
- **REQ-5:** WHEN the user pastes HTML, THE SYSTEM SHALL audit the pasted string directly, with no network request.
- **REQ-6:** WHEN the user clicks a demo site, THE SYSTEM SHALL audit the built-in HTML for that site immediately, with no typing and no network request.
- **REQ-7:** THE SYSTEM SHALL ship exactly 3 demo sites: Good, Mediocre, and Terrible, each a complete HTML document stored in the repository.

### Audit engine (`src/lib/audit.ts`)

- **REQ-8:** THE SYSTEM SHALL implement the audit as a pure function `analyzeHtml(html: string): AuditResult` with no DOM, network, or I/O dependencies, so it is unit-testable in Node.
- **REQ-9:** THE SYSTEM SHALL check the page title: missing, shorter than 30 characters, or longer than 60 characters.
- **REQ-10:** THE SYSTEM SHALL check the meta description: missing, shorter than 70 characters, or longer than 160 characters.
- **REQ-11:** THE SYSTEM SHALL check headings: missing H1, more than one H1, and skipped heading levels (e.g. H1 followed by H3).
- **REQ-12:** THE SYSTEM SHALL check images: count all `<img>` elements and flag those without an `alt` attribute or with an empty `alt`.
- **REQ-13:** THE SYSTEM SHALL check links: count all links and flag empty `href`, `href="#"`, and `http://` (non-HTTPS) links.
- **REQ-14:** THE SYSTEM SHALL check the `<html lang>` attribute and the viewport meta tag, flagging each when missing.
- **REQ-15:** THE SYSTEM SHALL check Open Graph tags `og:title`, `og:description`, and `og:image`, flagging each missing tag.
- **REQ-16:** THE SYSTEM SHALL check content: word count below 300 is flagged as thin content.
- **REQ-17:** THE SYSTEM SHALL check document size: HTML larger than 200 KB is flagged as heavy, and image/link totals are reported as info.
- **REQ-18:** THE SYSTEM SHALL check the favicon (`<link rel="icon">`), flagging it when missing.
- **REQ-19:** Every finding SHALL carry: `id`, `room`, `ghostName`, `severity` (`critical` | `warning` | `info`), `title`, `evidence` snippet, and `fix` text.
- **REQ-20:** THE SYSTEM SHALL compute the Haunted Score as 100 minus 15 per critical finding, 7 per warning, and 2 per info finding, floored at 0.

### Haunted House UI

- **REQ-21:** THE SYSTEM SHALL render a house map with exactly 6 rooms: Ruang Judul (Title), Ruang Meta (Meta), Ruang Konten (Content), Ruang Gambar (Images), Ruang Tautan (Links), Ruang Keamanan (Security).
- **REQ-22:** WHEN an audit has not run yet, THE SYSTEM SHALL render the house dark, with rooms unlit (area gelap = belum diaudit).
- **REQ-23:** WHEN an audit completes, THE SYSTEM SHALL mark each room clean or haunted, list the ghosts inside it, and allow clicking a room to show its findings with evidence and fix.
- **REQ-24:** THE SYSTEM SHALL render a flashlight effect that follows the cursor (radial-gradient light), over the dark house.
- **REQ-25:** Ghosts SHALL be CSS/SVG characters (no AI-generated images), each with a name and a short functional personality line.
- **REQ-26:** THE SYSTEM SHALL render an Escape Plan: fixes ordered by priority (critical first), copyable to the clipboard.
- **REQ-27:** THE SYSTEM SHALL render a header (logo + tagline), a short hero (what / for whom / why it matters, readable in 30 seconds), the input, the audit result, and a footer crediting Kiroween 2026.
- **REQ-28:** THE SYSTEM SHALL be responsive on mobile and meet basic accessibility: sufficient contrast, clearly labelled buttons, and no colour-only signalling.
- **REQ-29:** THE SYSTEM SHALL show a meaningful first result within 10–15 seconds of a demo-site click (in practice: instantly, client-side).

## Non-functional requirements

- **REQ-30:** THE SYSTEM SHALL be a static site (Vite + React + TypeScript) with no backend, no API key, no login, and no database; `npm run build` SHALL produce a static `dist/` deployable as-is to GitHub Pages / Vercel / Cloudflare Pages.
- **REQ-31:** THE SYSTEM SHALL contain no secrets or API keys in the repository.
- **REQ-32:** THE SYSTEM SHALL contain no placeholder or lorem ipsum text in the UI.
- **REQ-33:** THE SYSTEM SHALL include unit tests for the audit engine covering at least: title checks, H1 checks, image-alt checks, link checks, and scoring.
- **REQ-34:** The repository SHALL contain `/.kiro` at its root, and `/.kiro` SHALL NOT be listed in `.gitignore`.
- **REQ-35:** The repository SHALL contain an MIT `LICENSE` at its root.
