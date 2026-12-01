// URL fetching with an honest fallback chain:
// 1. direct fetch (works for sites that allow CORS)
// 2. public allorigins proxy (no API key)
// 3. honest failure — the caller must tell the user to use Paste HTML mode.
// Never claim an audit succeeded when the fetch failed.

export interface FetchOutcome {
  ok: boolean
  html?: string
  via?: 'direct' | 'allorigins'
  error?: string
}

const ALLORIGINS = 'https://api.allorigins.win/raw?url='

export async function fetchUrl(rawUrl: string): Promise<FetchOutcome> {
  let url: URL
  try {
    url = new URL(rawUrl.trim())
  } catch {
    return { ok: false, error: 'URL tidak valid. Tulis alamat lengkap, contoh: https://example.com' }
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return { ok: false, error: 'Hanya URL http:// atau https:// yang bisa diaudit.' }
  }

  // Attempt 1: direct fetch.
  try {
    const res = await fetch(url.toString(), { redirect: 'follow' })
    if (res.ok) {
      const html = await res.text()
      if (html.trim().length > 0) return { ok: true, html, via: 'direct' }
    }
  } catch {
    // CORS / network error — fall through to the proxy.
  }

  // Attempt 2: public CORS proxy, no key.
  try {
    const res = await fetch(ALLORIGINS + encodeURIComponent(url.toString()))
    if (res.ok) {
      const html = await res.text()
      if (html.trim().length > 0) return { ok: true, html, via: 'allorigins' }
    }
  } catch {
    // Proxy also failed.
  }

  return {
    ok: false,
    error:
      'Gagal mengambil halaman ini — situsnya memblokir permintaan dari browser (CORS) dan proxy publik juga gagal. Audit tidak dijalankan. Coba mode Tempel HTML: buka halaman itu, tekan Ctrl+U, salin source-nya, lalu tempel di sini.',
  }
}
