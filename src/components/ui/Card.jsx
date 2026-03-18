// Reusable card components

export function Card({ children, className = '', style = {}, onClick, hoverable = false }) {
  const base = {
    background: '#111827',
    border: '1px solid #1e2d4a',
    borderRadius: '10px',
    transition: 'all 0.2s ease',
    ...style,
  }
  const hoverStyle = hoverable ? {
    cursor: 'pointer',
  } : {}

  return (
    <div
      style={{ ...base, ...hoverStyle }}
      className={className}
      onClick={onClick}
      onMouseEnter={hoverable ? e => {
        e.currentTarget.style.borderColor = '#2a3f5f'
        e.currentTarget.style.background = '#162033'
        e.currentTarget.style.transform = 'translateY(-1px)'
        e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.3)'
      } : undefined}
      onMouseLeave={hoverable ? e => {
        e.currentTarget.style.borderColor = '#1e2d4a'
        e.currentTarget.style.background = '#111827'
        e.currentTarget.style.transform = 'translateY(0)'
        e.currentTarget.style.boxShadow = 'none'
      } : undefined}
    >
      {children}
    </div>
  )
}

export function MetricCard({ label, value, subtext, valueColor = '#e2e8f0', icon: Icon }) {
  return (
    <div
      style={{
        background: '#111827',
        border: '1px solid #1e2d4a',
        borderRadius: '10px',
        padding: '16px 20px',
        transition: 'border-color 0.2s',
      }}
      onMouseEnter={e => e.currentTarget.style.borderColor = '#2a3f5f'}
      onMouseLeave={e => e.currentTarget.style.borderColor = '#1e2d4a'}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
        <span style={{ fontSize: 11, color: '#4a5568', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600 }}>
          {label}
        </span>
        {Icon && <Icon size={14} color="#4a5568" />}
      </div>
      <div style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 20, fontWeight: 600, color: valueColor, marginBottom: subtext ? 4 : 0 }}>
        {value}
      </div>
      {subtext && (
        <div style={{ fontSize: 11, color: '#4a5568' }}>{subtext}</div>
      )}
    </div>
  )
}
