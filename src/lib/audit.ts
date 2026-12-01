// Haunted Audit — audit engine.
// Pure function: HTML string in, structured result out.
// No DOM, no network, no I/O — runs in the browser and in Node (Vitest).
// HTML is parsed with regular expressions on purpose, so the same code is
// testable outside a browser.

export type RoomId = 'title' | 'meta' | 'content' | 'images' | 'links' | 'security'
export type Severity = 'critical' | 'warning' | 'info'

export interface Finding {
  id: string
  room: RoomId
  ghostName: string
  ghostLine: string
  severity: Severity
  title: string
  evidence: string
  fix: string
}

export interface RoomSummary {
  id: RoomId
  name: string
  tagline: string
  haunted: boolean
  findings: Finding[]
}

export interface AuditStats {
  wordCount: number
  imageCount: number
  imagesWithoutAlt: number
  linkCount: number
  sizeKb: number
  headingCount: number
}

export interface AuditResult {
  score: number
  grade: string
  gradeLabel: string
  findings: Finding[]
  rooms: RoomSummary[]
  stats: AuditStats
}

export const ROOMS: { id: RoomId; name: string; tagline: string }[] = [
  { id: 'title', name: 'Title Room', tagline: 'Where the page’s name hangs.' },
  { id: 'meta', name: 'Meta Room', tagline: 'The page’s calling card for search engines.' },
  { id: 'content', name: 'Content Room', tagline: 'Walls of words and heading stairs.' },
  { id: 'images', name: 'Image Room', tagline: 'Portraits that need names.' },
  { id: 'links', name: 'Link Room', tagline: 'Doors to other pages.' },
  { id: 'security', name: 'Security Room', tagline: 'Locks, language, and the house foundation.' },
]

const SEVERITY_COST: Record<Severity, number> = { critical: 15, warning: 7, info: 2 }

function getAttr(tag: string, name: string): string | null {
  const m = tag.match(new RegExp(`${name}\\s*=\\s*"([^"]*)"`, 'i'))
    || tag.match(new RegExp(`${name}\\s*=\\s*'([^']*)'`, 'i'))
    || tag.match(new RegExp(`${name}\\s*=\\s*([^\\s>]+)`, 'i'))
  return m ? m[1] : null
}

function snippet(text: string, max = 120): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  return clean.length > max ? clean.slice(0, max - 1) + '…' : clean
}

function decodeEntities(text: string): string {
  return text
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&nbsp;/gi, ' ')
}

function visibleText(html: string): string {
  return decodeEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' '),
  )
}

export function gradeFor(score: number): { grade: string; label: string } {
  if (score >= 90) return { grade: 'Ghost-Free', label: 'Your house is clean. No ghost dares to live here.' }
  if (score >= 70) return { grade: 'Slightly Haunted', label: 'A few small ghosts. Chase them out before guests arrive.' }
  if (score >= 40) return { grade: 'Haunted House', label: 'The ghosts have settled in. Time for a big clean-up.' }
  return { grade: 'Very Haunted', label: 'This house practically belongs to the ghosts. The Escape Plan below is your way out.' }
}

export function analyzeHtml(html: string): AuditResult {
  const findings: Finding[] = []
  const push = (f: Finding) => findings.push(f)

  const sizeKb = Math.round((new TextEncoder().encode(html).length / 1024) * 10) / 10
  const words = visibleText(html).split(/\s+/).filter(Boolean)
  const wordCount = words.length

  // ---- Title (Title Room) ----
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)
  const title = titleMatch ? decodeEntities(titleMatch[1]).trim() : ''
  if (!titleMatch || !title) {
    push({
      id: 'title-missing', room: 'title', ghostName: 'Tino the Nameless',
      ghostLine: 'A page with no title is like a house with no nameplate — Google and visitors are equally lost.',
      severity: 'critical', title: 'Missing title',
      evidence: 'No <title> tag found inside <head>.',
      fix: 'Add a <title> that describes the page, 30–60 characters, with the main keyword near the start.',
    })
  } else if (title.length < 30) {
    push({
      id: 'title-short', room: 'title', ghostName: 'Tito Too-Short',
      ghostLine: 'That’s all? Search engines need more clues than this.',
      severity: 'warning', title: `Title too short (${title.length} characters)`,
      evidence: `"${snippet(title, 80)}"`,
      fix: 'Lengthen the title to 30–60 characters. Include the main keyword and the brand name at the end.',
    })
  } else if (title.length > 60) {
    push({
      id: 'title-long', room: 'title', ghostName: 'Tania Too-Long',
      ghostLine: 'A title this long gets cut off in search results — the rest vanishes into the dark.',
      severity: 'warning', title: `Title too long (${title.length} characters)`,
      evidence: `"${snippet(title, 80)}"`,
      fix: 'Trim the title to at most 60 characters. Move less important words into the meta description.',
    })
  }

  // ---- Meta tags (Meta Room) ----
  const metaTags = [...html.matchAll(/<meta\b[^>]*>/gi)].map((m) => m[0])
  const metaByName = new Map<string, string>()
  const metaByProperty = new Map<string, string>()
  for (const tag of metaTags) {
    const name = getAttr(tag, 'name')
    const property = getAttr(tag, 'property')
    const content = getAttr(tag, 'content')
    if (name && content !== null) metaByName.set(name.toLowerCase(), content)
    if (property && content !== null) metaByProperty.set(property.toLowerCase(), content)
  }
  const description = metaByName.get('description')
  if (description === undefined) {
    push({
      id: 'meta-desc-missing', room: 'meta', ghostName: 'Mia the Missing Meta',
      ghostLine: 'Without a meta description, Google writes your page’s snippet — and Google is not a good writer.',
      severity: 'critical', title: 'Missing meta description',
      evidence: 'No <meta name="description"> found.',
      fix: 'Add <meta name="description" content="...">, 70–160 characters, summarising the page and inviting the click.',
    })
  } else if (description.length < 70) {
    push({
      id: 'meta-desc-short', room: 'meta', ghostName: 'Milo the Short Description',
      ghostLine: 'Your description is too short to convince anyone to click.',
      severity: 'warning', title: `Meta description too short (${description.length} characters)`,
      evidence: `"${snippet(description, 80)}"`,
      fix: 'Lengthen the meta description to 70–160 characters with a clear call to action.',
    })
  } else if (description.length > 160) {
    push({
      id: 'meta-desc-long', room: 'meta', ghostName: 'Mela the Long-Winded',
      ghostLine: 'A description this long gets cut off in search results.',
      severity: 'warning', title: `Meta description too long (${description.length} characters)`,
      evidence: `"${snippet(description, 80)}"`,
      fix: 'Trim the meta description to at most 160 characters.',
    })
  }
  const ogChecks: { key: string; label: string }[] = [
    { key: 'og:title', label: 'og:title' },
    { key: 'og:description', label: 'og:description' },
    { key: 'og:image', label: 'og:image' },
  ]
  for (const og of ogChecks) {
    if (!metaByProperty.has(og.key)) {
      push({
        id: `og-${og.key.replace('og:', '')}-missing`, room: 'meta', ghostName: 'Ogi the Faceless',
        ghostLine: 'When your page is shared on social media, it shows up with no face — no image, no proper title.',
        severity: 'warning', title: `Missing Open Graph ${og.label}`,
        evidence: `No <meta property="${og.label}"> found.`,
        fix: `Add <meta property="${og.label}" content="..."> so the preview looks tidy when shared on social media.`,
      })
    }
  }
  const favicon = [...html.matchAll(/<link\b[^>]*>/gi)]
    .map((m) => m[0])
    .some((tag) => (getAttr(tag, 'rel') || '').toLowerCase().includes('icon'))
  if (!favicon) {
    push({
      id: 'favicon-missing', room: 'meta', ghostName: 'Fiko the Iconless',
      ghostLine: 'Your browser tab looks blank. Visitors can’t spot you among dozens of tabs.',
      severity: 'warning', title: 'Missing favicon',
      evidence: 'No <link rel="icon"> found.',
      fix: 'Add a favicon: <link rel="icon" href="/favicon.svg">.',
    })
  }

  // ---- Headings & content (Content Room) ----
  const headings = [...html.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)].map((m) => ({
    level: Number(m[1]),
    text: snippet(decodeEntities(m[2].replace(/<[^>]+>/g, ' ')), 60),
  }))
  const h1s = headings.filter((h) => h.level === 1)
  if (h1s.length === 0) {
    push({
      id: 'h1-missing', room: 'content', ghostName: 'Hana the Headless',
      ghostLine: 'A page with no H1 is like a house with no roof — nothing marks what this place is about.',
      severity: 'critical', title: 'Missing H1',
      evidence: 'No <h1> tag found on the page.',
      fix: 'Add a single <h1> that states the page’s main topic — like the title, but it may be more descriptive.',
    })
  } else if (h1s.length > 1) {
    push({
      id: 'h1-multiple', room: 'content', ghostName: 'Hilda the Many-Headed',
      ghostLine: `There are ${h1s.length} heads in this house and they’re all shouting to be the main one.`,
      severity: 'warning', title: `More than one H1 (${h1s.length} found)`,
      evidence: h1s.map((h) => `"${h.text}"`).join(', '),
      fix: 'Keep just one <h1>. Turn the extra H1s into <h2> to match the section hierarchy.',
    })
  }
  let skipped: { from: number; to: number } | null = null
  for (let i = 1; i < headings.length; i++) {
    if (headings[i].level > headings[i - 1].level + 1) {
      skipped = { from: headings[i - 1].level, to: headings[i].level }
      break
    }
  }
  if (skipped) {
    push({
      id: 'heading-skipped', room: 'content', ghostName: 'Saka the Stair-Skipper',
      ghostLine: `Your heading stairs jump straight from H${skipped.from} to H${skipped.to} — a step is missing.`,
      severity: 'warning', title: `Skipped heading level (H${skipped.from} → H${skipped.to})`,
      evidence: `Heading order: ${headings.map((h) => `H${h.level}`).join(' → ')}`,
      fix: 'Order headings without skipping: H1, then H2, then H3. Never jump from H1 to H3.',
    })
  }
  if (wordCount < 300) {
    push({
      id: 'content-thin', room: 'content', ghostName: 'Tipi the Thin',
      ghostLine: `Only ${wordCount} words here. Your content walls are paper-thin — there’s nothing to read.`,
      severity: 'warning', title: `Thin content (${wordCount} words)`,
      evidence: `Total visible words on the page: ${wordCount} (minimum threshold 300).`,
      fix: 'Add content that answers visitors’ questions: explanations, examples, and useful detail until you pass 300 words.',
    })
  }

  // ---- Images (Image Room) ----
  const imgs = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0])
  const imgsNoAlt = imgs.filter((tag) => {
    const alt = getAttr(tag, 'alt')
    return alt === null || alt.trim() === ''
  })
  if (imgsNoAlt.length > 0) {
    push({
      id: 'img-alt-missing', room: 'images', ghostName: 'Alto the Unseen',
      ghostLine: `${imgsNoAlt.length} of your ${imgs.length} images have no name. Screen readers and search engines can’t see them.`,
      severity: 'warning', title: `${imgsNoAlt.length} images without alt text`,
      evidence: imgsNoAlt.slice(0, 3).map((t) => snippet(t, 90)).join(' | '),
      fix: 'Add an alt attribute describing each image, e.g. alt="Freshly baked bread on a wooden table". For purely decorative images, use alt="" on purpose.',
    })
  }
  if (imgs.length === 0) {
    push({
      id: 'img-none', room: 'images', ghostName: 'Nola the Imageless',
      ghostLine: 'There isn’t a single image on this page. A house with no windows feels dark.',
      severity: 'info', title: 'No images at all',
      evidence: 'No <img> tag found on the page.',
      fix: 'Consider adding 1–2 relevant images with descriptive alt text.',
    })
  }

  // ---- Links (Link Room) ----
  const links = [...html.matchAll(/<a\b[^>]*>/gi)].map((m) => m[0])
  const hrefs = links.map((tag) => getAttr(tag, 'href'))
  const emptyLinks = hrefs.filter((h) => h === null || h.trim() === '')
  const hashLinks = hrefs.filter((h) => h !== null && h.trim() === '#')
  if (emptyLinks.length > 0) {
    push({
      id: 'link-empty', room: 'links', ghostName: 'Lulu the Dead-End',
      ghostLine: `${emptyLinks.length} of your doors lead nowhere — click them and nothing happens.`,
      severity: 'warning', title: `${emptyLinks.length} links with empty href`,
      evidence: `${emptyLinks.length} <a> tags without a valid href.`,
      fix: 'Fill href with the correct destination URL, or use a <button> instead of <a> when it’s an action, not navigation.',
    })
  }
  if (hashLinks.length > 0) {
    push({
      id: 'link-hash', room: 'links', ghostName: 'Hash the Hamster Wheel',
      ghostLine: `${hashLinks.length} of your links just point at "#" — doors spinning in place.`,
      severity: 'warning', title: `${hashLinks.length} links with href="#" only`,
      evidence: `${hashLinks.length} <a href="#"> tags found.`,
      fix: 'Replace href="#" with the real destination URL, or use a <button> for in-page actions.',
    })
  }
  if (links.length === 0) {
    push({
      id: 'link-none', room: 'links', ghostName: 'Nala the Doorless',
      ghostLine: 'There isn’t a single link. Your visitors are trapped in this room.',
      severity: 'info', title: 'No links at all',
      evidence: 'No <a> tag found on the page.',
      fix: 'Add links to related pages on your site and, where relevant, to trusted external sources.',
    })
  }

  // ---- Security / foundation (Security Room) ----
  const htmlTag = html.match(/<html\b[^>]*>/i)?.[0] ?? ''
  if (!getAttr(htmlTag, 'lang')) {
    push({
      id: 'lang-missing', room: 'security', ghostName: 'Lani the Languageless',
      ghostLine: 'Your page never says which language it speaks — screen readers have to guess how to read it.',
      severity: 'warning', title: 'Missing lang attribute on <html>',
      evidence: 'The <html> tag has no lang attribute.',
      fix: 'Add lang to the html tag, e.g. <html lang="en"> for English.',
    })
  }
  if (!metaByName.has('viewport')) {
    push({
      id: 'viewport-missing', room: 'security', ghostName: 'Vio the Narrow-Screen',
      ghostLine: 'Without a viewport meta tag, your page on a phone looks tiny, like it’s seen from the end of a hallway.',
      severity: 'warning', title: 'Missing meta viewport',
      evidence: 'No <meta name="viewport"> found.',
      fix: 'Add <meta name="viewport" content="width=device-width, initial-scale=1.0">.',
    })
  }
  const httpLinks = hrefs.filter((h) => h !== null && /^http:\/\//i.test(h.trim()))
  if (httpLinks.length > 0) {
    push({
      id: 'link-http', room: 'security', ghostName: 'Hepi the Unencrypted',
      ghostLine: `${httpLinks.length} of your links still use http:// — a letter without an envelope, anyone can peek inside.`,
      severity: 'critical', title: `${httpLinks.length} HTTP links (not HTTPS)`,
      evidence: httpLinks.slice(0, 3).join(', '),
      fix: 'Change every http:// link to https://. Make sure the destination site supports HTTPS.',
    })
  }
  if (sizeKb > 200) {
    push({
      id: 'size-heavy', room: 'security', ghostName: 'Bobi the Heavy',
      ghostLine: `Your HTML document is ${sizeKb} KB — this house’s foundation is too heavy, and the page loads slowly.`,
      severity: 'warning', title: `HTML too large (${sizeKb} KB)`,
      evidence: `Document size: ${sizeKb} KB (threshold 200 KB).`,
      fix: 'Shrink the HTML: remove unused markup and comments, and move heavy content into separate files.',
    })
  }

  // ---- Score ----
  const deduction = findings.reduce((sum, f) => sum + SEVERITY_COST[f.severity], 0)
  const score = Math.max(0, 100 - deduction)
  const { grade, label } = gradeFor(score)

  const rooms: RoomSummary[] = ROOMS.map((r) => {
    const roomFindings = findings.filter((f) => f.room === r.id)
    return { ...r, haunted: roomFindings.length > 0, findings: roomFindings }
  })

  return {
    score,
    grade,
    gradeLabel: label,
    findings,
    rooms,
    stats: {
      wordCount,
      imageCount: imgs.length,
      imagesWithoutAlt: imgsNoAlt.length,
      linkCount: links.length,
      sizeKb,
      headingCount: headings.length,
    },
  }
}
