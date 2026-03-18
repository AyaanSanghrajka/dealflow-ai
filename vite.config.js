import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// ─── Yahoo Finance session state ──────────────────────────────────────────────
const yf = { cookie: '', crumb: '', ts: 0 }
const YF_TTL = 30 * 60 * 1000
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36'

async function getYFSession() {
  if (yf.crumb && Date.now() - yf.ts < YF_TTL) return yf

  // Step 1 — get consent cookie from Yahoo
  let cookieStr = ''
  try {
    const r = await fetch('https://fc.yahoo.com', { headers: { 'User-Agent': UA }, redirect: 'follow' })
    const raw = typeof r.headers.getSetCookie === 'function'
      ? r.headers.getSetCookie()
      : [r.headers.get('set-cookie') || '']
    cookieStr = raw.map(c => c.split(';')[0]).filter(Boolean).join('; ')
  } catch { /* non-fatal */ }

  // Step 2 — exchange cookie for crumb
  const r2 = await fetch('https://query1.finance.yahoo.com/v1/test/getcrumb', {
    headers: { 'User-Agent': UA, 'Cookie': cookieStr },
  })
  if (!r2.ok) throw new Error(`Yahoo crumb fetch failed: ${r2.status}`)
  const crumb = (await r2.text()).trim()

  yf.cookie = cookieStr; yf.crumb = crumb; yf.ts = Date.now()
  return yf
}

async function fetchYahooFinance(ticker) {
  const { cookie, crumb } = await getYFSession()
  const modules = 'financialData,defaultKeyStatistics,incomeStatementHistory,summaryProfile,price'
  const url = `https://query1.finance.yahoo.com/v10/finance/quoteSummary/${encodeURIComponent(ticker)}?modules=${modules}&crumb=${encodeURIComponent(crumb)}&lang=en-US&region=US`

  const res = await fetch(url, {
    headers: { 'User-Agent': UA, 'Cookie': cookie, 'Accept': 'application/json' },
  })

  // Crumb expired → invalidate + retry once
  if (res.status === 401 || res.status === 403) {
    yf.crumb = ''; yf.ts = 0
    return fetchYahooFinance(ticker)
  }
  if (!res.ok) throw new Error(`Yahoo Finance returned ${res.status} for ${ticker}`)

  const json = await res.json()
  if (json?.quoteSummary?.error) throw new Error(json.quoteSummary.error.description || `Yahoo error for ${ticker}`)
  return json
}

// ─── Plugin factory — receives the resolved env map ──────────────────────────
function devApiMiddleware(env) {
  const anthropicKey = env.VITE_ANTHROPIC_API_KEY || env.ANTHROPIC_API_KEY || ''

  return {
    name: 'dev-api-middleware',
    configureServer(server) {

      // GET /api/yahoo-finance?ticker=CRM
      server.middlewares.use('/api/yahoo-finance', (req, res) => {
        const qs     = new URLSearchParams(req.url.split('?')[1] || '')
        const ticker = qs.get('ticker')?.toUpperCase()

        if (!ticker) {
          res.statusCode = 400
          res.setHeader('Content-Type', 'application/json')
          return res.end(JSON.stringify({ error: 'Missing ticker param' }))
        }

        fetchYahooFinance(ticker)
          .then(data => {
            res.setHeader('Content-Type', 'application/json')
            res.setHeader('Cache-Control', 'max-age=300')
            res.end(JSON.stringify(data))
          })
          .catch(err => {
            console.error(`[yahoo] ${ticker}: ${err.message}`)
            res.statusCode = 502
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ error: err.message }))
          })
      })

      // POST /api/generate-rationale
      server.middlewares.use('/api/generate-rationale', (req, res) => {
        res.setHeader('Access-Control-Allow-Origin', '*')
        if (req.method === 'OPTIONS') { res.statusCode = 200; return res.end() }
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.setHeader('Content-Type', 'application/json')
          return res.end(JSON.stringify({ error: 'Method not allowed' }))
        }

        if (!anthropicKey) {
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json')
          return res.end(JSON.stringify({ error: 'VITE_ANTHROPIC_API_KEY not found in .env' }))
        }

        let body = ''
        req.setEncoding('utf8')
        req.on('data', c => { body += c })
        req.on('end', async () => {
          let prompt
          try { prompt = JSON.parse(body).prompt } catch { /* ignore */ }
          if (!prompt) {
            res.statusCode = 400
            res.setHeader('Content-Type', 'application/json')
            return res.end(JSON.stringify({ error: 'Missing prompt in body' }))
          }

          try {
            const upstream = await fetch('https://api.anthropic.com/v1/messages', {
              method: 'POST',
              headers: {
                'Content-Type':      'application/json',
                'x-api-key':         anthropicKey,
                'anthropic-version': '2023-06-01',
              },
              body: JSON.stringify({
                model:      'claude-3-5-sonnet-20241022',
                max_tokens: 1200,
                messages:   [{ role: 'user', content: prompt }],
              }),
            })

            const data = await upstream.json()
            if (!upstream.ok) {
              res.statusCode = upstream.status
              res.setHeader('Content-Type', 'application/json')
              return res.end(JSON.stringify({ error: data?.error?.message || `Anthropic error ${upstream.status}` }))
            }

            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ content: data.content?.[0]?.text || '' }))
          } catch (err) {
            console.error('[anthropic]:', err.message)
            res.statusCode = 502
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ error: err.message }))
          }
        })
      })
    },
  }
}

// ─── Export config (function form so we can call loadEnv) ────────────────────
export default defineConfig(({ mode }) => {
  // loadEnv reads .env, .env.local, .env.[mode] — '' prefix means load ALL vars
  // (not just VITE_ ones), so ANTHROPIC_API_KEY without prefix also works
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [
      react(),
      tailwindcss(),
      devApiMiddleware(env),   // ← env map passed at config time, not runtime
    ],
    server: { port: 5174 },
  }
})
