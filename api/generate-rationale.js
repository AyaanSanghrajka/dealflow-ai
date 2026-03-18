// Vercel serverless function — proxies AI requests to Anthropic.
// The API key lives here (server-side) and is NEVER sent to the browser.
//
// Environment variable priority:
//   1. ANTHROPIC_API_KEY  — set this in the Vercel dashboard (preferred)
//   2. VITE_ANTHROPIC_API_KEY — fallback so the same .env works for both
//      Vercel dev and Vite dev without duplication.

export const config = { runtime: 'nodejs' }

export default async function handler(req, res) {
  // CORS headers (needed if frontend is on a different subdomain)
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { prompt } = req.body || {}
  if (!prompt) {
    return res.status(400).json({ error: 'Missing prompt' })
  }

  // Accept either Vercel-style key (no prefix) or the shared VITE_ key
  const apiKey =
    process.env.ANTHROPIC_API_KEY ||
    process.env.VITE_ANTHROPIC_API_KEY

  if (!apiKey) {
    return res.status(500).json({
      error:
        'Anthropic API key not configured. ' +
        'Add ANTHROPIC_API_KEY to your Vercel environment variables.',
    })
  }

  try {
    const upstream = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type':      'application/json',
        'x-api-key':         apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model:      'claude-3-5-sonnet-20241022',   // ← fixed (was claude-opus-4-6, which doesn't exist)
        max_tokens: 1200,
        messages:   [{ role: 'user', content: prompt }],
      }),
    })

    if (!upstream.ok) {
      const err = await upstream.json().catch(() => ({}))
      console.error('[generate-rationale] Anthropic error:', err)
      return res.status(upstream.status).json({
        error: err?.error?.message || `Anthropic API error ${upstream.status}`,
      })
    }

    const data = await upstream.json()
    return res.status(200).json({ content: data.content?.[0]?.text || '' })
  } catch (err) {
    console.error('[generate-rationale] Handler error:', err)
    return res.status(500).json({ error: err.message || 'Internal server error' })
  }
}
