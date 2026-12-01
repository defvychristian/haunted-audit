# Product steering — Haunted Audit

Haunted Audit is a website health / SEO audit tool whose interface is a
haunted house you can explore. Every problem is a ghost in its room; the
flashlight follows your cursor; the Escape Plan is the fix list.

## Voice

- Playful horror, never cheap horror: ghosts have names and personalities,
  but every ghost always names the concrete problem and the concrete fix.
- Honest: never claim an audit succeeded when a fetch failed. Never invent
  data. If something could not be checked, say so.
- Plain Indonesian-first UI (Defvy's audience), with English technical terms
  (title, meta description, alt text) kept as-is because that is what
  developers and SEO tools call them.

## Product rules

- One page, one job: paste a URL / HTML or click a demo, get the audit.
- No login, no backend, no API key, no tracking. Everything runs in the
  browser; the only network request is the user's own fetch of the URL
  they entered.
- A result must be understandable in 30 seconds: score, grade, which rooms
  are haunted, and the first fix.
- The demo sites are the 10-second path: one click, full audit, no typing.
- Never add scope that makes the app half-finished. A complete small app
  beats an ambitious broken one (Kiroween judging: Presentation + Design
  are 40% of the score).
