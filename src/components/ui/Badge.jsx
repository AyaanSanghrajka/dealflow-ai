// Reusable badge/pill component for deal scores, sectors, and status labels

export function DealScoreBadge({ score }) {
  const getStyle = () => {
    if (score >= 71) return { bg: 'rgba(16,185,129,0.15)', border: '#10b981', text: '#10b981', glow: '0 0 10px rgba(16,185,129,0.4)' }
    if (score >= 41) return { bg: 'rgba(245,158,11,0.15)', border: '#f59e0b', text: '#f59e0b', glow: '0 0 10px rgba(245,158,11,0.4)' }
    return { bg: 'rgba(239,68,68,0.15)', border: '#ef4444', text: '#ef4444', glow: '0 0 10px rgba(239,68,68,0.4)' }
  }
  const s = getStyle()
  return (
    <span
      style={{
        background: s.bg,
        border: `1px solid ${s.border}`,
        color: s.text,
        boxShadow: s.glow,
        padding: '2px 10px',
        borderRadius: '9999px',
        fontFamily: 'IBM Plex Mono, monospace',
        fontSize: '12px',
        fontWeight: 600,
        letterSpacing: '0.05em',
        display: 'inline-block',
        minWidth: 44,
        textAlign: 'center',
      }}
    >
      {score}
    </span>
  )
}

export function SectorBadge({ sector }) {
  const colors = {
    Technology: { bg: 'rgba(0,163,255,0.15)', text: '#00a3ff', border: 'rgba(0,163,255,0.3)' },
    Healthcare: { bg: 'rgba(16,185,129,0.15)', text: '#10b981', border: 'rgba(16,185,129,0.3)' },
    Industrials: { bg: 'rgba(245,158,11,0.15)', text: '#f59e0b', border: 'rgba(245,158,11,0.3)' },
    Consumer: { bg: 'rgba(168,85,247,0.15)', text: '#a855f7', border: 'rgba(168,85,247,0.3)' },
    'Financial Services': { bg: 'rgba(245,197,24,0.15)', text: '#f5c518', border: 'rgba(245,197,24,0.3)' },
    Energy: { bg: 'rgba(251,146,60,0.15)', text: '#fb923c', border: 'rgba(251,146,60,0.3)' },
    default: { bg: 'rgba(148,163,184,0.15)', text: '#94a3b8', border: 'rgba(148,163,184,0.3)' },
  }
  const c = colors[sector] || colors.default
  return (
    <span
      style={{
        background: c.bg,
        border: `1px solid ${c.border}`,
        color: c.text,
        padding: '2px 8px',
        borderRadius: '4px',
        fontSize: '11px',
        fontWeight: 500,
        whiteSpace: 'nowrap',
      }}
    >
      {sector}
    </span>
  )
}

export function StatusBadge({ status }) {
  const map = {
    'Screening': { bg: 'rgba(0,163,255,0.15)', text: '#00a3ff' },
    'Under Review': { bg: 'rgba(245,158,11,0.15)', text: '#f59e0b' },
    'Priority Target': { bg: 'rgba(16,185,129,0.15)', text: '#10b981' },
    'Pass': { bg: 'rgba(239,68,68,0.15)', text: '#ef4444' },
  }
  const c = map[status] || map['Screening']
  return (
    <span
      style={{
        background: c.bg,
        color: c.text,
        padding: '2px 10px',
        borderRadius: '9999px',
        fontSize: '11px',
        fontWeight: 500,
      }}
    >
      {status}
    </span>
  )
}
