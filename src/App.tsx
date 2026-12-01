import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import {
  analyzeHtml,
  type AuditResult,
  type Finding,
  type RoomId,
} from './lib/audit'
import { DEMO_SITES, type DemoSite } from './lib/demoSites'
import { fetchUrl } from './lib/fetchUrl'
import Ghost from './components/Ghost'

type Mode = 'url' | 'html' | 'demo'

const SEVERITY_LABEL: Record<Finding['severity'], string> = {
  critical: 'Kritis',
  warning: 'Peringatan',
  info: 'Info',
}
const SEVERITY_ORDER: Record<Finding['severity'], number> = {
  critical: 0,
  warning: 1,
  info: 2,
}

function scoreClass(score: number): string {
  if (score < 40) return 'low'
  if (score < 70) return 'mid'
  return ''
}

export default function App() {
  const [mode, setMode] = useState<Mode>('demo')
  const [url, setUrl] = useState('')
  const [htmlText, setHtmlText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fetchVia, setFetchVia] = useState<string | null>(null)
  const [result, setResult] = useState<AuditResult | null>(null)
  const [sourceLabel, setSourceLabel] = useState('')
  const [selectedRoom, setSelectedRoom] = useState<RoomId | null>(null)
  const [flashlight, setFlashlight] = useState(true)
  const [light, setLight] = useState({ x: 50, y: 40 })
  const [checked, setChecked] = useState<Set<string>>(new Set())
  const [copied, setCopied] = useState(false)
  const resultRef = useRef<HTMLDivElement>(null)

  const runAudit = (html: string, label: string) => {
    const r = analyzeHtml(html)
    setResult(r)
    setSourceLabel(label)
    setError(null)
    setFetchVia(null)
    setChecked(new Set())
    setCopied(false)
    const firstHaunted = r.rooms.find((room) => room.haunted)
    setSelectedRoom(firstHaunted ? firstHaunted.id : r.rooms[0].id)
    requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  const handleUrlAudit = async () => {
    if (!url.trim()) {
      setError('Tulis dulu URL-nya, contoh: https://example.com')
      return
    }
    setLoading(true)
    setError(null)
    const outcome = await fetchUrl(url)
    setLoading(false)
    if (!outcome.ok || !outcome.html) {
      setError(outcome.error ?? 'Gagal mengambil halaman.')
      return
    }
    setFetchVia(outcome.via === 'direct' ? 'diambil langsung dari situs' : 'diambil lewat proxy publik allorigins (situs memblokir CORS)')
    runAudit(outcome.html, url.trim())
  }

  const handleHtmlAudit = () => {
    if (!htmlText.trim()) {
      setError('Tempel dulu source HTML-nya di kotak di atas.')
      return
    }
    runAudit(htmlText, 'HTML yang ditempel')
  }

  const handleDemo = (site: DemoSite) => {
    runAudit(site.html, `Demo: ${site.name}`)
  }

  // Deep link: ?demo=good|mediocre|terrible runs that demo audit on load,
  // so a shared link (or a demo video) shows a full result immediately.
  useEffect(() => {
    const demoId = new URLSearchParams(window.location.search).get('demo')
    const site = DEMO_SITES.find((s) => s.id === demoId)
    if (site) runAudit(site.html, `Demo: ${site.name}`)
    // Run once on mount by design.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const escapePlan = useMemo(() => {
    if (!result) return []
    return [...result.findings].sort(
      (a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity],
    )
  }, [result])

  const copyEscapePlan = async () => {
    if (!result) return
    const lines = [
      `Escape Plan — Haunted Audit (skor ${result.score}/100, ${sourceLabel})`,
      '',
      ...escapePlan.map(
        (f, i) => `${i + 1}. [${SEVERITY_LABEL[f.severity]}] ${f.title} — ${f.fix}`,
      ),
    ]
    try {
      await navigator.clipboard.writeText(lines.join('\n'))
      setCopied(true)
    } catch {
      setCopied(false)
      setError('Gagal menyalin ke clipboard di browser ini. Blokir dulu teksnya secara manual.')
    }
  }

  const selectedRoomData = result?.rooms.find((r) => r.id === selectedRoom) ?? null

  return (
    <div className="app">
      <header className="site-header">
        <svg className="logo" viewBox="0 0 64 64" role="img" aria-label="Logo Haunted Audit — hantu kecil">
          <rect width="64" height="64" rx="14" fill="#17142a" />
          <path d="M32 8c-11 0-18 8.5-18 20v24l6-5 6 5 6-5 6 5 6-5 6 5V28C50 16.5 43 8 32 8z" fill="#f4f4ff" />
          <circle cx="25" cy="28" r="3.4" fill="#0a0a12" />
          <circle cx="39" cy="28" r="3.4" fill="#0a0a12" />
          <ellipse cx="32" cy="40" rx="4" ry="5.4" fill="#0a0a12" />
        </svg>
        <div>
          <h1>Haunted <span>Audit</span></h1>
          <p className="tagline">Audit SEO &amp; kesehatan website — di dalam rumah berhantu.</p>
        </div>
      </header>

      <section className="hero" aria-label="Tentang Haunted Audit">
        <span className="badge">Kiroween 2026 — Costume Contest</span>
        <h2>Tempel URL. Temukan hantunya. Kabur dengan rencana.</h2>
        <p>
          <strong>Apa:</strong> alat audit kesehatan website dan SEO yang tampil sebagai
          rumah berhantu — setiap masalah adalah hantu di ruangannya.
        </p>
        <p>
          <strong>Untuk siapa:</strong> pemilik website, kreator, dan siapa pun yang
          ingin tahu kenapa halamannya sepi pengunjung.
        </p>
        <p>
          <strong>Kenapa penting:</strong> judul hilang, meta description kosong, dan
          gambar tanpa alt membuat Google dan pengunjung pergi — Haunted Audit
          menunjukkan masalahnya dan cara memperbaikinya, tanpa login dan tanpa biaya.
        </p>
      </section>

      <section className="panel" aria-label="Masukkan audit">
        <h2>Audit halamanmu</h2>
        <div className="tabs" role="tablist" aria-label="Mode audit">
          <button className="tab" role="tab" aria-selected={mode === 'url'} onClick={() => setMode('url')}>
            Tempel URL
          </button>
          <button className="tab" role="tab" aria-selected={mode === 'html'} onClick={() => setMode('html')}>
            Tempel HTML
          </button>
          <button className="tab" role="tab" aria-selected={mode === 'demo'} onClick={() => setMode('demo')}>
            Coba demo
          </button>
        </div>

        {mode === 'url' && (
          <div className="field">
            <label htmlFor="url-input">Alamat website</label>
            <input
              id="url-input"
              type="url"
              placeholder="https://example.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleUrlAudit()}
            />
            <p className="hint">
              Kami coba ambil langsung dari situsnya. Kalau situsnya memblokir,
              kami coba lewat proxy publik allorigins. Kalau dua-duanya gagal,
              kami bilang jujur — dan kamu bisa pakai mode Tempel HTML.
            </p>
            <button className="btn" onClick={handleUrlAudit} disabled={loading}>
              {loading ? 'Mengambil halaman…' : 'Mulai audit'}
            </button>
          </div>
        )}

        {mode === 'html' && (
          <div className="field">
            <label htmlFor="html-input">Source HTML</label>
            <textarea
              id="html-input"
              placeholder="<!DOCTYPE html> … tempel source HTML halamanmu di sini …"
              value={htmlText}
              onChange={(e) => setHtmlText(e.target.value)}
            />
            <p className="hint">
              Cara mengambil source: buka halaman di browser, tekan Ctrl+U
              (atau Cmd+U), salin semuanya, tempel di sini. Tidak ada data yang
              dikirim ke mana-mana — audit berjalan di browsermu.
            </p>
            <button className="btn" onClick={handleHtmlAudit}>
              Audit HTML ini
            </button>
          </div>
        )}

        {mode === 'demo' && (
          <div>
            <p style={{ marginTop: 0, color: 'var(--muted)' }}>
              Satu klik, langsung audit — tanpa mengetik apa-apa. Tiga situs contoh
              dengan tingkat kesehatan yang berbeda.
            </p>
            <div className="demo-grid">
              {DEMO_SITES.map((site) => (
                <button key={site.id} className="demo-card" onClick={() => handleDemo(site)}>
                  <strong>{site.name}</strong>
                  <span>{site.tagline}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {error && (
          <div className="error" role="alert">
            {error}
          </div>
        )}
        {fetchVia && <p className="fetch-note">Halaman {fetchVia}.</p>}
      </section>

      {result && (
        <div ref={resultRef}>
          <section className="score-panel" aria-label="Hasil audit">
            <div className={`score-ring ${scoreClass(result.score)}`} aria-label={`Skor ${result.score} dari 100`}>
              <b>{result.score}</b>
              <span>/ 100</span>
            </div>
            <div className="score-text">
              <h2>{result.grade}</h2>
              <p>{result.gradeLabel}</p>
              <p>
                Diaudit: <strong style={{ color: 'var(--ink)' }}>{sourceLabel}</strong> —{' '}
                {result.findings.length} hantu ditemukan di {result.rooms.filter((r) => r.haunted).length} dari 6 ruangan.
              </p>
              <div className="stat-chips">
                <span className="chip"><b>{result.stats.wordCount}</b> kata</span>
                <span className="chip"><b>{result.stats.imageCount}</b> gambar ({result.stats.imagesWithoutAlt} tanpa alt)</span>
                <span className="chip"><b>{result.stats.linkCount}</b> tautan</span>
                <span className="chip"><b>{result.stats.sizeKb}</b> KB HTML</span>
              </div>
            </div>
          </section>

          <section className={`house-wrap ${flashlight ? '' : 'flashlight-off'}`} aria-label="Peta rumah berhantu">
            <div
              className="house"
              onPointerMove={(e) => {
                if (!flashlight) return
                const rect = e.currentTarget.getBoundingClientRect()
                setLight({
                  x: ((e.clientX - rect.left) / rect.width) * 100,
                  y: ((e.clientY - rect.top) / rect.height) * 100,
                })
              }}
            >
              <div className="house-toolbar">
                <button className="btn-ghost" onClick={() => setFlashlight((v) => !v)}>
                  {flashlight ? 'Matikan senter' : 'Nyalakan senter'}
                </button>
              </div>
              <h2>Rumah Berhantu</h2>
              <p className="sub">
                Senter mengikuti kursormu. Ruangan yang gelap dan ramai hantu adalah
                ruangan yang bermasalah — klik ruangan untuk melihat hantunya.
              </p>
              <div className="rooms">
                {result.rooms.map((room) => (
                  <button
                    key={room.id}
                    className={`room ${selectedRoom === room.id ? 'selected' : ''}`}
                    onClick={() => setSelectedRoom(room.id)}
                    aria-pressed={selectedRoom === room.id}
                  >
                    <div className="room-head">
                      <h3>{room.name}</h3>
                      <span className={`room-status ${room.haunted ? 'haunted' : 'clean'}`}>
                        {room.haunted ? `${room.findings.length} hantu` : 'Bersih'}
                      </span>
                    </div>
                    <p className="room-tag">{room.tagline}</p>
                    {room.haunted ? (
                      <span className="ghost-list">
                        <Ghost severity={room.findings[0].severity} size={40} label={`Hantu di ${room.name}`} />
                        <span className="ghost-name">
                          {room.findings.map((f) => f.ghostName).join(', ')}
                        </span>
                      </span>
                    ) : (
                      <span className="unlit">Tidak ada hantu di sini. Tenang dan rapi.</span>
                    )}
                  </button>
                ))}
              </div>
              <div
                className="flashlight-overlay"
                style={{ '--lx': `${light.x}%`, '--ly': `${light.y}%` } as CSSProperties}
                aria-hidden="true"
              />
            </div>
          </section>

          <section className="panel findings" aria-label="Detail ruangan" style={{ marginTop: 24 }}>
            {selectedRoomData && (
              <>
                <h2>{selectedRoomData.name}</h2>
                <p className="sub">{selectedRoomData.tagline}</p>
                {selectedRoomData.findings.length === 0 ? (
                  <p className="empty-state">
                    Ruangan ini bersih — tidak ada hantu, tidak ada yang perlu diperbaiki di sini.
                  </p>
                ) : (
                  selectedRoomData.findings.map((f) => (
                    <article key={f.id} className={`finding ${f.severity}`}>
                      <header>
                        <Ghost severity={f.severity} size={44} label={f.ghostName} />
                        <div>
                          <h3>{f.title}</h3>
                          <span className={`sev ${f.severity}`}>{SEVERITY_LABEL[f.severity]}</span>{' '}
                          <span style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>{f.ghostName}</span>
                        </div>
                      </header>
                      <p className="ghost-line">“{f.ghostLine}”</p>
                      <div className="evidence">{f.evidence}</div>
                      <p className="fix"><strong>Perbaiki:</strong> {f.fix}</p>
                    </article>
                  ))
                )}
              </>
            )}
          </section>

          <section className="panel" aria-label="Escape Plan">
            <h2>Escape Plan — daftar perbaikanmu</h2>
            <p style={{ color: 'var(--muted)', marginTop: 0 }}>
              Diurutkan dari yang paling penting. Centang setelah diperbaiki, lalu
              salin dan tempel ke catatanmu.
            </p>
            {escapePlan.length === 0 ? (
              <p className="empty-state">Tidak ada yang perlu diperbaiki. Kamu sudah bebas — nikmati rumahmu.</p>
            ) : (
              <>
                <ul className="escape-list">
                  {escapePlan.map((f) => (
                    <li key={f.id}>
                      <input
                        type="checkbox"
                        checked={checked.has(f.id)}
                        onChange={() => {
                          setChecked((prev) => {
                            const next = new Set(prev)
                            if (next.has(f.id)) next.delete(f.id)
                            else next.add(f.id)
                            return next
                          })
                        }}
                        aria-label={`Tandai selesai: ${f.title}`}
                      />
                      <span className={`prio ${f.severity}`}>{SEVERITY_LABEL[f.severity]}</span>
                      <span className={checked.has(f.id) ? 'done' : ''}>
                        <strong>{f.title}.</strong> {f.fix}
                      </span>
                    </li>
                  ))}
                </ul>
                <button className="btn" onClick={copyEscapePlan}>
                  {copied ? 'Escape Plan disalin!' : 'Salin Escape Plan'}
                </button>
                {copied && <p className="copy-note">Tersalin ke clipboard.</p>}
              </>
            )}
          </section>
        </div>
      )}

      <footer className="site-footer">
        <p>
          Haunted Audit — dibuat untuk <strong>Kiroween 2026</strong> (Costume Contest)
          di Devpost. Semua audit berjalan di browsermu; tidak ada data yang dikirim
          ke server kami — karena memang tidak ada server.
        </p>
        <p>
          Dibangun dengan Vite + React + TypeScript, mengikuti spec di{' '}
          <code>/.kiro/specs/haunted-audit/</code>. Lisensi MIT.
        </p>
      </footer>
    </div>
  )
}
