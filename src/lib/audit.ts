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
  { id: 'title', name: 'Ruang Judul', tagline: 'Tempat nama halaman digantung.' },
  { id: 'meta', name: 'Ruang Meta', tagline: 'Kartu nama halaman untuk mesin pencari.' },
  { id: 'content', name: 'Ruang Konten', tagline: 'Dinding kata dan tangga heading.' },
  { id: 'images', name: 'Ruang Gambar', tagline: 'Potret-potret yang butuh nama.' },
  { id: 'links', name: 'Ruang Tautan', tagline: 'Pintu-pintu menuju halaman lain.' },
  { id: 'security', name: 'Ruang Keamanan', tagline: 'Kunci, bahasa, dan fondasi rumah.' },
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
  if (score >= 90) return { grade: 'Bebas Hantu', label: 'Rumahmu bersih. Tidak ada hantu yang berani tinggal.' }
  if (score >= 70) return { grade: 'Sedikit Berhantu', label: 'Ada beberapa hantu kecil. Usir mereka sebelum tamu datang.' }
  if (score >= 40) return { grade: 'Rumah Berhantu', label: 'Hantu sudah betah di sini. Saatnya bersih-bersih besar.' }
  return { grade: 'Sangat Berhantu', label: 'Rumah ini praktis milik hantu. Escape Plan di bawah adalah jalan keluarnya.' }
}

export function analyzeHtml(html: string): AuditResult {
  const findings: Finding[] = []
  const push = (f: Finding) => findings.push(f)

  const sizeKb = Math.round((new TextEncoder().encode(html).length / 1024) * 10) / 10
  const words = visibleText(html).split(/\s+/).filter(Boolean)
  const wordCount = words.length

  // ---- Title (Ruang Judul) ----
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)
  const title = titleMatch ? decodeEntities(titleMatch[1]).trim() : ''
  if (!titleMatch || !title) {
    push({
      id: 'title-missing', room: 'title', ghostName: 'Tino si Tanpa Nama',
      ghostLine: 'Halaman tanpa judul itu seperti rumah tanpa papan nama — Google dan pengunjung sama-sama bingung.',
      severity: 'critical', title: 'Title hilang',
      evidence: 'Tidak ditemukan tag <title> di dalam <head>.',
      fix: 'Tambahkan <title> yang menjelaskan isi halaman, 30–60 karakter, dengan kata kunci utama di awal.',
    })
  } else if (title.length < 30) {
    push({
      id: 'title-short', room: 'title', ghostName: 'Tito si Terlalu Pendek',
      ghostLine: 'Judulmu cuma segini? Mesin pencari butuh lebih banyak petunjuk.',
      severity: 'warning', title: `Title terlalu pendek (${title.length} karakter)`,
      evidence: `"${snippet(title, 80)}"`,
      fix: 'Perpanjang title menjadi 30–60 karakter. Sertakan kata kunci utama dan nama brand di akhir.',
    })
  } else if (title.length > 60) {
    push({
      id: 'title-long', room: 'title', ghostName: 'Tania si Terlalu Panjang',
      ghostLine: 'Judul sepanjang ini akan terpotong di hasil pencarian — sisanya hilang ditelan kegelapan.',
      severity: 'warning', title: `Title terlalu panjang (${title.length} karakter)`,
      evidence: `"${snippet(title, 80)}"`,
      fix: 'Pangkas title menjadi maksimal 60 karakter. Pindahkan kata yang kurang penting ke meta description.',
    })
  }

  // ---- Meta tags (Ruang Meta) ----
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
      id: 'meta-desc-missing', room: 'meta', ghostName: 'Mia si Meta Menghilang',
      ghostLine: 'Tanpa meta description, Google yang menulis cuplikan halamanmu — dan Google bukan penulis yang baik.',
      severity: 'critical', title: 'Meta description hilang',
      evidence: 'Tidak ditemukan <meta name="description">.',
      fix: 'Tambahkan <meta name="description" content="..."> sepanjang 70–160 karakter yang merangkum isi halaman dan mengundang klik.',
    })
  } else if (description.length < 70) {
    push({
      id: 'meta-desc-short', room: 'meta', ghostName: 'Milo si Deskripsi Pendek',
      ghostLine: 'Deskripsimu terlalu singkat untuk meyakinkan siapa pun mengklik.',
      severity: 'warning', title: `Meta description terlalu pendek (${description.length} karakter)`,
      evidence: `"${snippet(description, 80)}"`,
      fix: 'Perpanjang meta description menjadi 70–160 karakter dengan ajakan yang jelas.',
    })
  } else if (description.length > 160) {
    push({
      id: 'meta-desc-long', room: 'meta', ghostName: 'Mela si Deskripsi Panjang',
      ghostLine: 'Deskripsi sepanjang ini terpotong di hasil pencarian.',
      severity: 'warning', title: `Meta description terlalu panjang (${description.length} karakter)`,
      evidence: `"${snippet(description, 80)}"`,
      fix: 'Pangkas meta description menjadi maksimal 160 karakter.',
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
        id: `og-${og.key.replace('og:', '')}-missing`, room: 'meta', ghostName: 'Ogi si Tanpa Wajah',
        ghostLine: 'Saat halamanmu dibagikan ke media sosial, ia muncul tanpa wajah — tanpa gambar, tanpa judul yang benar.',
        severity: 'warning', title: `Open Graph ${og.label} hilang`,
        evidence: `Tidak ditemukan <meta property="${og.label}">.`,
        fix: `Tambahkan <meta property="${og.label}" content="..."> agar pratinjau saat dibagikan tampil rapi di media sosial.`,
      })
    }
  }
  const favicon = [...html.matchAll(/<link\b[^>]*>/gi)]
    .map((m) => m[0])
    .some((tag) => (getAttr(tag, 'rel') || '').toLowerCase().includes('icon'))
  if (!favicon) {
    push({
      id: 'favicon-missing', room: 'meta', ghostName: 'Fiko si Tanpa Ikon',
      ghostLine: 'Tab browsermu tampil polos. Pengunjung tidak bisa menemukanmu di antara puluhan tab.',
      severity: 'warning', title: 'Favicon hilang',
      evidence: 'Tidak ditemukan <link rel="icon">.',
      fix: 'Tambahkan favicon: <link rel="icon" href="/favicon.svg">.',
    })
  }

  // ---- Headings & content (Ruang Konten) ----
  const headings = [...html.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)].map((m) => ({
    level: Number(m[1]),
    text: snippet(decodeEntities(m[2].replace(/<[^>]+>/g, ' ')), 60),
  }))
  const h1s = headings.filter((h) => h.level === 1)
  if (h1s.length === 0) {
    push({
      id: 'h1-missing', room: 'content', ghostName: 'Hana si Tanpa Kepala',
      ghostLine: 'Halaman tanpa H1 itu seperti rumah tanpa atap — tidak ada yang menandai apa isi tempat ini.',
      severity: 'critical', title: 'H1 hilang',
      evidence: 'Tidak ditemukan tag <h1> di halaman.',
      fix: 'Tambahkan satu <h1> yang menjelaskan topik utama halaman, mirip judul tapi boleh lebih deskriptif.',
    })
  } else if (h1s.length > 1) {
    push({
      id: 'h1-multiple', room: 'content', ghostName: 'Hilda si Berkepala Banyak',
      ghostLine: `Ada ${h1s.length} kepala di rumah ini dan semuanya berteriak jadi yang utama.`,
      severity: 'warning', title: `H1 lebih dari satu (${h1s.length} ditemukan)`,
      evidence: h1s.map((h) => `"${h.text}"`).join(', '),
      fix: 'Sisakan satu <h1> saja. Ubah H1 tambahan menjadi <h2> sesuai hierarki bagian.',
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
      id: 'heading-skipped', room: 'content', ghostName: 'Saka si Lompat Tangga',
      ghostLine: `Tangga headingmu melompat dari H${skipped.from} langsung ke H${skipped.to} — ada anak tangga yang hilang.`,
      severity: 'warning', title: `Heading melompat (H${skipped.from} → H${skipped.to})`,
      evidence: `Urutan heading: ${headings.map((h) => `H${h.level}`).join(' → ')}`,
      fix: 'Urutkan heading tanpa melompat: H1, lalu H2, lalu H3. Jangan lompat dari H1 ke H3.',
    })
  }
  if (wordCount < 300) {
    push({
      id: 'content-thin', room: 'content', ghostName: 'Tipi si Tipis',
      ghostLine: `Hanya ${wordCount} kata di sini. Dinding kontenmu setipis kertas — tidak ada yang bisa dibaca.`,
      severity: 'warning', title: `Konten tipis (${wordCount} kata)`,
      evidence: `Total kata terlihat di halaman: ${wordCount} (ambang minimal 300).`,
      fix: 'Tambahkan konten yang menjawab pertanyaan pengunjung: penjelasan, contoh, dan detail yang berguna sampai di atas 300 kata.',
    })
  }

  // ---- Images (Ruang Gambar) ----
  const imgs = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0])
  const imgsNoAlt = imgs.filter((tag) => {
    const alt = getAttr(tag, 'alt')
    return alt === null || alt.trim() === ''
  })
  if (imgsNoAlt.length > 0) {
    push({
      id: 'img-alt-missing', room: 'images', ghostName: 'Alto si Tak Terlihat',
      ghostLine: `${imgsNoAlt.length} dari ${imgs.length} gambarmu tidak punya nama. Pembaca layar dan mesin pencari tidak bisa melihatnya.`,
      severity: 'warning', title: `${imgsNoAlt.length} gambar tanpa alt text`,
      evidence: imgsNoAlt.slice(0, 3).map((t) => snippet(t, 90)).join(' | '),
      fix: 'Tambahkan atribut alt yang menjelaskan isi gambar, mis. alt="Roti panggang di atas meja kayu". Untuk gambar hiasan murni, pakai alt="" dengan sengaja.',
    })
  }
  if (imgs.length === 0) {
    push({
      id: 'img-none', room: 'images', ghostName: 'Nola si Tanpa Gambar',
      ghostLine: 'Tidak ada satu pun gambar di halaman ini. Rumah tanpa jendela terasa gelap.',
      severity: 'info', title: 'Tidak ada gambar sama sekali',
      evidence: 'Tidak ditemukan tag <img> di halaman.',
      fix: 'Pertimbangkan menambah 1–2 gambar relevan dengan alt text yang deskriptif.',
    })
  }

  // ---- Links (Ruang Tautan) ----
  const links = [...html.matchAll(/<a\b[^>]*>/gi)].map((m) => m[0])
  const hrefs = links.map((tag) => getAttr(tag, 'href'))
  const emptyLinks = hrefs.filter((h) => h === null || h.trim() === '')
  const hashLinks = hrefs.filter((h) => h !== null && h.trim() === '#')
  if (emptyLinks.length > 0) {
    push({
      id: 'link-empty', room: 'links', ghostName: 'Lulu si Tautan Buntu',
      ghostLine: `${emptyLinks.length} pintumu tidak menuju ke mana-mana — diklik pun tidak terjadi apa-apa.`,
      severity: 'warning', title: `${emptyLinks.length} tautan dengan href kosong`,
      evidence: `${emptyLinks.length} tag <a> tanpa href yang valid.`,
      fix: 'Isi href dengan URL tujuan yang benar, atau ganti <a> tanpa tujuan menjadi <button> jika itu aksi, bukan navigasi.',
    })
  }
  if (hashLinks.length > 0) {
    push({
      id: 'link-hash', room: 'links', ghostName: 'Hash si Jalan di Tempat',
      ghostLine: `${hashLinks.length} tautanmu cuma menunjuk ke "#" — pintu yang berputar di tempat.`,
      severity: 'warning', title: `${hashLinks.length} tautan href="#" saja`,
      evidence: `${hashLinks.length} tag <a href="#"> ditemukan.`,
      fix: 'Ganti href="#" dengan URL tujuan yang sebenarnya, atau pakai <button> untuk aksi di halaman.',
    })
  }
  if (links.length === 0) {
    push({
      id: 'link-none', room: 'links', ghostName: 'Nala si Tanpa Pintu',
      ghostLine: 'Tidak ada satu pun tautan. Pengunjungmu terjebak di ruangan ini.',
      severity: 'info', title: 'Tidak ada tautan sama sekali',
      evidence: 'Tidak ditemukan tag <a> di halaman.',
      fix: 'Tambahkan tautan ke halaman terkait di situsmu dan, bila relevan, ke sumber eksternal tepercaya.',
    })
  }

  // ---- Security / foundation (Ruang Keamanan) ----
  const htmlTag = html.match(/<html\b[^>]*>/i)?.[0] ?? ''
  if (!getAttr(htmlTag, 'lang')) {
    push({
      id: 'lang-missing', room: 'security', ghostName: 'Lani si Tanpa Bahasa',
      ghostLine: 'Halamanmu tidak memberitahu bahasa apa yang dipakai — pembaca layar menebak-nebak cara membacanya.',
      severity: 'warning', title: 'Atribut lang hilang di <html>',
      evidence: 'Tag <html> tanpa atribut lang.',
      fix: 'Tambahkan lang pada tag html, mis. <html lang="id"> untuk Bahasa Indonesia.',
    })
  }
  if (!metaByName.has('viewport')) {
    push({
      id: 'viewport-missing', room: 'security', ghostName: 'Vio si Layar Sempit',
      ghostLine: 'Tanpa viewport meta, halamanmu di HP tampil kecil seperti dilihat dari ujung lorong.',
      severity: 'warning', title: 'Meta viewport hilang',
      evidence: 'Tidak ditemukan <meta name="viewport">.',
      fix: 'Tambahkan <meta name="viewport" content="width=device-width, initial-scale=1.0">.',
    })
  }
  const httpLinks = hrefs.filter((h) => h !== null && /^http:\/\//i.test(h.trim()))
  if (httpLinks.length > 0) {
    push({
      id: 'link-http', room: 'security', ghostName: 'Hepi si Tak Terenkripsi',
      ghostLine: `${httpLinks.length} tautanmu masih memakai http:// — surat tanpa amplop, siapa pun bisa mengintip.`,
      severity: 'critical', title: `${httpLinks.length} tautan HTTP (bukan HTTPS)`,
      evidence: httpLinks.slice(0, 3).join(', '),
      fix: 'Ganti semua tautan http:// menjadi https://. Pastikan situs tujuan mendukung HTTPS.',
    })
  }
  if (sizeKb > 200) {
    push({
      id: 'size-heavy', room: 'security', ghostName: 'Bobi si Berat',
      ghostLine: `Dokumen HTML-mu ${sizeKb} KB — fondasi rumah ini terlalu berat, halaman lambat dibuka.`,
      severity: 'warning', title: `HTML terlalu besar (${sizeKb} KB)`,
      evidence: `Ukuran dokumen: ${sizeKb} KB (ambang 200 KB).`,
      fix: 'Kecilkan HTML: hapus markup dan komentar yang tidak terpakai, dan pindahkan konten berat ke file terpisah.',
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
