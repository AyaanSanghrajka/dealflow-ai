// Financial data service — backed by Yahoo Finance (via server-side proxy)
//
// FMP v3 is deprecated as of Aug 2025 and the stable/ API requires paid plans
// for everything except a handful of mega-cap demo tickers.
//
// Yahoo Finance quoteSummary provides the same data (revenue, EBITDA, growth,
// debt, FCF) for free via our /api/yahoo-finance proxy which runs server-side
// to bypass browser CORS restrictions.
//
// API call budget per screen:
//   1 Yahoo Finance call per company × 20 companies = 20 calls, batched 3 at a
//   time with 200 ms gaps.  No daily limits.

// ─── Curated ticker universe (20 per sector, all sizes) ──────────────────────
const SECTOR_TICKERS = {
  Technology: [
    { symbol: 'CRM',  name: 'Salesforce Inc.' },
    { symbol: 'NOW',  name: 'ServiceNow Inc.' },
    { symbol: 'SNOW', name: 'Snowflake Inc.' },
    { symbol: 'DDOG', name: 'Datadog Inc.' },
    { symbol: 'ZS',   name: 'Zscaler Inc.' },
    { symbol: 'CRWD', name: 'CrowdStrike Holdings' },
    { symbol: 'NET',  name: 'Cloudflare Inc.' },
    { symbol: 'OKTA', name: 'Okta Inc.' },
    { symbol: 'VEEV', name: 'Veeva Systems' },
    { symbol: 'FIVN', name: 'Five9 Inc.' },
    { symbol: 'PCTY', name: 'Paylocity Holding Corp.' },
    { symbol: 'PAYC', name: 'Paycom Software Inc.' },
    { symbol: 'MANH', name: 'Manhattan Associates' },
    { symbol: 'APPN', name: 'Appian Corporation' },
    { symbol: 'JNPR', name: 'Juniper Networks' },
    { symbol: 'NTAP', name: 'NetApp Inc.' },
    { symbol: 'PRFT', name: 'Perficient Inc.' },
    { symbol: 'ALRM', name: 'Alarm.com Holdings' },
    { symbol: 'CALX', name: 'Calix Inc.' },
    { symbol: 'VIAV', name: 'Viavi Solutions' },
  ],
  Healthcare: [
    { symbol: 'ISRG', name: 'Intuitive Surgical' },
    { symbol: 'SYK',  name: 'Stryker Corporation' },
    { symbol: 'EW',   name: 'Edwards Lifesciences' },
    { symbol: 'DXCM', name: 'Dexcom Inc.' },
    { symbol: 'ALGN', name: 'Align Technology' },
    { symbol: 'ZBH',  name: 'Zimmer Biomet Holdings' },
    { symbol: 'BAX',  name: 'Baxter International' },
    { symbol: 'HOLX', name: 'Hologic Inc.' },
    { symbol: 'NEOG', name: 'Neogen Corporation' },
    { symbol: 'OMCL', name: 'Omnicell Inc.' },
    { symbol: 'ICLR', name: 'ICON PLC' },
    { symbol: 'MEDP', name: 'Medpace Holdings' },
    { symbol: 'PRGO', name: 'Perrigo Company' },
    { symbol: 'ACAD', name: 'Acadia Healthcare' },
    { symbol: 'ENSG', name: 'The Ensign Group' },
    { symbol: 'ADUS', name: 'Addus Homecare Corp.' },
    { symbol: 'IRTC', name: 'iRhythm Technologies' },
    { symbol: 'NVCR', name: 'NovaCure Limited' },
    { symbol: 'OFIX', name: 'Orthofix Medical' },
    { symbol: 'TMDX', name: 'TransMedics Group' },
  ],
  Industrials: [
    { symbol: 'ODFL', name: 'Old Dominion Freight Line' },
    { symbol: 'SAIA', name: 'Saia Inc.' },
    { symbol: 'JBHT', name: 'J.B. Hunt Transport' },
    { symbol: 'XPO',  name: 'XPO Inc.' },
    { symbol: 'GXO',  name: 'GXO Logistics' },
    { symbol: 'EXPD', name: 'Expeditors International' },
    { symbol: 'HUBG', name: 'Hub Group Inc.' },
    { symbol: 'WERN', name: 'Werner Enterprises' },
    { symbol: 'MATX', name: 'Matson Inc.' },
    { symbol: 'KTOS', name: 'Kratos Defense & Security' },
    { symbol: 'MOOG', name: 'Moog Inc.' },
    { symbol: 'HEICO',name: 'HEICO Corporation' },
    { symbol: 'AXON', name: 'Axon Enterprise Inc.' },
    { symbol: 'CACI', name: 'CACI International' },
    { symbol: 'SAIC', name: 'Science Applications Intl.' },
    { symbol: 'KFY',  name: 'Korn Ferry' },
    { symbol: 'RHI',  name: 'Robert Half International' },
    { symbol: 'MAN',  name: 'ManpowerGroup Inc.' },
    { symbol: 'AMCR', name: 'Amcor PLC' },
    { symbol: 'ATR',  name: 'AptarGroup Inc.' },
  ],
  Consumer: [
    { symbol: 'ULTA', name: 'Ulta Beauty Inc.' },
    { symbol: 'LULU', name: 'Lululemon Athletica' },
    { symbol: 'RH',   name: 'RH (Restoration Hardware)' },
    { symbol: 'DECK', name: 'Deckers Outdoor Corp.' },
    { symbol: 'CROX', name: 'Crocs Inc.' },
    { symbol: 'SKX',  name: 'Skechers USA Inc.' },
    { symbol: 'BOOT', name: 'Boot Barn Holdings' },
    { symbol: 'ELF',  name: 'e.l.f. Beauty Inc.' },
    { symbol: 'FIVE', name: 'Five Below Inc.' },
    { symbol: 'TXRH', name: 'Texas Roadhouse Inc.' },
    { symbol: 'DKS',  name: "Dick's Sporting Goods" },
    { symbol: 'WSM',  name: 'Williams-Sonoma Inc.' },
    { symbol: 'XPOF', name: 'Xponential Fitness' },
    { symbol: 'CHEF', name: 'The Chefs Warehouse' },
    { symbol: 'CAKE', name: 'Cheesecake Factory' },
    { symbol: 'BJ',   name: "BJ's Wholesale Club" },
    { symbol: 'VSTO', name: 'Vista Outdoor Inc.' },
    { symbol: 'CHUY', name: "Chuy's Holdings" },
    { symbol: 'BKE',  name: 'The Buckle Inc.' },
    { symbol: 'ELF',  name: 'e.l.f. Beauty Inc.' },
  ],
  'Financial Services': [
    { symbol: 'LPLA', name: 'LPL Financial Holdings' },
    { symbol: 'RJF',  name: 'Raymond James Financial' },
    { symbol: 'SEIC', name: 'SEI Investments Company' },
    { symbol: 'VRTS', name: 'Virtus Investment Partners' },
    { symbol: 'AMG',  name: 'Affiliated Managers Group' },
    { symbol: 'IVZ',  name: 'Invesco Ltd.' },
    { symbol: 'TROW', name: 'T. Rowe Price Group' },
    { symbol: 'BEN',  name: 'Franklin Resources Inc.' },
    { symbol: 'AMP',  name: 'Ameriprise Financial' },
    { symbol: 'MKL',  name: 'Markel Group Inc.' },
    { symbol: 'RLI',  name: 'RLI Corp.' },
    { symbol: 'AFG',  name: 'American Financial Group' },
    { symbol: 'FAF',  name: 'First American Financial' },
    { symbol: 'FNF',  name: 'Fidelity National Financial' },
    { symbol: 'WEX',  name: 'WEX Inc.' },
    { symbol: 'EVTC', name: 'Evertec Inc.' },
    { symbol: 'CBSH', name: 'Commerce Bancshares' },
    { symbol: 'NTRS', name: 'Northern Trust Corp.' },
    { symbol: 'STT',  name: 'State Street Corporation' },
    { symbol: 'BK',   name: 'Bank of New York Mellon' },
  ],
  Energy: [
    { symbol: 'DVN',  name: 'Devon Energy Corporation' },
    { symbol: 'OXY',  name: 'Occidental Petroleum' },
    { symbol: 'APA',  name: 'APA Corporation' },
    { symbol: 'SM',   name: 'SM Energy Company' },
    { symbol: 'CIVI', name: 'Civitas Resources' },
    { symbol: 'MTDR', name: 'Matador Resources' },
    { symbol: 'MGY',  name: 'Magnolia Oil & Gas' },
    { symbol: 'RRC',  name: 'Range Resources Corp.' },
    { symbol: 'AR',   name: 'Antero Resources Corp.' },
    { symbol: 'EQT',  name: 'EQT Corporation' },
    { symbol: 'CTRA', name: 'Coterra Energy Inc.' },
    { symbol: 'DINO', name: 'HF Sinclair Corp.' },
    { symbol: 'GPOR', name: 'Gulfport Energy Corp.' },
    { symbol: 'SWN',  name: 'Southwestern Energy' },
    { symbol: 'HAL',  name: 'Halliburton Company' },
    { symbol: 'SLB',  name: 'SLB (Schlumberger)' },
    { symbol: 'BKR',  name: 'Baker Hughes Company' },
    { symbol: 'NOV',  name: 'NOV Inc.' },
    { symbol: 'CHX',  name: 'ChampionX Corporation' },
    { symbol: 'LBRT', name: 'Liberty Energy Inc.' },
  ],
}

// ─── Session cache (30-min TTL) ──────────────────────────────────────────────
const CACHE_TTL = 30 * 60 * 1000

function cacheKey(filters) {
  try { return 'dealflow_screen_' + btoa(JSON.stringify(filters)).slice(0, 48) }
  catch { return 'dealflow_screen_default' }
}
function readCache(key) {
  try {
    const raw = sessionStorage.getItem(key)
    if (!raw) return null
    const { data, ts } = JSON.parse(raw)
    if (Date.now() - ts > CACHE_TTL) { sessionStorage.removeItem(key); return null }
    return data
  } catch { return null }
}
function writeCache(key, data) {
  try { sessionStorage.setItem(key, JSON.stringify({ data, ts: Date.now() })) } catch {}
}
function findAnyCachedScreen() {
  try {
    for (const k of Object.keys(sessionStorage)) {
      if (!k.startsWith('dealflow_screen_')) continue
      const { data } = JSON.parse(sessionStorage.getItem(k))
      if (Array.isArray(data) && data.length > 0) return data
    }
  } catch {}
  return null
}

// ─── Yahoo Finance fetch (via server-side proxy) ──────────────────────────────
async function fetchYahoo(symbol) {
  const res = await fetch(`/api/yahoo-finance?ticker=${encodeURIComponent(symbol)}`)
  if (!res.ok) throw new Error(`Yahoo Finance proxy error: ${res.status}`)
  const json = await res.json()
  if (json?.quoteSummary?.error) {
    throw new Error(json.quoteSummary.error.description || 'Yahoo Finance error')
  }
  const result = json?.quoteSummary?.result?.[0]
  if (!result) throw new Error('No data returned for ' + symbol)
  return result
}

// ─── Batch processor ─────────────────────────────────────────────────────────
async function batchProcess(items, fn, batchSize = 3, delayMs = 200) {
  const results = []
  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize)
    const settled = await Promise.allSettled(batch.map(fn))
    results.push(...settled)
    if (i + batchSize < items.length) await new Promise(r => setTimeout(r, delayMs))
  }
  return results
}

// ─── Safe numeric extractor for Yahoo Finance values ─────────────────────────
function raw(obj) {
  if (obj == null) return null
  if (typeof obj === 'number') return obj
  if (typeof obj?.raw === 'number') return obj.raw
  return null
}

// ─── Map Yahoo Finance data → our internal Company shape ─────────────────────
function parseYahooScreener(ticker, yf) {
  const fd  = yf.financialData          || {}
  const ks  = yf.defaultKeyStatistics   || {}
  const pr  = yf.price                  || {}
  const sp  = yf.summaryProfile         || {}
  const inc = yf.incomeStatementHistory?.incomeStatementHistory || []

  // ── Core P&L ──────────────────────────────────────────────────────────────
  const revenue      = raw(fd.totalRevenue)
  const revenueM     = revenue != null ? revenue / 1e6 : null
  const ebitda       = raw(fd.ebitda)
  const ebitdaM      = ebitda  != null ? ebitda  / 1e6 : null
  const ebitdaMargin = raw(fd.ebitdaMargins) != null ? raw(fd.ebitdaMargins) * 100 : null
  const grossMargin  = raw(fd.grossMargins)  != null ? raw(fd.grossMargins)  * 100 : null

  // ── Growth (Yahoo provides TTM YoY growth directly) ──────────────────────
  const revenueGrowth = raw(fd.revenueGrowth) != null ? raw(fd.revenueGrowth) * 100 : null

  // ── Leverage ──────────────────────────────────────────────────────────────
  const totalDebt  = raw(fd.totalDebt)  || 0
  const totalCash  = raw(fd.totalCash)  || 0
  const netDebtM   = (totalDebt - totalCash) / 1e6
  const leverage   = ebitda && ebitda !== 0 ? (totalDebt - totalCash) / ebitda : null

  // ── FCF ───────────────────────────────────────────────────────────────────
  const freeCashFlow  = raw(fd.freeCashflow)
  const freeCashFlowM = freeCashFlow != null ? freeCashFlow / 1e6 : null
  const fcfConversion = ebitda && ebitda !== 0 && freeCashFlow != null
    ? (freeCashFlow / ebitda) * 100 : null

  // ── Valuation ─────────────────────────────────────────────────────────────
  const marketCap  = raw(pr.marketCap) || raw(ks.marketCap) || 0
  const marketCapM = marketCap / 1e6
  const evEbitda   = raw(ks.enterpriseToEbitda)

  // ── 3-year revenue sparkline from annual income statements ───────────────
  const revenueHistory = [...inc]
    .slice(0, 4)
    .reverse()
    .map(s => ({
      year:    s.endDate?.fmt?.slice(0, 4) || '',
      revenue: (raw(s.totalRevenue) || 0) / 1e6,
    }))
    .filter(y => y.year && y.revenue > 0)

  if (!revenueM || revenueM <= 0) return null

  return {
    symbol:   ticker.symbol,
    name:     pr.longName || pr.shortName || ticker.name,
    sector:   ticker.sector,
    industry: sp.industry || null,
    description: sp.longBusinessSummary?.slice(0, 800) || null,
    image:    null,
    website:  sp.website  || null,

    revenueM:      parseFloat(revenueM.toFixed(1)),
    ebitdaM:       ebitdaM      != null ? parseFloat(ebitdaM.toFixed(1))      : null,
    ebitdaMargin:  ebitdaMargin != null ? parseFloat(ebitdaMargin.toFixed(1)) : null,
    revenueGrowth: revenueGrowth!= null ? parseFloat(revenueGrowth.toFixed(1)): null,
    leverage:      leverage     != null ? parseFloat(leverage.toFixed(2))     : null,
    fcfConversion: fcfConversion!= null ? parseFloat(fcfConversion.toFixed(0)): null,
    freeCashFlowM: freeCashFlowM!= null ? parseFloat(freeCashFlowM.toFixed(1)): null,
    netDebtM:      parseFloat(netDebtM.toFixed(0)),
    grossMargin:   grossMargin  != null ? parseFloat(grossMargin.toFixed(1))  : null,

    marketCapM:    parseFloat(marketCapM.toFixed(0)),
    price:         raw(pr.regularMarketPrice) || null,
    evEbitda:      evEbitda != null ? parseFloat(evEbitda.toFixed(1)) : null,
    exchange:      pr.exchangeName || null,
    revenueHistory,
  }
}

// ─── Client-side filters ──────────────────────────────────────────────────────
function applyFilters(c, filters) {
  if (!c || !c.revenueM || c.revenueM <= 0) return false

  const {
    revenueMin    = 10,   revenueMax    = 5000,
    ebitdaMarginMin = -100, ebitdaMarginMax = 100,
    growthMin     = -100, growthMax     = 100,
    leverageMax   = 10,
  } = filters

  if (c.revenueM < revenueMin || c.revenueM > revenueMax) return false
  if (c.ebitdaMargin != null &&
     (c.ebitdaMargin < ebitdaMarginMin || c.ebitdaMargin > ebitdaMarginMax)) return false
  if (c.leverage != null && c.leverage > leverageMax) return false
  if (c.revenueGrowth != null &&
     (c.revenueGrowth < growthMin || c.revenueGrowth > growthMax)) return false

  return true
}

// ─── Ticker list by sector ────────────────────────────────────────────────────
function getTickersForSector(sector) {
  if (!sector || sector === 'All') {
    // 3 from each sector = 18 total
    return Object.entries(SECTOR_TICKERS).flatMap(([sec, list]) =>
      list.slice(0, 3).map(t => ({ ...t, sector: sec }))
    )
  }
  return (SECTOR_TICKERS[sector] || []).map(t => ({ ...t, sector }))
}

// ─── Main screener ─────────────────────────────────────────────────────────────
export async function screenCompanies(filters) {
  const key    = cacheKey(filters)
  const cached = readCache(key)
  if (cached) return { companies: cached, fromCache: true }

  const tickers = getTickersForSector(filters.sector)

  let results
  try {
    results = await batchProcess(
      tickers,
      async t => {
        const yf = await fetchYahoo(t.symbol)   // pass the string, not the object
        return parseYahooScreener(t, yf)
      },
      3,
      200
    )
  } catch (err) {
    const stale = findAnyCachedScreen()
    if (stale) return { companies: stale, fromCache: 'stale' }
    throw err
  }

  const companies = results
    .filter(r => r.status === 'fulfilled' && r.value)
    .map(r => r.value)
    .filter(c => applyFilters(c, filters))

  if (companies.length > 0) writeCache(key, companies)
  return { companies, fromCache: false }
}

// ─── Company detail ───────────────────────────────────────────────────────────
export async function getCompanyDetail(symbol) {
  let yf
  try {
    yf = await fetchYahoo(symbol)             // pass the string, not an object
  } catch (err) {
    throw new Error(`Could not load data for ${symbol}: ${err.message}`)
  }

  const fd  = yf.financialData          || {}
  const ks  = yf.defaultKeyStatistics   || {}
  const pr  = yf.price                  || {}
  const sp  = yf.summaryProfile         || {}
  const inc = yf.incomeStatementHistory?.incomeStatementHistory || []

  const revenue      = raw(fd.totalRevenue) || 0
  const ebitda       = raw(fd.ebitda)       || 0
  const totalDebt    = raw(fd.totalDebt)    || 0
  const totalCash    = raw(fd.totalCash)    || 0
  const freeCashFlow = raw(fd.freeCashflow) || 0
  const netIncome    = raw(fd.netIncomeToCommon) || 0
  const marketCap    = raw(pr.marketCap) || raw(ks.marketCap) || 0

  // Sector mapping from Yahoo's sectorDisp field
  const sectorRaw = sp.sector || pr.sectorDisp || ''
  const sectorMap = {
    'Technology': 'Technology', 'Healthcare': 'Healthcare',
    'Industrials': 'Industrials', 'Consumer Cyclical': 'Consumer',
    'Consumer Defensive': 'Consumer', 'Financial Services': 'Financial Services',
    'Energy': 'Energy', 'Communication Services': 'Technology',
    'Basic Materials': 'Industrials', 'Utilities': 'Industrials',
    'Real Estate': 'Financial Services',
  }
  const sector = sectorMap[sectorRaw] || sectorRaw || 'Other'

  // Revenue history for chart — from annual income statements
  const incomeHistory = [...inc].slice(0, 3).reverse().map(s => ({
    year:      s.endDate?.fmt?.slice(0, 4) || '',
    revenue:   (raw(s.totalRevenue)  || 0) / 1e6,
    ebitda:    (raw(s.ebitda)        || 0) / 1e6,
    netIncome: (raw(s.netIncome)     || 0) / 1e6,
  })).filter(y => y.year)

  const leverage = ebitda !== 0 ? (totalDebt - totalCash) / ebitda : null

  return {
    symbol,
    name:          pr.longName || pr.shortName || symbol,
    sector,
    industry:      sp.industry || null,
    description:   sp.longBusinessSummary || null,
    website:       sp.website || null,
    image:         null,
    employees:     sp.fullTimeEmployees || null,
    beta:          raw(ks.beta) || null,
    exchange:      pr.exchangeName || null,
    price:         raw(pr.regularMarketPrice) || null,
    change:        raw(pr.regularMarketChange) || null,
    changePercent: raw(pr.regularMarketChangePercent) != null
      ? raw(pr.regularMarketChangePercent) * 100 : null,

    // Income
    revenueM:      revenue      / 1e6,
    ebitdaM:       ebitda       / 1e6,
    netIncomeM:    netIncome    / 1e6,
    freeCashFlowM: freeCashFlow / 1e6,

    // Margins
    ebitdaMargin:  raw(fd.ebitdaMargins)  != null ? raw(fd.ebitdaMargins)  * 100 : null,
    grossMargin:   raw(fd.grossMargins)   != null ? raw(fd.grossMargins)   * 100 : null,
    netMargin:     raw(fd.profitMargins)  != null ? raw(fd.profitMargins)  * 100 : null,
    fcfConversion: ebitda !== 0 ? (freeCashFlow / ebitda) * 100 : null,

    // Balance sheet
    totalDebtM:    totalDebt / 1e6,
    cashM:         totalCash / 1e6,
    netDebtM:      (totalDebt - totalCash) / 1e6,
    leverage,

    // Growth
    revenueGrowth: raw(fd.revenueGrowth) != null ? raw(fd.revenueGrowth) * 100 : null,
    ebitdaGrowth:  null,

    // Valuation
    evEbitda:   raw(ks.enterpriseToEbitda) || null,
    peRatio:    raw(ks.forwardPE) || raw(ks.trailingPE) || null,
    marketCapM: marketCap / 1e6,

    incomeHistory,
  }
}
