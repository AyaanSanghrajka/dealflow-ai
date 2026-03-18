import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, AlertCircle, ArrowUpDown, ChevronUp, ChevronDown, Plus, Clock, Database, Info } from 'lucide-react'
import Navbar from '../components/layout/Navbar'
import FilterSidebar, { DEFAULTS } from '../components/screener/FilterSidebar'
import SparklineChart from '../components/screener/SparklineChart'
import { DealScoreBadge, SectorBadge } from '../components/ui/Badge'
import { SkeletonTableRow } from '../components/ui/LoadingSkeleton'
import { screenCompanies } from '../services/fmpApi'
import { MOCK_COMPANIES } from '../data/mockData'
import { calculateDealScore } from '../utils/dealScore'
import { formatRevenue, formatPercent, formatMultiple, getMetricColor } from '../utils/formatters'

const COLUMNS = [
  { key: 'name', label: 'Company', sortable: true, width: '20%' },
  { key: 'sector', label: 'Sector', sortable: true, width: '12%' },
  { key: 'revenueM', label: 'Revenue', sortable: true, width: '10%' },
  { key: 'ebitdaMargin', label: 'EBITDA Margin', sortable: true, width: '12%' },
  { key: 'revenueGrowth', label: 'Growth', sortable: true, width: '9%' },
  { key: 'leverage', label: 'ND/EBITDA', sortable: true, width: '10%' },
  { key: 'trend', label: '3Y Trend', sortable: false, width: '8%' },
  { key: 'dealScore', label: 'Deal Score', sortable: true, width: '10%' },
  { key: 'actions', label: '', sortable: false, width: '9%' },
]

function EmptyState({ hasSearched }) {
  return (
    <tr>
      <td colSpan={9}>
        <div style={{ padding: '64px 24px', textAlign: 'center' }}>
          <div
            style={{
              width: 64,
              height: 64,
              background: 'rgba(0,163,255,0.08)',
              border: '1px solid rgba(0,163,255,0.15)',
              borderRadius: 16,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px',
            }}
          >
            <Search size={28} color="#1e3a5f" />
          </div>
          <div style={{ fontSize: 15, fontWeight: 600, color: '#2d3f5f', marginBottom: 8 }}>
            {hasSearched ? 'No companies match your criteria' : 'Set filters and run a screen'}
          </div>
          <div style={{ fontSize: 13, color: '#1e2d4a' }}>
            {hasSearched
              ? 'Try widening your revenue range or adjusting margin thresholds'
              : 'Adjust the criteria on the left and click Run Screen'}
          </div>
        </div>
      </td>
    </tr>
  )
}

export default function Screener() {
  const navigate = useNavigate()
  const [filters, setFilters] = useState({ ...DEFAULTS })
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  // dataSource: null | 'live' | 'cache' | 'stale_cache' | 'demo'
  const [dataSource, setDataSource] = useState(null)
  const [hasSearched, setHasSearched] = useState(false)
  const [sortKey, setSortKey] = useState('dealScore')
  const [sortDir, setSortDir] = useState('desc')
  const [pipeline, setPipeline] = useState(() => {
    try { return JSON.parse(localStorage.getItem('dealflow_pipeline') || '[]') } catch { return [] }
  })

  const handleSort = key => {
    if (!COLUMNS.find(c => c.key === key)?.sortable) return
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('desc') }
  }

  const sorted = [...results].sort((a, b) => {
    const v1 = a[sortKey] ?? -Infinity
    const v2 = b[sortKey] ?? -Infinity
    return sortDir === 'asc' ? v1 - v2 : v2 - v1
  })

  const runScreen = useCallback(async () => {
    setLoading(true)
    setDataSource(null)
    setHasSearched(true)

    try {
      const { companies, fromCache } = await screenCompanies(filters)
      const scored = companies.map(c => ({ ...c, dealScore: calculateDealScore(c) }))
      setResults(scored)
      setDataSource(fromCache === 'stale' ? 'stale_cache' : fromCache ? 'cache' : 'live')
    } catch (err) {
      console.error('Screen error:', err)
      // Fall back to mock data so the screen is never blank
      const fallback = MOCK_COMPANIES
        .filter(c => {
          if (filters.sector !== 'All' && c.sector !== filters.sector) return false
          if (c.revenueM < filters.revenueMin || c.revenueM > filters.revenueMax) return false
          return true
        })
        .map(c => ({ ...c, dealScore: calculateDealScore(c) }))
      setResults(fallback)
      setDataSource('demo')
    } finally {
      setLoading(false)
    }
  }, [filters])

  const addToPipeline = (company, e) => {
    e.stopPropagation()
    const existing = JSON.parse(localStorage.getItem('dealflow_pipeline') || '[]')
    if (existing.find(c => c.symbol === company.symbol)) return
    const updated = [...existing, { ...company, status: 'Screening', addedAt: Date.now() }]
    localStorage.setItem('dealflow_pipeline', JSON.stringify(updated))
    setPipeline(updated)
  }

  const inPipeline = symbol => pipeline.some(c => c.symbol === symbol)

  const SortIcon = ({ col }) => {
    if (!col.sortable) return null
    if (sortKey !== col.key) return <ArrowUpDown size={11} color="#2d3f5f" style={{ marginLeft: 4 }} />
    return sortDir === 'asc'
      ? <ChevronUp size={11} color="#00a3ff" style={{ marginLeft: 4 }} />
      : <ChevronDown size={11} color="#00a3ff" style={{ marginLeft: 4 }} />
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0a0e1a' }}>
      <Navbar />

      <div style={{ maxWidth: 1400, margin: '0 auto', padding: '24px 24px' }}>

        {/* Page header */}
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: '#e2e8f0', letterSpacing: '-0.03em', marginBottom: 4 }}>
            Deal Screener
          </h1>
          <p style={{ fontSize: 13, color: '#4a5568' }}>
            Screen US public companies against your investment criteria. Click any row to view the full AI acquisition memo.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>
          {/* Sidebar */}
          <FilterSidebar
            filters={filters}
            onChange={setFilters}
            onRun={runScreen}
            loading={loading}
          />

          {/* Results */}
          <div style={{ flex: 1, minWidth: 0 }}>

            {/* Data-source notice banners — three distinct states */}
            {dataSource === 'cache' && (
              <div style={{
                marginBottom: 16, padding: '9px 14px',
                background: 'rgba(245,197,24,0.07)', border: '1px solid rgba(245,197,24,0.18)',
                borderRadius: 8, display: 'flex', alignItems: 'center', gap: 10,
                fontSize: 12, color: '#f5c518',
              }}>
                <Database size={13} style={{ flexShrink: 0 }} />
                <span>
                  <strong>Loaded from cache</strong> — results from your previous screen (≤30 min ago).{' '}
                  <button
                    onClick={() => { sessionStorage.clear(); runScreen() }}
                    style={{ background: 'none', border: 'none', color: '#f5c518', cursor: 'pointer',
                      textDecoration: 'underline', fontSize: 12, padding: 0 }}
                  >
                    Force refresh
                  </button>
                </span>
              </div>
            )}

            {dataSource === 'stale_cache' && (
              <div style={{
                marginBottom: 16, padding: '9px 14px',
                background: 'rgba(245,158,11,0.07)', border: '1px solid rgba(245,158,11,0.2)',
                borderRadius: 8, display: 'flex', alignItems: 'center', gap: 10,
                fontSize: 12, color: '#f59e0b',
              }}>
                <Clock size={13} style={{ flexShrink: 0 }} />
                <span>
                  <strong>API rate limit reached</strong> — showing your most recent cached results.
                  These may not match current filters exactly. Wait ~60 s then{' '}
                  <button
                    onClick={runScreen}
                    style={{ background: 'none', border: 'none', color: '#f59e0b', cursor: 'pointer',
                      textDecoration: 'underline', fontSize: 12, padding: 0 }}
                  >
                    retry
                  </button>
                  .
                </span>
              </div>
            )}

            {dataSource === 'demo' && (
              <div style={{
                marginBottom: 16, padding: '9px 14px',
                background: 'rgba(74,85,104,0.15)', border: '1px solid rgba(74,85,104,0.25)',
                borderRadius: 8, display: 'flex', alignItems: 'center', gap: 10,
                fontSize: 12, color: '#718096',
              }}>
                <Info size={13} style={{ flexShrink: 0 }} />
                <span>
                  <strong>Demo data</strong> — FMP API unavailable right now. Showing sample companies.
                  Check your <code style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 11 }}>VITE_FMP_API_KEY</code> in{' '}
                  <code style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 11 }}>.env</code>.
                </span>
              </div>
            )}

            {/* Results count */}
            {hasSearched && !loading && (
              <div style={{ marginBottom: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 12, color: '#4a5568' }}>
                  <span style={{ color: '#e2e8f0', fontWeight: 600, fontFamily: 'IBM Plex Mono, monospace' }}>
                    {results.length}
                  </span>
                  {' '}companies matched
                  {dataSource === 'demo' && <span style={{ color: '#4a5568' }}> (demo data)</span>}
                  {dataSource === 'cache' && <span style={{ color: '#4a5568' }}> (cached)</span>}
                  {dataSource === 'stale_cache' && <span style={{ color: '#4a5568' }}> (cached)</span>}
                </span>
                <span style={{ fontSize: 11, color: '#2d3f5f', fontFamily: 'IBM Plex Mono, monospace' }}>
                  Sorted by: {sortKey} {sortDir === 'desc' ? '↓' : '↑'}
                </span>
              </div>
            )}

            {/* Table */}
            <div
              style={{
                background: '#0f1629',
                border: '1px solid #1e2d4a',
                borderRadius: 12,
                overflow: 'hidden',
              }}
            >
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 800 }}>
                  <thead>
                    <tr style={{ background: '#0a0e1a', borderBottom: '1px solid #1e2d4a' }}>
                      {COLUMNS.map(col => (
                        <th
                          key={col.key}
                          onClick={() => handleSort(col.key)}
                          style={{
                            padding: '11px 12px',
                            textAlign: 'left',
                            fontSize: 10,
                            fontWeight: 700,
                            color: sortKey === col.key ? '#00a3ff' : '#4a5568',
                            textTransform: 'uppercase',
                            letterSpacing: '0.08em',
                            whiteSpace: 'nowrap',
                            cursor: col.sortable ? 'pointer' : 'default',
                            userSelect: 'none',
                            width: col.width,
                          }}
                        >
                          <span style={{ display: 'inline-flex', alignItems: 'center' }}>
                            {col.label}
                            <SortIcon col={col} />
                          </span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {loading
                      ? Array.from({ length: 8 }).map((_, i) => <SkeletonTableRow key={i} />)
                      : sorted.length === 0
                        ? <EmptyState hasSearched={hasSearched} />
                        : sorted.map((company, i) => (
                          <tr
                            key={company.symbol}
                            onClick={() => navigate(`/company/${company.symbol}`, { state: { company } })}
                            style={{
                              background: i % 2 === 0 ? 'transparent' : 'rgba(15,22,41,0.4)',
                              borderBottom: '1px solid rgba(30,45,74,0.5)',
                              cursor: 'pointer',
                              transition: 'background 0.15s',
                            }}
                            onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,163,255,0.04)'}
                            onMouseLeave={e => e.currentTarget.style.background = i % 2 === 0 ? 'transparent' : 'rgba(15,22,41,0.4)'}
                          >
                            {/* Company name + ticker */}
                            <td style={{ padding: '12px 12px' }}>
                              <div style={{ fontWeight: 600, fontSize: 13, color: '#e2e8f0', marginBottom: 2 }}>
                                {company.name}
                              </div>
                              <span
                                style={{
                                  fontFamily: 'IBM Plex Mono, monospace',
                                  fontSize: 10,
                                  fontWeight: 600,
                                  color: '#00a3ff',
                                  background: 'rgba(0,163,255,0.1)',
                                  padding: '1px 6px',
                                  borderRadius: 3,
                                  border: '1px solid rgba(0,163,255,0.15)',
                                }}
                              >
                                {company.symbol}
                              </span>
                            </td>

                            {/* Sector */}
                            <td style={{ padding: '12px 12px' }}>
                              <SectorBadge sector={company.sector} />
                            </td>

                            {/* Revenue */}
                            <td style={{ padding: '12px 12px' }}>
                              <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 12, color: '#94a3b8' }}>
                                {formatRevenue(company.revenueM * 1e6)}
                              </span>
                            </td>

                            {/* EBITDA margin */}
                            <td style={{ padding: '12px 12px' }}>
                              <span
                                style={{
                                  fontFamily: 'IBM Plex Mono, monospace',
                                  fontSize: 12,
                                  color: getMetricColor(company.ebitdaMargin, 'margin'),
                                }}
                              >
                                {company.ebitdaMargin != null ? `${company.ebitdaMargin.toFixed(1)}%` : '—'}
                              </span>
                            </td>

                            {/* Growth */}
                            <td style={{ padding: '12px 12px' }}>
                              <span
                                style={{
                                  fontFamily: 'IBM Plex Mono, monospace',
                                  fontSize: 12,
                                  color: getMetricColor(company.revenueGrowth, 'growth'),
                                }}
                              >
                                {company.revenueGrowth != null
                                  ? `${company.revenueGrowth > 0 ? '+' : ''}${company.revenueGrowth.toFixed(1)}%`
                                  : '—'}
                              </span>
                            </td>

                            {/* Leverage */}
                            <td style={{ padding: '12px 12px' }}>
                              <span
                                style={{
                                  fontFamily: 'IBM Plex Mono, monospace',
                                  fontSize: 12,
                                  color: getMetricColor(company.leverage, 'leverage'),
                                }}
                              >
                                {company.leverage != null ? `${company.leverage.toFixed(1)}x` : '—'}
                              </span>
                            </td>

                            {/* Sparkline */}
                            <td style={{ padding: '12px 12px' }}>
                              <SparklineChart
                                data={company.revenueHistory}
                                color={company.revenueGrowth >= 0 ? '#10b981' : '#ef4444'}
                              />
                            </td>

                            {/* Deal Score */}
                            <td style={{ padding: '12px 12px' }}>
                              <DealScoreBadge score={company.dealScore} />
                            </td>

                            {/* Add to pipeline */}
                            <td style={{ padding: '12px 12px' }} onClick={e => e.stopPropagation()}>
                              <button
                                onClick={e => addToPipeline(company, e)}
                                disabled={inPipeline(company.symbol)}
                                title={inPipeline(company.symbol) ? 'In pipeline' : 'Add to pipeline'}
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4,
                                  padding: '4px 8px',
                                  borderRadius: 5,
                                  border: `1px solid ${inPipeline(company.symbol) ? 'rgba(16,185,129,0.3)' : '#1e2d4a'}`,
                                  background: inPipeline(company.symbol) ? 'rgba(16,185,129,0.1)' : 'transparent',
                                  color: inPipeline(company.symbol) ? '#10b981' : '#4a5568',
                                  fontSize: 11,
                                  cursor: inPipeline(company.symbol) ? 'default' : 'pointer',
                                  transition: 'all 0.15s',
                                }}
                                onMouseEnter={e => {
                                  if (!inPipeline(company.symbol)) {
                                    e.currentTarget.style.borderColor = '#2a3f5f'
                                    e.currentTarget.style.color = '#94a3b8'
                                  }
                                }}
                                onMouseLeave={e => {
                                  if (!inPipeline(company.symbol)) {
                                    e.currentTarget.style.borderColor = '#1e2d4a'
                                    e.currentTarget.style.color = '#4a5568'
                                  }
                                }}
                              >
                                <Plus size={11} />
                                {inPipeline(company.symbol) ? 'Added' : 'Pipeline'}
                              </button>
                            </td>
                          </tr>
                        ))
                    }
                  </tbody>
                </table>
              </div>
            </div>

            {/* Table footer */}
            {!loading && results.length > 0 && (
              <div style={{ marginTop: 10, display: 'flex', justifyContent: 'flex-end' }}>
                <span style={{ fontSize: 10, color: '#2d3f5f', fontFamily: 'IBM Plex Mono, monospace' }}>
                  Data: Financial Modeling Prep API • Click any row for full analysis
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
