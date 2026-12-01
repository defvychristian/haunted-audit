# 👻 Haunted Audit

**Audit kesehatan website & SEO — di dalam rumah berhantu.**
Kiroween 2026 · Costume Contest entry (Devpost)

Tempel URL atau HTML, dan Haunted Audit akan menjelajahi "rumah" halamanmu:
setiap masalah adalah hantu di ruangannya — judul hilang, meta description
kosong, gambar tanpa alt, tautan buntu. Senter mengikuti kursormu, dan
**Escape Plan** memberimu daftar perbaikan terurut prioritas.

## Coba langsung (10 detik)

1. `npm install`
2. `npm run dev`
3. Buka `http://localhost:5173`, klik tab **Coba demo**, lalu klik
   **Toko Roti Sari Pagi** (sehat), **Bengkel Jaya Abadi** (lumayan), atau
   **Situs Misterius** (penuh hantu).

## Cara audit

Ada 3 mode, semuanya gratis, tanpa login:

| Mode | Cara |
|---|---|
| **Tempel URL** | Tulis URL lengkap, mis. `https://example.com`. Kami coba ambil langsung; kalau situsnya memblokir (CORS), kami coba lewat proxy publik `api.allorigins.win` (tanpa API key). Kalau dua-duanya gagal, kami bilang jujur dan menyarankan mode Tempel HTML — audit tidak pernah diklaim berhasil kalau fetch gagal. |
| **Tempel HTML** | Buka halaman di browser, tekan Ctrl+U, salin source-nya, tempel di sini. Audit berjalan sepenuhnya di browsermu. |
| **Coba demo** | 3 situs contoh bawaan, satu klik langsung audit. |

## Yang diaudit

| Ruangan | Checks |
|---|---|
| Ruang Judul | title hilang / terlalu pendek (&lt;30) / terlalu panjang (&gt;60) |
| Ruang Meta | meta description hilang / pendek / panjang, `og:title`, `og:description`, `og:image`, favicon |
| Ruang Konten | H1 hilang / lebih dari satu, heading melompat (H1 → H3), konten tipis (&lt;300 kata) |
| Ruang Gambar | gambar tanpa `alt` / `alt` kosong |
| Ruang Tautan | `href` kosong, `href="#"` |
| Ruang Keamanan | atribut `lang` hilang, meta viewport hilang, tautan `http://`, HTML &gt;200 KB |

**Haunted Score (0–100):** 100 = bersih / tidak berhantu. Dikurangi 15 per
temuan kritis, 7 per peringatan, 2 per info (floor 0).

## Menjalankan & deploy

```bash
npm install     # install dependensi
npm run dev     # server dev di http://localhost:5173
npm run build   # build statis ke dist/
npm test        # unit test audit engine (Vitest)
npm run typecheck
```

`npm run build` menghasilkan situs statis di `dist/` — deploy apa adanya ke
**GitHub Pages, Vercel, atau Cloudflare Pages**. Tidak ada backend, tidak ada
API key, tidak ada database, tidak ada environment variable.

## Struktur `/.kiro`

Kiroween mewajibkan `/.kiro` di root repo (dan tidak boleh masuk `.gitignore`):

```
.kiro/
├── specs/haunted-audit/   # requirements.md (EARS), design.md, tasks.md
├── steering/              # product.md, tech.md, structure.md
├── hooks/on-save.json     # typecheck + test saat menyimpan file src/
├── settings/mcp.json      # MCP yang direncanakan (lihat di bawah)
└── agents/audit-qc.md     # brief agen QC
```

### How Kiro was used (jujur)

Proyek ini dibangun dengan **spec-driven development dalam format Kiro**:
spec (requirements → design → tasks) ditulis **sebelum** implementasi, dan
implementasi mengikuti `tasks.md`. Steering docs dan hooks adalah artefak
nyata di repo ini.

Yang **tidak** dipakai, supaya tidak ada klaim palsu:

- **Kiro CLI** tidak di-install penuh di VM build ini (paket ~1,8 GB, login
  butuh Builder ID Defvy) — login dan klaim 4.000 kredit Kiro gratis adalah
  langkah manual Defvy. Tidak ada kode di repo ini yang di-generate Kiro CLI.
- **MCP:** Context7 direncanakan untuk dokumentasi, tapi tidak ada MCP server
  yang terhubung selama build ini, jadi tidak ada MCP call yang terjadi.
  `.kiro/settings/mcp.json` mencatatnya sebagai planned-not-connected.
- Kode ditulis oleh Muse (agen yang membangun repo ini) mengikuti spec format
  Kiro di atas. Yang didemonstrasikan adalah workflow spec-driven Kiro:
  requirements bernomor, design-before-code, task checklist, steering, hooks.

## Lisensi

MIT — lihat `LICENSE`.
