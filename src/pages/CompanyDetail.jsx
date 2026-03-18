import { useState, useEffect } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Download, Plus, TrendingUp, TrendingDown, DollarSign,
  BarChart2, Shield, Zap, Target, AlertTriangle, ExternalLink,
  Building2, Users, Globe,
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, ReferenceLine,
} from 'recharts'
import Navbar from '../components/layout/Navbar'
import { DealScoreBadge, SectorBadge } from '../components/ui/Badge'
import { MetricCard } from '../components/ui/Card'
import { SkeletonMemo, SkeletonCard } from '../components/ui/LoadingSkeleton'
import { getCompanyDetail } from '../services/fmpApi'
import { generateAcquisitionRationale } from '../services/aiService'
import { calculateDealScore } from '../utils/dealScore'
import { exportToPDF } from '../utils/pdfExport'
import { formatRevenue, formatPercent, formatMultiple, getMetricColor } from '../utils/formatters'
import { SECTOR_AVERAGES } from '../data/mockData'

const SECTION_ICONS = {
  'Investment Thesis': Target,
  'Value Creation Levers': Zap,
  'Key Risks': AlertTriangle,
  'Valuation Snapshot': BarChart2,
}
const SECTION_COLORS = {
  'Investment Thesis': '#00a3ff',
  'Value Creation Levers': '#10b981',
  'Key Risks': '#ef4444',
  'Valuation Snapshot': '#f5c518',
}

function MemoSection({ title, content }) {
  const Icon = SECTION_ICONS[title] || Target
  const color = SECTION_COLORS[title] || '#00a3ff'

  return (
    <div
      style={{
        borderLeft: `3px solid ${color}`,
        paddingLeft: 16,
        marginBottom: 28,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
        <Icon size={14} color={color} />
        <span style={{ fontSize: 11, fontWeight: 700, color, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
          {title}
        </span>
      </div>
      {content.split(/(?<=\.)\s{2,}(?=[A-Z])/).map((para, i) => (
        <p key={i} style={{ fontSize: 13, color: '#94a3b8', lineHeight: 1.8, margin: i > 0 ? '10px 0 0' : 0 }}>
          {para}
        </p>
      ))}
    </div>
  )
}

function ComparisonChart({ company }) {
  const avg = SECTOR_AVERAGES[company.sector] || SECTOR_AVERAGES['Technology']
  const data = [
    { name: 'EBITDA\nMargin', company: company.ebitdaMargin, industry: avg.ebitdaMargin, unit: '%' },
    { name: 'Revenue\nGrowth', company: company.revenueGrowth, industry: avg.revenueGrowth, unit: '%' },
    { name: 'Gross\nMargin', company: company.grossMargin, industry: avg.grossMargin, unit: '%' },
  ].filter(d => d.company != null)

  return (
    <ResponsiveContainer width="100%" height={180}>
      <BarChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 4 }} barSize={16}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(30,45,74,0.6)" vertical={false} />
        <XAxis
          dataKey="name"
          tick={{ fill: '#4a5568', fontSize: 9 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis tick={{ fill: '#4a5568', fontSize: 9 }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{
            background: '#0f1629',
            border: '1px solid #1e2d4a',
            borderRadius: 6,
            fontSize: 11,
            color: '#e2e8f0',
          }}
          formatter={(v, name) => [`${v?.toFixed(1)}%`, name]}
        />
        <Legend
          wrapperStyle={{ fontSize: 10, color: '#4a5568', paddingTop: 8 }}
        />
        <Bar dataKey="company" name={company.symbol} fill="#00a3ff" radius={[2, 2, 0, 0]} />
        <Bar dataKey="industry" name="Sector Avg" fill="rgba(148,163,184,0.25)" radius={[2, 2, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}

function RevenueHistoryChart({ history }) {
  if (!history || history.length === 0) return null
  return (
    <ResponsiveContainer width="100%" height={100}>
      <BarChart data={history} margin={{ top: 4, right: 4, left: -24, bottom: 0 }} barSize={28}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(30,45,74,0.4)" vertical={false} />
        <XAxis dataKey="year" tick={{ fill: '#4a5568', fontSize: 9 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: '#4a5568', fontSize: 9 }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{ background: '#0f1629', border: '1px solid #1e2d4a', borderRadius: 6, fontSize: 11, color: '#e2e8f0' }}
          formatter={v => [`$${v?.toFixed(0)}M`, 'Revenue']}
        />
        <Bar dataKey="revenue" fill="rgba(0,163,255,0.6)" radius={[2, 2, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}

export default function CompanyDetail() {
  const { symbol } = useParams()
  const location = useLocation()
  const navigate = useNavigate()

  const [company, setCompany] = useState(location.state?.company || null)
  const [rationale, setRationale] = useState(null)
  const [loadingData, setLoadingData] = useState(!company)
  const [loadingAI, setLoadingAI] = useState(false)
  const [aiError, setAiError] = useState(null)
  const [exportLoading, setExportLoading] = useState(false)
  const [inPipeline, setInPipeline] = useState(false)

  // Check pipeline status
  useEffect(() => {
    const pl = JSON.parse(localStorage.getItem('dealflow_pipeline') || '[]')
    setInPipeline(pl.some(c => c.symbol === symbol))
  }, [symbol])

  // Load full company data if not passed via state
  useEffect(() => {
    if (company) return
    setLoadingData(true)
    getCompanyDetail(symbol)
      .then(data => {
        setCompany({ ...data, dealScore: calculateDealScore(data) })
      })
      .catch(err => {
        console.error(err)
        // Try to find in localStorage pipeline
        const pl = JSON.parse(localStorage.getItem('dealflow_pipeline') || '[]')
        const found = pl.find(c => c.symbol === symbol)
        if (found) setCompany(found)
      })
      .finally(() => setLoadingData(false))
  }, [symbol])

  // Auto-generate rationale once we have company data
  useEffect(() => {
    if (!company || rationale) return
    generateRationale()
  }, [company])

  const buildRuleBasedRationale = (c) => {
    const rev       = c.revenueM ?? 0
    const ebitda    = c.ebitdaM ?? 0
    const margin    = c.ebitdaMargin ?? 0
    const growth    = c.revenueGrowth ?? 0
    const lev       = c.leverage ?? 0
    const fcf       = c.freeCashFlowM ?? 0
    const fcfConv   = c.fcfConversion ?? 0
    const gm        = c.grossMargin ?? 0
    const mktCap    = c.marketCapM ?? 0
    const ev        = c.evEbitda ?? 0
    const netDebt   = c.netDebtM ?? 0
    const name      = c.name
    const sym       = c.symbol
    const sector    = c.sector
    const industry  = c.industry || sector

    // Descriptors
    const growthAdj  = growth >= 20 ? 'high-velocity' : growth >= 10 ? 'consistent above-market' : growth >= 0 ? 'steady' : 'contracting'
    const marginAdj  = margin >= 30 ? 'best-in-class' : margin >= 20 ? 'above-average' : margin >= 10 ? 'sector-in-line' : 'below-average'
    const levAdj     = lev <= 0 ? 'net cash position' : lev <= 1.5 ? 'conservatively levered balance sheet' : lev <= 3 ? 'moderately levered balance sheet' : 'highly levered balance sheet'
    const fcfAdj     = fcfConv >= 90 ? 'exceptional' : fcfConv >= 70 ? 'strong' : fcfConv >= 50 ? 'solid' : 'moderate'
    const entryMult  = (ev * 1.15).toFixed(1)
    const exitMult   = (ev * 1.08).toFixed(1)
    const exitEbitda = (ebitda * 1.45).toFixed(0)
    const exitEV     = ((ebitda * 1.45) * (ev * 1.08) / 1000).toFixed(1)
    const gmVsMargin = gm > 0 ? (gm - margin).toFixed(1) : null

    const thesis = [
      `${name} (${sym}) screens as a high-conviction acquisition candidate in the ${industry} vertical, combining $${rev.toFixed(0)}M of TTM revenue with ${growthAdj} organic growth of ${growth > 0 ? '+' : ''}${growth.toFixed(1)}% year-over-year.`,
      `The company's ${marginAdj} EBITDA margin of ${margin.toFixed(1)}% — generated on a gross margin base of ${gm.toFixed(1)}% — reflects ${gm > 0 && gmVsMargin ? `a ${gmVsMargin}-point spread between gross profit and EBITDA, indicating meaningful investment in go-to-market and R&D that a disciplined sponsor could partially redeploy toward cash generation` : 'a differentiated cost structure that supports multiple expansion at exit'}.`,
      `Free cash flow conversion of ${fcfConv.toFixed(0)}% translates to $${fcf.toFixed(0)}M in annual FCF, providing ${fcfAdj} debt service capacity and enabling an aggressive de-leveraging schedule post-close.`,
      `The ${levAdj} (${lev.toFixed(1)}x Net Debt / EBITDA) affords a financial sponsor substantial room to introduce institutional leverage at standard buyout capital structures of 4–5x, without meaningfully stressing coverage ratios. At a $${mktCap.toFixed(0)}M public market capitalisation, the target falls within a buyout size range attractive to upper-middle-market and large-cap PE funds.`,
    ].join(' ')

    const levers = [
      `Margin expansion represents the most quantifiable near-term value creation lever. ${name}'s EBITDA margin of ${margin.toFixed(1)}% sits ${margin < 30 ? `${(30 - margin).toFixed(1)} percentage points below a 30% sector leadership threshold` : 'at sector-leading levels, with incremental upside through further scale'} — a 200–300 bps improvement through SG&A rationalisation, procurement savings, and real-estate footprint optimisation would add approximately $${(rev * 0.025).toFixed(0)}M–$${(rev * 0.03).toFixed(0)}M of incremental EBITDA with no revenue impact.`,
      `Revenue acceleration via product-led expansion and cross-sell into the existing customer base offers a second, compounding growth vector. With a gross margin of ${gm.toFixed(1)}%, upsell motions carry near-zero incremental cost, making them highly accretive to EBITDA at scale. International expansion — currently underrepresented relative to domestic revenue — and channel-partner programmes could sustain double-digit growth through the hold period.`,
      `A disciplined bolt-on M&A strategy targeting sub-$150M EV assets in adjacent ${sector} niches offers a third lever: acquired revenue typically trades at 6–8x EBITDA in the private market versus the platform's implied exit multiple, generating immediate arbitrage and accelerating capability roadmaps. Management retention and incentivisation through a meaningful co-invest programme will be critical to sustaining organic momentum post-close.`,
      `Working capital optimisation — particularly DSO reduction and deferred revenue monetisation — could release an estimated $${(rev * 0.02).toFixed(0)}M–$${(rev * 0.04).toFixed(0)}M in one-time cash, partially funding the equity check and improving day-one leverage metrics.`,
    ].join(' ')

    const risks = [
      `The primary fundamental risk is revenue concentration: if a small number of customers account for a disproportionate share of ${sym}'s $${rev.toFixed(0)}M revenue base, unexpected churn from one or two accounts could materially impair EBITDA and debt coverage in years one and two of the hold, when leverage is highest. Pre-close customer diligence and contract-length analysis are essential gating items.`,
      `Competitive intensity in the ${industry} market is rising, with well-capitalised incumbents and venture-backed challengers competing on price and feature velocity. Margin compression risk is real if ${name} lacks sufficient moat through switching costs, data network effects, or contractual lock-in; a thorough competitive positioning assessment should precede any indicative offer.`,
      lev > 0
        ? `Leverage at ${lev.toFixed(1)}x Net Debt / EBITDA at entry — expanding to approximately ${(lev + 3).toFixed(1)}x post-buyout — creates meaningful covenant risk in a scenario where EBITDA growth stalls for two or more consecutive quarters. Rising interest rates compress IRR more acutely at higher entry multiples; sensitivity analysis around a 150 bps rate shock is warranted.`
        : `While the net cash balance sheet ($${Math.abs(netDebt).toFixed(0)}M) is a near-term strength, the absence of historical leverage means management has limited experience operating under a sponsor-owned capital structure, which may introduce execution risk during the leverage-on phase of the buyout.`,
      `Macro and sector cyclicality poses a tail risk: ${sector} spending is sensitive to enterprise IT budget cycles, and a recession scenario reducing software/services budgets by 10–15% could push revenue growth negative, triggering covenant breaches and limiting exit optionality. The sponsor should size the equity cushion to absorb at least a 20% EBITDA haircut without breaching incurrence covenants.`,
    ].join(' ')

    const valuation = [
      `${sym} currently trades at approximately ${ev.toFixed(1)}x trailing EV/EBITDA on the public market. A control acquisition at a 15–20% premium to the 30-day VWAP would imply an entry multiple of ~${entryMult}x EBITDA, consistent with recent sponsor-led take-privates in the ${sector} sector where deal multiples have ranged from 12x to 18x depending on growth profile and ARR quality.`,
      `Underwriting to a base case 5-year hold, with EBITDA expanding from $${ebitda.toFixed(0)}M at entry to $${exitEbitda}M at exit (reflecting ~8% annual EBITDA CAGR driven by both revenue growth and margin improvement), and an exit at ${exitMult}x EV/EBITDA — a modest multiple compression from entry — implies an exit enterprise value of approximately $${exitEV}B.`,
      `Assuming 50% equity contribution and 50% senior secured debt at current market pricing (~SOFR + 375 bps), and accounting for transaction fees and OID, modelled equity returns are approximately 18–24% gross IRR and 2.0–2.5x MOIC over five years in the base case. The bull case (margin +300 bps above base, exit multiple held at entry) pushes IRR toward 28–32%; the downside case (flat EBITDA, exit multiple compression to ${(ev * 0.9).toFixed(1)}x) results in ~10% IRR and 1.3x MOIC — still above cost of capital.`,
      `Key value drivers at exit are multiple re-rating on improved growth quality and a potential strategic buyer premium (large-cap strategics in ${sector} have historically paid 20–30% above sponsor-to-sponsor prices for assets with strong recurring revenue and high switching costs). A dual-track exit process — IPO and strategic — should be evaluated beginning in year 3 of the hold.`,
    ].join(' ')

    return {
      'Investment Thesis':     thesis,
      'Value Creation Levers': levers,
      'Key Risks':             risks,
      'Valuation Snapshot':    valuation,
    }
  }

  const generateRationale = async () => {
    if (!company) return
    setLoadingAI(true)
    setAiError(null)
    try {
      const result = await generateAcquisitionRationale(company)
      setRationale(result)
    } catch (err) {
      console.error('AI error:', err)
      setAiError(err.message)
      setRationale(buildRuleBasedRationale(company))
    } finally {
      setLoadingAI(false)
    }
  }

  const addToPipeline = () => {
    const pl = JSON.parse(localStorage.getItem('dealflow_pipeline') || '[]')
    if (!pl.find(c => c.symbol === symbol)) {
      const updated = [...pl, { ...company, status: 'Screening', addedAt: Date.now() }]
      localStorage.setItem('dealflow_pipeline', JSON.stringify(updated))
    }
    setInPipeline(true)
  }

  const handleExport = async () => {
    setExportLoading(true)
    try {
      await exportToPDF(company, rationale)
    } catch (err) {
      console.error('PDF error:', err)
    } finally {
      setExportLoading(false)
    }
  }

  if (loadingData) {
    return (
      <div style={{ minHeight: '100vh', background: '#0a0e1a' }}>
        <Navbar />
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 24px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        </div>
      </div>
    )
  }

  if (!company) {
    return (
      <div style={{ minHeight: '100vh', background: '#0a0e1a' }}>
        <Navbar />
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '80px 24px', textAlign: 'center' }}>
          <p style={{ color: '#4a5568', fontSize: 15 }}>Company not found. <button onClick={() => navigate('/screener')} style={{ color: '#00a3ff', background: 'none', border: 'none', cursor: 'pointer' }}>Return to Screener</button></p>
        </div>
      </div>
    )
  }

  const dealScore = company.dealScore ?? calculateDealScore(company)

  return (
    <div style={{ minHeight: '100vh', background: '#0a0e1a' }}>
      <Navbar />

      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '24px 24px' }}>

        {/* Back + Actions bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <button
            onClick={() => navigate(-1)}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: 'none', border: 'none', color: '#4a5568', cursor: 'pointer',
              fontSize: 13, padding: 0, transition: 'color 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.color = '#94a3b8'}
            onMouseLeave={e => e.currentTarget.style.color = '#4a5568'}
          >
            <ArrowLeft size={15} />
            Back to Screener
          </button>

          <div style={{ display: 'flex', gap: 8 }}>
            {company.website && (
              <a
                href={company.website}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'flex', alignItems: 'center', gap: 5,
                  padding: '6px 14px', borderRadius: 7,
                  border: '1px solid #1e2d4a', background: 'transparent',
                  color: '#4a5568', fontSize: 12, textDecoration: 'none',
                  transition: 'all 0.15s',
                }}
                onMouseEnter={e => { e.currentTarget.style.color = '#94a3b8'; e.currentTarget.style.borderColor = '#2a3f5f' }}
                onMouseLeave={e => { e.currentTarget.style.color = '#4a5568'; e.currentTarget.style.borderColor = '#1e2d4a' }}
              >
                <Globe size={12} /> Website
              </a>
            )}
            <button
              onClick={addToPipeline}
              disabled={inPipeline}
              style={{
                display: 'flex', alignItems: 'center', gap: 5,
                padding: '6px 14px', borderRadius: 7,
                border: `1px solid ${inPipeline ? 'rgba(16,185,129,0.4)' : '#1e2d4a'}`,
                background: inPipeline ? 'rgba(16,185,129,0.1)' : 'transparent',
                color: inPipeline ? '#10b981' : '#4a5568',
                fontSize: 12, cursor: inPipeline ? 'default' : 'pointer',
                transition: 'all 0.15s',
              }}
            >
              <Plus size={12} />
              {inPipeline ? 'In Pipeline' : 'Add to Pipeline'}
            </button>
            <button
              onClick={handleExport}
              disabled={exportLoading || !rationale}
              style={{
                display: 'flex', alignItems: 'center', gap: 5,
                padding: '6px 14px', borderRadius: 7,
                border: '1px solid rgba(0,163,255,0.35)',
                background: 'rgba(0,163,255,0.08)',
                color: exportLoading || !rationale ? '#2d3f5f' : '#00a3ff',
                fontSize: 12, cursor: exportLoading || !rationale ? 'not-allowed' : 'pointer',
                transition: 'all 0.15s',
              }}
            >
              <Download size={12} />
              {exportLoading ? 'Exporting...' : 'Export PDF'}
            </button>
          </div>
        </div>

        {/* Company header */}
        <div
          style={{
            background: '#0f1629',
            border: '1px solid #1e2d4a',
            borderRadius: 12,
            padding: '20px 24px',
            marginBottom: 20,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {company.image && (
              <img
                src={company.image}
                alt={company.name}
                style={{ width: 44, height: 44, objectFit: 'contain', borderRadius: 8, background: '#111827', padding: 4 }}
                onError={e => e.target.style.display = 'none'}
              />
            )}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                <h1 style={{ fontSize: 20, fontWeight: 800, color: '#e2e8f0', letterSpacing: '-0.02em' }}>
                  {company.name}
                </h1>
                <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 11, fontWeight: 700, color: '#00a3ff', background: 'rgba(0,163,255,0.1)', padding: '2px 8px', borderRadius: 4, border: '1px solid rgba(0,163,255,0.2)' }}>
                  {company.symbol}
                </span>
                <SectorBadge sector={company.sector} />
              </div>
              <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                {company.price && (
                  <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 15, fontWeight: 700, color: '#e2e8f0' }}>
                    ${company.price?.toFixed(2)}
                  </span>
                )}
                {company.changePercent != null && (
                  <span style={{ fontSize: 12, color: company.changePercent >= 0 ? '#10b981' : '#ef4444', display: 'flex', alignItems: 'center', gap: 3 }}>
                    {company.changePercent >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                    {company.changePercent >= 0 ? '+' : ''}{company.changePercent?.toFixed(2)}%
                  </span>
                )}
                {company.employees && (
                  <span style={{ fontSize: 11, color: '#4a5568', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Users size={11} /> {Number(company.employees).toLocaleString()} employees
                  </span>
                )}
              </div>
            </div>
          </div>
          <DealScoreBadge score={dealScore} />
        </div>

        {/* Main 2-column layout */}
        <div style={{ display: 'grid', gridTemplateColumns: '420px 1fr', gap: 20, alignItems: 'flex-start' }}>

          {/* LEFT: Financial Snapshot */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Metrics grid */}
            <div style={{ background: '#0f1629', border: '1px solid #1e2d4a', borderRadius: 12, padding: '20px' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#4a5568', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 14 }}>
                Financial Snapshot
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <MetricCard
                  label="Revenue (TTM)"
                  value={formatRevenue(company.revenueM * 1e6)}
                  subtext={`${company.revenueGrowth > 0 ? '+' : ''}${company.revenueGrowth?.toFixed(1)}% YoY`}
                  icon={DollarSign}
                />
                <MetricCard
                  label="EBITDA (TTM)"
                  value={formatRevenue(company.ebitdaM * 1e6)}
                  subtext={`${company.ebitdaMargin?.toFixed(1)}% margin`}
                  valueColor={getMetricColor(company.ebitdaMargin, 'margin')}
                  icon={BarChart2}
                />
                <MetricCard
                  label="Free Cash Flow"
                  value={formatRevenue((company.freeCashFlowM || 0) * 1e6)}
                  subtext={company.fcfConversion ? `${company.fcfConversion?.toFixed(0)}% FCF conv.` : null}
                  valueColor={company.freeCashFlowM >= 0 ? '#10b981' : '#ef4444'}
                />
                <MetricCard
                  label="Net Debt"
                  value={formatRevenue((company.netDebtM || 0) * 1e6)}
                  subtext={company.leverage ? `${company.leverage?.toFixed(1)}x ND/EBITDA` : null}
                  valueColor={getMetricColor(company.leverage, 'leverage')}
                />
                <MetricCard
                  label="Gross Margin"
                  value={company.grossMargin ? `${company.grossMargin?.toFixed(1)}%` : '—'}
                  valueColor={getMetricColor(company.grossMargin, 'margin')}
                />
                <MetricCard
                  label="Market Cap"
                  value={formatRevenue(company.marketCapM * 1e6)}
                  subtext={company.evEbitda ? `${company.evEbitda?.toFixed(1)}x EV/EBITDA` : null}
                />
              </div>
            </div>

            {/* Vs. industry chart */}
            <div style={{ background: '#0f1629', border: '1px solid #1e2d4a', borderRadius: 12, padding: '20px' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#4a5568', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 14 }}>
                vs. Sector Average
              </div>
              <ComparisonChart company={company} />
            </div>

            {/* Revenue history */}
            {company.incomeHistory?.length > 0 && (
              <div style={{ background: '#0f1629', border: '1px solid #1e2d4a', borderRadius: 12, padding: '20px' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#4a5568', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 14 }}>
                  Revenue History
                </div>
                <RevenueHistoryChart history={company.incomeHistory} />
              </div>
            )}

            {/* Description */}
            {company.description && (
              <div style={{ background: '#0f1629', border: '1px solid #1e2d4a', borderRadius: 12, padding: '20px' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#4a5568', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>
                  Company Overview
                </div>
                <p style={{ fontSize: 12, color: '#64748b', lineHeight: 1.65, margin: 0 }}>
                  {company.description.slice(0, 400)}{company.description.length > 400 ? '...' : ''}
                </p>
              </div>
            )}
          </div>

          {/* RIGHT: AI Memo */}
          <div
            style={{
              background: '#0f1629',
              border: '1px solid #1e2d4a',
              borderRadius: 12,
              overflow: 'hidden',
              position: 'sticky',
              top: 76,
            }}
          >
            {/* Memo header */}
            <div
              style={{
                padding: '16px 24px',
                borderBottom: '1px solid #1e2d4a',
                background: '#0a0e1a',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0', marginBottom: 2 }}>
                  AI Acquisition Rationale
                </div>
                <div style={{ fontSize: 11, color: '#4a5568' }}>
                  Generated by Claude AI • Institutional PE analysis
                </div>
              </div>
              {!loadingAI && (
                <button
                  onClick={generateRationale}
                  style={{
                    padding: '5px 12px', borderRadius: 6,
                    border: '1px solid #1e2d4a', background: 'transparent',
                    color: '#4a5568', fontSize: 11, cursor: 'pointer',
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.color = '#94a3b8'; e.currentTarget.style.borderColor = '#2a3f5f' }}
                  onMouseLeave={e => { e.currentTarget.style.color = '#4a5568'; e.currentTarget.style.borderColor = '#1e2d4a' }}
                >
                  ↻ Regenerate
                </button>
              )}
            </div>

            {/* Memo content */}
            <div style={{ padding: '28px 24px' }}>
              {aiError && (
                <div style={{
                  marginBottom: 16, padding: '10px 14px', borderRadius: 7,
                  background: 'rgba(245,158,11,0.07)', border: '1px solid rgba(245,158,11,0.2)',
                  fontSize: 11, color: '#f59e0b', lineHeight: 1.5,
                }}>
                  {aiError.toLowerCase().includes('credit') || aiError.toLowerCase().includes('billing') ? (
                    <>
                      <strong>Anthropic account needs credits.</strong>{' '}
                      Add funds at{' '}
                      <a href="https://console.anthropic.com/settings/billing" target="_blank" rel="noopener noreferrer"
                        style={{ color: '#f59e0b', textDecoration: 'underline' }}>
                        console.anthropic.com/settings/billing
                      </a>
                      {' '}— showing rule-based analysis below.
                    </>
                  ) : (
                    <>
                      <strong>AI API unavailable</strong> — showing rule-based analysis.
                      {' '}<span style={{ color: '#4a5568' }}>{aiError}</span>
                    </>
                  )}
                </div>
              )}

              {loadingAI ? (
                <div>
                  <div style={{ fontSize: 11, color: '#4a5568', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 12, height: 12, border: '2px solid rgba(0,163,255,0.3)', borderTop: '2px solid #00a3ff', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} />
                    Generating acquisition analysis...
                  </div>
                  <SkeletonMemo />
                </div>
              ) : rationale ? (
                <>
                  {/* Disclaimer */}
                  <div style={{
                    marginBottom: 24, padding: '8px 14px', borderRadius: 7,
                    background: 'rgba(30,45,74,0.4)', border: '1px solid rgba(30,45,74,0.8)',
                    fontSize: 10, color: '#2d3f5f', fontFamily: 'IBM Plex Mono, monospace',
                  }}>
                    CONFIDENTIAL — FOR ILLUSTRATIVE PURPOSES ONLY. NOT INVESTMENT ADVICE.
                  </div>

                  {Object.entries(rationale).map(([title, content]) => (
                    <MemoSection key={title} title={title} content={content} />
                  ))}
                </>
              ) : (
                <div style={{ textAlign: 'center', padding: '48px 0', color: '#2d3f5f' }}>
                  <Zap size={32} color="#1e2d4a" style={{ marginBottom: 12 }} />
                  <p style={{ fontSize: 13 }}>Generating analysis...</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Spin keyframes */}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
