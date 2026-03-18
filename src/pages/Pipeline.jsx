import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Kanban, ExternalLink, Trash2, TrendingUp } from 'lucide-react'
import Navbar from '../components/layout/Navbar'
import { DealScoreBadge, SectorBadge } from '../components/ui/Badge'
import { formatRevenue } from '../utils/formatters'
import { calculateDealScore } from '../utils/dealScore'

const COLUMNS = [
  { id: 'Screening', label: 'Screening', color: '#00a3ff', desc: 'Initial candidates' },
  { id: 'Under Review', label: 'Under Review', color: '#f59e0b', desc: 'Diligence in progress' },
  { id: 'Priority Target', label: 'Priority Target', color: '#10b981', desc: 'High conviction' },
  { id: 'Pass', label: 'Pass', color: '#ef4444', desc: 'Declined' },
]

function DealCard({ company, onDragStart, onRemove, onClick }) {
  const score = company.dealScore ?? calculateDealScore(company)
  const cardRef = useRef(null)

  return (
    <div
      ref={cardRef}
      draggable
      onDragStart={e => onDragStart(e, company)}
      onClick={onClick}
      style={{
        background: '#111827',
        border: '1px solid #1e2d4a',
        borderRadius: 10,
        padding: '14px 16px',
        cursor: 'grab',
        marginBottom: 10,
        transition: 'all 0.2s',
        userSelect: 'none',
        boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = '#2a3f5f'
        e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.4)'
        e.currentTarget.style.transform = 'translateY(-1px)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = '#1e2d4a'
        e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.3)'
        e.currentTarget.style.transform = 'translateY(0)'
      }}
    >
      {/* Header row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0', marginBottom: 3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {company.name}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 10, fontWeight: 700, color: '#00a3ff', background: 'rgba(0,163,255,0.1)', padding: '1px 6px', borderRadius: 3 }}>
              {company.symbol}
            </span>
            <SectorBadge sector={company.sector} />
          </div>
        </div>
        <DealScoreBadge score={score} />
      </div>

      {/* Metrics row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
        <div style={{ background: 'rgba(10,14,26,0.5)', borderRadius: 6, padding: '7px 10px' }}>
          <div style={{ fontSize: 9, color: '#4a5568', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 2 }}>Revenue</div>
          <div style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 12, fontWeight: 600, color: '#94a3b8' }}>
            {formatRevenue(company.revenueM * 1e6)}
          </div>
        </div>
        <div style={{ background: 'rgba(10,14,26,0.5)', borderRadius: 6, padding: '7px 10px' }}>
          <div style={{ fontSize: 9, color: '#4a5568', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 2 }}>EBITDA Margin</div>
          <div style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 12, fontWeight: 600, color: company.ebitdaMargin >= 20 ? '#10b981' : '#94a3b8' }}>
            {company.ebitdaMargin != null ? `${company.ebitdaMargin.toFixed(1)}%` : '—'}
          </div>
        </div>
        <div style={{ background: 'rgba(10,14,26,0.5)', borderRadius: 6, padding: '7px 10px' }}>
          <div style={{ fontSize: 9, color: '#4a5568', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 2 }}>Growth</div>
          <div style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 12, fontWeight: 600, color: company.revenueGrowth >= 10 ? '#10b981' : company.revenueGrowth >= 0 ? '#94a3b8' : '#ef4444' }}>
            {company.revenueGrowth != null ? `${company.revenueGrowth > 0 ? '+' : ''}${company.revenueGrowth.toFixed(1)}%` : '—'}
          </div>
        </div>
        <div style={{ background: 'rgba(10,14,26,0.5)', borderRadius: 6, padding: '7px 10px' }}>
          <div style={{ fontSize: 9, color: '#4a5568', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 2 }}>Leverage</div>
          <div style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 12, fontWeight: 600, color: company.leverage <= 2 ? '#10b981' : company.leverage <= 4 ? '#f59e0b' : '#ef4444' }}>
            {company.leverage != null ? `${company.leverage.toFixed(1)}x` : '—'}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 10, color: '#2d3f5f', fontFamily: 'IBM Plex Mono, monospace' }}>
          Added {new Date(company.addedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        </span>
        <div style={{ display: 'flex', gap: 4 }}>
          <button
            onClick={e => { e.stopPropagation(); onClick() }}
            title="View analysis"
            style={{ background: 'none', border: 'none', color: '#2d3f5f', cursor: 'pointer', padding: 4, borderRadius: 4, transition: 'color 0.15s' }}
            onMouseEnter={e => e.currentTarget.style.color = '#00a3ff'}
            onMouseLeave={e => e.currentTarget.style.color = '#2d3f5f'}
          >
            <ExternalLink size={12} />
          </button>
          <button
            onClick={e => { e.stopPropagation(); onRemove(company.symbol) }}
            title="Remove from pipeline"
            style={{ background: 'none', border: 'none', color: '#2d3f5f', cursor: 'pointer', padding: 4, borderRadius: 4, transition: 'color 0.15s' }}
            onMouseEnter={e => e.currentTarget.style.color = '#ef4444'}
            onMouseLeave={e => e.currentTarget.style.color = '#2d3f5f'}
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>
    </div>
  )
}

function KanbanColumn({ column, companies, onDragStart, onDrop, onDragOver, onDragLeave, onRemove, onCardClick, isDragOver }) {
  return (
    <div
      onDragOver={e => { e.preventDefault(); onDragOver(column.id) }}
      onDrop={e => onDrop(e, column.id)}
      onDragLeave={onDragLeave}
      style={{
        flex: 1,
        minWidth: 220,
        background: isDragOver ? 'rgba(0,163,255,0.03)' : '#0f1629',
        border: `1px solid ${isDragOver ? 'rgba(0,163,255,0.4)' : '#1e2d4a'}`,
        borderRadius: 12,
        display: 'flex',
        flexDirection: 'column',
        transition: 'all 0.2s',
        boxShadow: isDragOver ? '0 0 20px rgba(0,163,255,0.08)' : 'none',
      }}
    >
      {/* Column header */}
      <div
        style={{
          padding: '14px 16px',
          borderBottom: '1px solid #1e2d4a',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: column.color, boxShadow: `0 0 6px ${column.color}` }} />
            <span style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0' }}>{column.label}</span>
          </div>
          <span style={{ fontSize: 10, color: '#4a5568' }}>{column.desc}</span>
        </div>
        <span
          style={{
            fontFamily: 'IBM Plex Mono, monospace',
            fontSize: 13,
            fontWeight: 700,
            color: column.color,
            background: `${column.color}20`,
            border: `1px solid ${column.color}40`,
            borderRadius: 20,
            padding: '2px 10px',
          }}
        >
          {companies.length}
        </span>
      </div>

      {/* Cards */}
      <div style={{ padding: '12px', flex: 1, overflowY: 'auto', minHeight: 200 }}>
        {companies.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '40px 16px',
              color: '#1e2d4a',
              fontSize: 12,
              border: '1px dashed #1e2d4a',
              borderRadius: 8,
            }}
          >
            <Kanban size={24} color="#1e2d4a" style={{ margin: '0 auto 8px' }} />
            Drop companies here
          </div>
        ) : (
          companies.map(c => (
            <DealCard
              key={c.symbol}
              company={c}
              onDragStart={onDragStart}
              onRemove={onRemove}
              onClick={() => onCardClick(c)}
            />
          ))
        )}
      </div>
    </div>
  )
}

export default function Pipeline() {
  const navigate = useNavigate()
  const [pipeline, setPipeline] = useState(() => {
    try { return JSON.parse(localStorage.getItem('dealflow_pipeline') || '[]') } catch { return [] }
  })
  const [dragging, setDragging] = useState(null)
  const [dragOverCol, setDragOverCol] = useState(null)

  const save = updated => {
    localStorage.setItem('dealflow_pipeline', JSON.stringify(updated))
    setPipeline(updated)
  }

  const onDragStart = (e, company) => {
    setDragging(company)
    e.dataTransfer.effectAllowed = 'move'
  }

  const onDrop = (e, colId) => {
    e.preventDefault()
    if (!dragging) return
    const updated = pipeline.map(c =>
      c.symbol === dragging.symbol ? { ...c, status: colId } : c
    )
    save(updated)
    setDragging(null)
    setDragOverCol(null)
  }

  const onDragLeave = () => setDragOverCol(null)

  const onRemove = symbol => {
    save(pipeline.filter(c => c.symbol !== symbol))
  }

  const totalByColumn = colId => pipeline.filter(c => c.status === colId).length

  return (
    <div style={{ minHeight: '100vh', background: '#0a0e1a' }}>
      <Navbar />

      <div style={{ maxWidth: 1400, margin: '0 auto', padding: '24px 24px' }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: '#e2e8f0', letterSpacing: '-0.03em', marginBottom: 4 }}>
              Deal Pipeline
            </h1>
            <p style={{ fontSize: 13, color: '#4a5568' }}>
              Drag and drop companies between stages. Click any card to view the full analysis.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <div style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 12, color: '#4a5568' }}>
              {pipeline.length} total deals
            </div>
            <button
              onClick={() => navigate('/screener')}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '7px 16px', borderRadius: 8,
                border: '1px solid rgba(0,163,255,0.35)',
                background: 'rgba(0,163,255,0.08)',
                color: '#00a3ff', fontSize: 12, cursor: 'pointer',
                transition: 'all 0.2s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,163,255,0.15)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(0,163,255,0.08)'}
            >
              <TrendingUp size={13} />
              Add from Screener
            </button>
          </div>
        </div>

        {/* Empty state */}
        {pipeline.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '100px 24px' }}>
            <div style={{ width: 72, height: 72, background: 'rgba(0,163,255,0.08)', border: '1px solid rgba(0,163,255,0.15)', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
              <Kanban size={32} color="#1e3a5f" />
            </div>
            <div style={{ fontSize: 16, fontWeight: 600, color: '#2d3f5f', marginBottom: 8 }}>
              Your pipeline is empty
            </div>
            <p style={{ fontSize: 13, color: '#1e2d4a', marginBottom: 24 }}>
              Run a screen and click "+ Pipeline" on any company to start building your deal pipeline.
            </p>
            <button
              onClick={() => navigate('/screener')}
              style={{
                padding: '10px 24px', borderRadius: 8,
                border: '1px solid rgba(0,163,255,0.35)',
                background: 'linear-gradient(135deg, #0077cc, #00a3ff)',
                color: '#fff', fontSize: 13, fontWeight: 600,
                cursor: 'pointer', boxShadow: '0 0 20px rgba(0,163,255,0.25)',
              }}
            >
              Open Deal Screener
            </button>
          </div>
        ) : (
          /* Kanban board */
          <div style={{ display: 'flex', gap: 16, overflowX: 'auto', paddingBottom: 16, alignItems: 'flex-start' }}>
            {COLUMNS.map(col => (
              <KanbanColumn
                key={col.id}
                column={col}
                companies={pipeline.filter(c => c.status === col.id)}
                onDragStart={onDragStart}
                onDrop={onDrop}
                onDragOver={colId => setDragOverCol(colId)}
                onDragLeave={onDragLeave}
                onRemove={onRemove}
                onCardClick={c => navigate(`/company/${c.symbol}`, { state: { company: c } })}
                isDragOver={dragOverCol === col.id}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
