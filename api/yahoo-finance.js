// Vercel serverless function — Yahoo Finance quoteSummary proxy.
// Runs server-side (Node.js) — no CORS restrictions.
// Uses the two-step cookie+crumb handshake that Yahoo Finance requires.
//
// NOTE: Vercel functions are stateless, so the crumb is re-fetched on every
// cold start.  Warm invocations reuse the module-level cache below.

export const config = { runtime: 'nodejs' }

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36'

// Module-level crumb cache (survives warm invocations)
let _cookie = '', _crumb = '', _ts = 0
const CRUMB_TTL = 25 * 60 * 1000

async function getSession() {
  if (_crumb && Date.now() - _ts < CRUMB_TTL) return { cookie: _cookie, crumb: _crumb }

  // Step 1 — get consent cookie
  let cookieStr = ''
  try {
    const r = await fetch('https://fc.yahoo.com', { headers: { 'User-Agent': UA }, redirect: 'follow' })
    const raw = typeof r.headers.getSetCookie === 'function'
      ? r.headers.getSetCookie()
      : [r.headers.get('set-cookie') || '']
    cookieStr = raw.map(c => c.split(';')[0]).filter(Boolean).join('; ')
  } catch { /* non-fatal */ }

  // Step 2 — get crumb token
  const r2 = await fetch('https://query1.finance.yahoo.com/v1/test/getcrumb', {
    headers: { 'User-Agent': UA, 'Cookie': cookieStr },
  })
  if (!r2.ok) throw new Error(`Crumb fetch failed: ${r2.status}`)
  const crumb = (await r2.text()).trim()

  _cookie = cookieStr; _crumb = crumb; _ts = Date.now()
  return { cookie: cookieStr, crumb }
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
  if (req.method === 'OPTIONS') return res.status(200).end()

  const ticker = req.query?.ticker?.toUpperCase()
  if (!ticker) return res.status(400).json({ error: 'Missing ticker' })

  try {
    const { cookie, crumb } = await getSession()
    const modules = 'financialData,defaultKeyStatistics,incomeStatementHistory,summaryProfile,price'
    const url = `https://query1.finance.yahoo.com/v10/finance/quoteSummary/${encodeURIComponent(ticker)}?modules=${modules}&crumb=${encodeURIComponent(crumb)}&lang=en-US&region=US`

    const upstream = await fetch(url, {
      headers: { 'User-Agent': UA, 'Cookie': cookie, 'Accept': 'application/json' },
    })

    if (upstream.status === 401 || upstream.status === 403) {
      // Invalidate cache and retry once
      _crumb = ''; _ts = 0
      return handler(req, res)
    }

    if (!upstream.ok) return res.status(upstream.status).json({ error: `Yahoo error ${upstream.status}` })

    const data = await upstream.json()
    if (data?.quoteSummary?.error) {
      return res.status(404).json({ error: data.quoteSummary.error.description })
    }

    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate')
    return res.status(200).json(data)
  } catch (err) {
    console.error('[yahoo-finance]', ticker, err.message)
    return res.status(502).json({ error: err.message })
  }
}
