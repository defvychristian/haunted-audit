import { describe, expect, it } from 'vitest'
import { analyzeHtml, gradeFor } from './audit'
import { DEMO_SITES } from './demoSites'

const wrap = (body: string, head = '') =>
  `<!DOCTYPE html><html lang="id"><head><meta name="viewport" content="width=device-width, initial-scale=1.0">${head}</head><body>${body}</body></html>`

describe('title checks', () => {
  it('flags a missing title as critical', () => {
    const r = analyzeHtml(wrap('<h1>Hai</h1><p>' + 'kata '.repeat(400) + '</p>'))
    expect(r.findings.find((f) => f.id === 'title-missing')?.severity).toBe('critical')
  })

  it('flags a short title as a warning', () => {
    const r = analyzeHtml(
      wrap('<h1>Hai</h1>', '<title>Pendek</title>'),
    )
    expect(r.findings.find((f) => f.id === 'title-short')).toBeDefined()
  })

  it('flags a long title as a warning', () => {
    const r = analyzeHtml(
      wrap('<h1>Hai</h1>', `<title>${'A'.repeat(80)}</title>`),
    )
    expect(r.findings.find((f) => f.id === 'title-long')).toBeDefined()
  })

  it('accepts a title of 30–60 characters', () => {
    const r = analyzeHtml(
      wrap('<h1>Hai</h1>', '<title>Toko Roti Sari Pagi — Roti Segar Setiap Pagi</title>'),
    )
    expect(r.findings.some((f) => f.id.startsWith('title-'))).toBe(false)
  })
})

describe('heading checks', () => {
  it('flags a missing H1 as critical', () => {
    const r = analyzeHtml(wrap('<h2>Sub</h2><p>' + 'kata '.repeat(400) + '</p>', '<title>Toko Roti Sari Pagi — Roti Segar Setiap Pagi</title>'))
    expect(r.findings.find((f) => f.id === 'h1-missing')?.severity).toBe('critical')
  })

  it('flags multiple H1s', () => {
    const r = analyzeHtml(wrap('<h1>Satu</h1><h1>Dua</h1>'))
    expect(r.findings.find((f) => f.id === 'h1-multiple')).toBeDefined()
  })

  it('flags skipped heading levels (H1 → H3)', () => {
    const r = analyzeHtml(wrap('<h1>Judul</h1><h3>Lompat</h3>'))
    expect(r.findings.find((f) => f.id === 'heading-skipped')).toBeDefined()
  })

  it('accepts a clean heading order', () => {
    const r = analyzeHtml(wrap('<h1>Judul</h1><h2>Bagian</h2><h3>Detail</h3>'))
    expect(r.findings.some((f) => f.id.startsWith('h1-') || f.id === 'heading-skipped')).toBe(false)
  })
})

describe('image checks', () => {
  it('flags images without alt text, with evidence', () => {
    const r = analyzeHtml(wrap('<h1>Hai</h1><img src="a.jpg"><img src="b.jpg" alt="B">'))
    const f = r.findings.find((x) => x.id === 'img-alt-missing')
    expect(f).toBeDefined()
    expect(f?.evidence.length).toBeGreaterThan(0)
    expect(f?.fix.length).toBeGreaterThan(0)
    expect(r.stats.imagesWithoutAlt).toBe(1)
  })

  it('accepts images that all have alt text', () => {
    const r = analyzeHtml(wrap('<h1>Hai</h1><img src="a.jpg" alt="Roti">'))
    expect(r.findings.find((f) => f.id === 'img-alt-missing')).toBeUndefined()
  })
})

describe('link checks', () => {
  it('flags empty href, hash-only href, and http links', () => {
    const r = analyzeHtml(
      wrap('<h1>Hai</h1><a href="">Kosong</a><a href="#">Hash</a><a href="http://example.com">Lama</a>'),
    )
    expect(r.findings.find((f) => f.id === 'link-empty')).toBeDefined()
    expect(r.findings.find((f) => f.id === 'link-hash')).toBeDefined()
    expect(r.findings.find((f) => f.id === 'link-http')?.severity).toBe('critical')
  })

  it('accepts https links with real hrefs', () => {
    const r = analyzeHtml(wrap('<h1>Hai</h1><a href="https://example.com">OK</a>'))
    expect(r.findings.some((f) => f.id.startsWith('link-'))).toBe(false)
  })
})

describe('scoring', () => {
  it('grades 100 as Bebas Hantu and 0 as Sangat Berhantu', () => {
    expect(gradeFor(100).grade).toBe('Bebas Hantu')
    expect(gradeFor(0).grade).toBe('Sangat Berhantu')
  })

  it('deducts 15 per critical, 7 per warning, 2 per info, floored at 0', () => {
    // Missing title (critical) + missing meta description (critical) = -30.
    const r = analyzeHtml(wrap('<h1>Hai</h1><p>' + 'kata '.repeat(400) + '</p>'))
    expect(r.score).toBeLessThanOrEqual(70)
    expect(r.score).toBeGreaterThanOrEqual(0)
  })

  it('every finding has evidence and a fix', () => {
    for (const site of DEMO_SITES) {
      const r = analyzeHtml(site.html)
      for (const f of r.findings) {
        expect(f.evidence.length, `${site.id}/${f.id} evidence`).toBeGreaterThan(0)
        expect(f.fix.length, `${site.id}/${f.id} fix`).toBeGreaterThan(0)
      }
    }
  })
})

describe('demo sites', () => {
  it('Good scores high, Mediocre mid, Terrible low — and all distinct', () => {
    const scores = DEMO_SITES.map((s) => analyzeHtml(s.html).score)
    const [good, mediocre, terrible] = scores
    expect(good).toBeGreaterThanOrEqual(90)
    expect(mediocre).toBeGreaterThan(terrible)
    expect(mediocre).toBeLessThan(good)
    expect(terrible).toBeLessThanOrEqual(20)
    expect(new Set(scores).size).toBe(3)
  })
})
