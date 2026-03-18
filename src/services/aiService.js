// AI acquisition rationale generation via Anthropic API
// Uses a Vercel serverless function to keep the API key server-side

export async function generateAcquisitionRationale(company) {
  const prompt = buildPrompt(company)

  const response = await fetch('/api/generate-rationale', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: 'Unknown error' }))
    throw new Error(err.error || `API error: ${response.status}`)
  }

  const data = await response.json()
  return parseRationale(data.content)
}

function buildPrompt(c) {
  const {
    name, symbol, sector, industry, revenueM, ebitdaM, ebitdaMargin,
    revenueGrowth, leverage, freeCashFlowM, netDebtM, marketCapM,
    grossMargin, fcfConversion, evEbitda, employees, description,
  } = c

  return `You are a junior analyst at a top-tier private equity firm (think KKR, Blackstone, or Carlyle). Write a professional acquisition rationale memo for ${name} (${symbol}), a ${industry || sector} company.

COMPANY FINANCIALS:
- Revenue: $${revenueM?.toFixed(0)}M (TTM)
- EBITDA: $${ebitdaM?.toFixed(0)}M (TTM)
- EBITDA Margin: ${ebitdaMargin?.toFixed(1)}%
- Revenue Growth (YoY): ${revenueGrowth?.toFixed(1)}%
- Gross Margin: ${grossMargin?.toFixed(1)}%
- Free Cash Flow: $${freeCashFlowM?.toFixed(0)}M
- FCF Conversion: ${fcfConversion?.toFixed(0)}%
- Net Debt / EBITDA: ${leverage?.toFixed(1)}x
- Net Debt: $${netDebtM?.toFixed(0)}M
- Market Cap: $${marketCapM?.toFixed(0)}M
- EV/EBITDA: ${evEbitda?.toFixed(1)}x
- Employees: ${employees?.toLocaleString() || 'N/A'}
- Sector: ${sector} | Industry: ${industry}

COMPANY DESCRIPTION: ${description?.slice(0, 400) || `${name} is a ${sector} company.`}

Write EXACTLY four sections with the EXACT headings below. Each section: 3–5 sentences. Be specific, cite the actual financials above. Write like an institutional analyst — direct, no fluff, no preamble.

## Investment Thesis
[Why this is an attractive PE target. Reference specific metrics.]

## Value Creation Levers
[How a PE firm would grow/improve this business. Be concrete — margin expansion, M&A, pricing power, operational efficiency, etc.]

## Key Risks
[What could go wrong. Sector-specific risks, leverage concerns, competitive threats.]

## Valuation Snapshot
[Entry multiple range, rough IRR assumptions at 5-year hold, exit multiple, implied equity value. Use the actual EV/EBITDA and financials provided.]`
}

function parseRationale(text) {
  if (!text) return null

  const sections = {}
  const headings = ['Investment Thesis', 'Value Creation Levers', 'Key Risks', 'Valuation Snapshot']

  headings.forEach((heading, i) => {
    const nextHeading = headings[i + 1]
    const start = text.indexOf(`## ${heading}`)
    if (start === -1) return

    const contentStart = start + `## ${heading}`.length
    const end = nextHeading ? text.indexOf(`## ${nextHeading}`) : text.length
    sections[heading] = text.slice(contentStart, end).trim()
  })

  return sections
}
