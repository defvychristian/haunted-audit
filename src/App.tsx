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
import RoomIcon from './components/RoomIcon'

type Mode = 'url' | 'html' | 'demo'

const SEVERITY_LABEL: Record<Finding['severity'], string> = {
  critical: 'Critical',
  warning: 'Warning',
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

/** Haunted-house silhouette for the hero — pure inline SVG, no assets. */
function HeroArt() {
  return (
    <svg className="hero-art" viewBox="0 0 320 220" role="img" aria-label="A haunted house under a full moon">
      <defs>
        <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff6c9" stopOpacity="0.9" />
          <stop offset="55%" stopColor="#ffe98a" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#ffe98a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="skyFade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1b1740" />
          <stop offset="100%" stopColor="#0a0a12" />
        </linearGradient>
      </defs>
      <rect width="320" height="220" fill="url(#skyFade)" rx="14" />
      <circle cx="248" cy="52" r="58" fill="url(#moonGlow)" />
      <circle cx="248" cy="52" r="30" fill="#ffe98a" />
      <circle cx="238" cy="44" r="6" fill="#f2d76b" />
      <circle cx="258" cy="60" r="4" fill="#f2d76b" />
      <circle cx="40" cy="36" r="1.6" fill="#f2f0ff" />
      <circle cx="90" cy="22" r="1.4" fill="#f2f0ff" />
      <circle cx="150" cy="44" r="1.6" fill="#f2f0ff" />
      <circle cx="196" cy="20" r="1.3" fill="#f2f0ff" />
      <circle cx="300" cy="120" r="1.5" fill="#f2f0ff" />
      {/* ground + house */}
      <path d="M0 196 H320 V220 H0 Z" fill="#07070d" />
      <g fill="#14112a" stroke="#2e2a4d" strokeWidth="2">
        <path d="M52 196 V118 L104 84 L156 118 V196 Z" />
        <path d="M150 196 V132 L196 100 L242 132 V196 Z" />
        <rect x="196" y="66" width="14" height="34" />
        <path d="M42 122 L104 82 L166 122 L156 122 L104 92 L62 122 Z" />
        <path d="M142 136 L196 98 L250 136 L240 136 L196 108 L152 136 Z" />
      </g>
      {/* lit windows */}
      <g fill="#a6ff00">
        <rect x="70" y="132" width="16" height="20" rx="2" />
        <rect x="104" y="132" width="16" height="20" rx="2" />
        <rect x="168" y="146" width="14" height="18" rx="2" />
        <rect x="204" y="146" width="14" height="18" rx="2" />
      </g>
      <g stroke="#a6ff00" strokeWidth="2">
        <line x1="78" y1="132" x2="78" y2="152" />
        <line x1="70" y1="142" x2="86" y2="142" />
        <line x1="112" y1="132" x2="112" y2="152" />
        <line x1="104" y1="142" x2="120" y2="142" />
      </g>
      {/* door */}
      <path d="M92 196 v-26 a12 12 0 0 1 24 0 v26 Z" fill="#0a0a12" stroke="#2e2a4d" strokeWidth="2" />
      {/* crooked fence */}
      <g stroke="#2e2a4d" strokeWidth="3" strokeLinecap="round">
        <line x1="8" y1="196" x2="8" y2="182" />
        <line x1="24" y1="196" x2="26" y2="180" />
        <line x1="40" y1="196" x2="40" y2="183" />
        <line x1="4" y1="188" x2="44" y2="186" />
        <line x1="276" y1="196" x2="278" y2="181" />
        <line x1="294" y1="196" x2="292" y2="182" />
        <line x1="310" y1="196" x2="312" y2="183" />
        <line x1="272" y1="187" x2="316" y2="186" />
      </g>
      {/* floating ghosts */}
      <g className="hero-ghost" fill="#f4f4ff">
        <path d="M268 92 c-7 0-11 5.4-11 12.6 V120 l3.7-3 3.7 3 3.7-3 3.7 3 3.7-3 3.7 3 v-15.4 C279 97.4 275 92 268 92z" />
        <circle cx="264" cy="105" r="2" fill="#0a0a12" />
        <circle cx="272" cy="105" r="2" fill="#0a0a12" />
      </g>
      <g className="hero-ghost hero-ghost-2" fill="#f4f4ff" opacity="0.85">
        <path d="M28 76 c-6 0-10 4.8-10 11.2 V101 l3.3-2.7 3.3 2.7 3.4-2.7 3.3 2.7 3.4-2.7 V87.2 C38 80.8 34 76 28 76z" />
        <circle cx="24.5" cy="87" r="1.8" fill="#0a0a12" />
        <circle cx="31.5" cy="87" r="1.8" fill="#0a0a12" />
      </g>
    </svg>
  )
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
      setError('Write the URL first, e.g. https://example.com')
      return
    }
    setLoading(true)
    setError(null)
    const outcome = await fetchUrl(url)
    setLoading(false)
    if (!outcome.ok || !outcome.html) {
      setError(outcome.error ?? 'Could not fetch the page.')
      return
    }
    setFetchVia(outcome.via === 'direct' ? 'fetched directly from the site' : 'fetched via the public allorigins proxy (the site blocks CORS)')
    runAudit(outcome.html, url.trim())
  }

  const handleHtmlAudit = () => {
    if (!htmlText.trim()) {
      setError('Paste the HTML source into the box above first.')
      return
    }
    runAudit(htmlText, 'Pasted HTML')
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
      `Escape Plan — Haunted Audit (score ${result.score}/100, ${sourceLabel})`,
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
      setError('Could not copy to the clipboard in this browser. Select the text manually instead.')
    }
  }

  const selectedRoomData = result?.rooms.find((r) => r.id === selectedRoom) ?? null

  return (
    <div className="app">
      <header className="site-header">
        <svg className="logo" viewBox="0 0 64 64" role="img" aria-label="Haunted Audit logo — a small ghost">
          <rect width="64" height="64" rx="14" fill="#17142a" />
          <path d="M32 8c-11 0-18 8.5-18 20v24l6-5 6 5 6-5 6 5 6-5 6 5V28C50 16.5 43 8 32 8z" fill="#f4f4ff" />
          <circle cx="25" cy="28" r="3.4" fill="#0a0a12" />
          <circle cx="39" cy="28" r="3.4" fill="#0a0a12" />
          <ellipse cx="32" cy="40" rx="4" ry="5.4" fill="#0a0a12" />
        </svg>
        <div>
          <h1>Haunted <span>Audit</span></h1>
          <p className="tagline">Website health &amp; SEO audit — inside a haunted house.</p>
        </div>
      </header>

      <section className="hero" aria-label="About Haunted Audit">
        <div className="hero-copy">
          <span className="badge">Kiroween 2026 — Costume Contest</span>
          <h2>Find out why your website gets no visitors.</h2>
          <p>
            <strong>Paste a URL</strong> — Haunted Audit checks your page’s SEO
            health in seconds, free, with no login. Every problem shows up as
            a ghost in its room, with the fix for each one.
          </p>
          <p>
            <strong>Who it’s for:</strong> site owners, creators, and anyone wondering
            why their pages get no visitors.
          </p>
          <p>
            <strong>Why it matters:</strong> a missing title, an empty meta
            description, and images without alt text drive Google and visitors
            away — Haunted Audit shows the problems and how to fix them, with
            no login and no cost.
          </p>
        </div>
        <HeroArt />
      </section>

      <section className="panel" aria-label="Audit input">
        <h2>Audit your page</h2>
        <div className="tabs" role="tablist" aria-label="Audit mode">
          <button className="tab" role="tab" aria-selected={mode === 'url'} onClick={() => setMode('url')}>
            Paste URL
          </button>
          <button className="tab" role="tab" aria-selected={mode === 'html'} onClick={() => setMode('html')}>
            Paste HTML
          </button>
          <button className="tab" role="tab" aria-selected={mode === 'demo'} onClick={() => setMode('demo')}>
            Try a demo
          </button>
        </div>

        {mode === 'url' && (
          <div className="field">
            <label htmlFor="url-input">Website address</label>
            <input
              id="url-input"
              type="url"
              placeholder="https://example.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleUrlAudit()}
            />
            <p className="hint">
              We try fetching directly from the site first. If the site blocks
              that, we try the public allorigins proxy. If both fail, we say so
              honestly — and you can use Paste HTML mode instead.
            </p>
            <button className="btn" onClick={handleUrlAudit} disabled={loading}>
              {loading ? 'Fetching page…' : 'Start audit'}
            </button>
          </div>
        )}

        {mode === 'html' && (
          <div className="field">
            <label htmlFor="html-input">HTML source</label>
            <textarea
              id="html-input"
              placeholder="<!DOCTYPE html> … paste the page’s HTML source here …"
              value={htmlText}
              onChange={(e) => setHtmlText(e.target.value)}
            />
            <p className="hint">
              How to get the source: open the page in your browser, press Ctrl+U
              (or Cmd+U), copy everything, and paste it here. No data is sent
              anywhere — the audit runs in your browser.
            </p>
            <button className="btn" onClick={handleHtmlAudit}>
              Audit this HTML
            </button>
          </div>
        )}

        {mode === 'demo' && (
          <div>
            <p style={{ marginTop: 0, color: 'var(--muted)' }}>
              One click, instant audit — no typing. Three example sites with
              very different health levels.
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
        {fetchVia && <p className="fetch-note">Page {fetchVia}.</p>}
      </section>

      {result && (
        <div ref={resultRef}>
          <section className="score-panel" aria-label="Audit result">
            <div className={`score-ring ${scoreClass(result.score)}`} aria-label={`Score ${result.score} out of 100`}>
              <b>{result.score}</b>
              <span>/ 100</span>
            </div>
            <div className="score-text">
              <h2>{result.grade}</h2>
              <p>{result.gradeLabel}</p>
              <p>
                Audited: <strong style={{ color: 'var(--ink)' }}>{sourceLabel}</strong> —{' '}
                {result.findings.length} ghosts found in {result.rooms.filter((r) => r.haunted).length} of 6 rooms.
              </p>
              <div className="stat-chips">
                <span className="chip"><b>{result.stats.wordCount}</b> words</span>
                <span className="chip"><b>{result.stats.imageCount}</b> images ({result.stats.imagesWithoutAlt} without alt)</span>
                <span className="chip"><b>{result.stats.linkCount}</b> links</span>
                <span className="chip"><b>{result.stats.sizeKb}</b> KB HTML</span>
              </div>
            </div>
          </section>

          <section className={`house-wrap ${flashlight ? '' : 'flashlight-off'}`} aria-label="Haunted house map">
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
                  {flashlight ? 'Turn flashlight off' : 'Turn flashlight on'}
                </button>
              </div>
              <h2>The Haunted House</h2>
              <p className="sub">
                The flashlight follows your cursor. Dark rooms crowded with
                ghosts are the rooms with problems — click a room to see its ghosts.
              </p>
              <div className="rooms">
                {result.rooms.map((room) => (
                  <button
                    key={room.id}
                    className={`room ${selectedRoom === room.id ? 'selected' : ''} ${room.haunted ? 'haunted' : 'clean'}`}
                    onClick={() => setSelectedRoom(room.id)}
                    aria-pressed={selectedRoom === room.id}
                  >
                    <div className="room-head">
                      <span className="room-icon">
                        <RoomIcon room={room.id} size={30} />
                      </span>
                      <h3>{room.name}</h3>
                      <span className={`room-status ${room.haunted ? 'haunted' : 'clean'}`}>
                        {room.haunted ? `${room.findings.length} ghost${room.findings.length === 1 ? '' : 's'}` : 'Clean'}
                      </span>
                    </div>
                    <p className="room-tag">{room.tagline}</p>
                    {room.haunted ? (
                      <span className="ghost-list">
                        <Ghost severity={room.findings[0].severity} size={40} label={`Ghost in ${room.name}`} />
                        <span className="ghost-name">
                          {room.findings.map((f) => f.ghostName).join(', ')}
                        </span>
                      </span>
                    ) : (
                      <span className="unlit">No ghosts here. Quiet and tidy.</span>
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

          <section className="panel findings" aria-label="Room detail" style={{ marginTop: 24 }}>
            {selectedRoomData && (
              <>
                <h2>{selectedRoomData.name}</h2>
                <p className="sub">{selectedRoomData.tagline}</p>
                {selectedRoomData.findings.length === 0 ? (
                  <p className="empty-state">
                    This room is clean — no ghosts, nothing to fix here.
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
                      <p className="fix"><strong>Fix:</strong> {f.fix}</p>
                    </article>
                  ))
                )}
              </>
            )}
          </section>

          <section className="panel" aria-label="Escape Plan">
            <h2>Escape Plan — your fix list</h2>
            <p style={{ color: 'var(--muted)', marginTop: 0 }}>
              Sorted by importance. Tick each one off as you fix it, then
              copy the list into your notes.
            </p>
            {escapePlan.length === 0 ? (
              <p className="empty-state">Nothing to fix. You’re free — enjoy your house.</p>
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
                        aria-label={`Mark done: ${f.title}`}
                      />
                      <span className={`prio ${f.severity}`}>{SEVERITY_LABEL[f.severity]}</span>
                      <span className={checked.has(f.id) ? 'done' : ''}>
                        <strong>{f.title}.</strong> {f.fix}
                      </span>
                    </li>
                  ))}
                </ul>
                <button className="btn" onClick={copyEscapePlan}>
                  {copied ? 'Escape Plan copied!' : 'Copy Escape Plan'}
                </button>
                {copied && <p className="copy-note">Copied to clipboard.</p>}
              </>
            )}
          </section>
        </div>
      )}

      <footer className="site-footer">
        <p>
          Haunted Audit — built for <strong>Kiroween 2026</strong> (Costume Contest)
          on Devpost. Every audit runs in your browser; no data is sent to
          our servers — because there are no servers.
        </p>
        <p>
          Built with Vite + React + TypeScript, following the spec in{' '}
          <code>/.kiro/specs/haunted-audit/</code>. MIT License.
        </p>
      </footer>
    </div>
  )
}
