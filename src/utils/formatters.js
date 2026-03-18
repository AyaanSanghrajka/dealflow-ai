// Financial data formatting utilities — Bloomberg-style

export function formatRevenue(value) {
  if (value == null || isNaN(value)) return '—'
  const abs = Math.abs(value)
  if (abs >= 1e9) return `$${(value / 1e9).toFixed(1)}B`
  if (abs >= 1e6) return `$${(value / 1e6).toFixed(0)}M`
  if (abs >= 1e3) return `$${(value / 1e3).toFixed(0)}K`
  return `$${value.toFixed(0)}`
}

export function formatMarketCap(value) {
  if (value == null || isNaN(value)) return '—'
  const abs = Math.abs(value)
  if (abs >= 1e12) return `$${(value / 1e12).toFixed(2)}T`
  if (abs >= 1e9) return `$${(value / 1e9).toFixed(1)}B`
  if (abs >= 1e6) return `$${(value / 1e6).toFixed(0)}M`
  return `$${value.toFixed(0)}`
}

export function formatPercent(value, decimals = 1) {
  if (value == null || isNaN(value)) return '—'
  const sign = value > 0 ? '+' : ''
  return `${sign}${value.toFixed(decimals)}%`
}

export function formatMultiple(value, decimals = 1) {
  if (value == null || isNaN(value)) return '—'
  return `${value.toFixed(decimals)}x`
}

export function formatNumber(value, decimals = 1) {
  if (value == null || isNaN(value)) return '—'
  return value.toFixed(decimals)
}

export function formatGrowth(value) {
  if (value == null || isNaN(value)) return '—'
  const color = value > 0 ? '#10b981' : value < 0 ? '#ef4444' : '#94a3b8'
  return { text: `${value > 0 ? '+' : ''}${value.toFixed(1)}%`, color }
}

export function getMetricColor(value, type) {
  if (value == null || isNaN(value)) return '#94a3b8'
  switch (type) {
    case 'growth':
      return value >= 15 ? '#10b981' : value >= 5 ? '#f59e0b' : '#ef4444'
    case 'margin':
      return value >= 20 ? '#10b981' : value >= 10 ? '#f59e0b' : '#ef4444'
    case 'leverage':
      return value <= 2 ? '#10b981' : value <= 4 ? '#f59e0b' : '#ef4444'
    default:
      return '#e2e8f0'
  }
}
