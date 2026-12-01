# Structure steering — Haunted Audit

```
haunted-audit/
├── .kiro/                          # Kiro artefacts — NEVER in .gitignore
│   ├── specs/haunted-audit/        # requirements.md, design.md, tasks.md
│   ├── steering/                   # product.md, tech.md, structure.md
│   ├── hooks/on-save.json          # typecheck + test on save
│   ├── settings/mcp.json           # planned MCP (Context7, not connected)
│   └── agents/audit-qc.md          # custom QC agent brief
├── public/
│   └── favicon.svg                 # ghost favicon
├── src/
│   ├── lib/
│   │   ├── audit.ts                # pure audit engine
│   │   ├── audit.test.ts           # Vitest tests for the engine
│   │   ├── demoSites.ts            # 3 built-in demo HTML documents
│   │   └── fetchUrl.ts             # URL fetch + allorigins fallback
│   ├── components/
│   │   └── Ghost.tsx               # inline SVG ghost
│   ├── App.tsx                     # whole one-page app
│   ├── index.css                   # haunted theme
│   └── main.tsx
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── README.md
└── LICENSE                         # MIT
```

Rules: audit logic lives only in `src/lib/audit.ts`; UI never parses HTML
itself. Demo HTML lives only in `src/lib/demoSites.ts`. No secrets anywhere.
