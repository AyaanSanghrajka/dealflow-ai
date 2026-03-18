// Skeleton loading components for tables, cards, and detail views

const shimmerStyle = {
  background: 'linear-gradient(90deg, rgba(30,45,74,0.5) 25%, rgba(42,63,95,0.6) 50%, rgba(30,45,74,0.5) 75%)',
  backgroundSize: '200% 100%',
  animation: 'skeleton-shimmer 1.5s infinite',
  borderRadius: '4px',
}

export function SkeletonLine({ width = '100%', height = 14, style = {} }) {
  return <div style={{ ...shimmerStyle, width, height, ...style }} />
}

export function SkeletonTableRow() {
  return (
    <tr style={{ borderBottom: '1px solid #1e2d4a' }}>
      {[80, 60, 90, 70, 70, 70, 70, 50].map((w, i) => (
        <td key={i} style={{ padding: '14px 12px' }}>
          <SkeletonLine width={`${w}%`} />
        </td>
      ))}
    </tr>
  )
}

export function SkeletonCard() {
  return (
    <div style={{ background: '#111827', border: '1px solid #1e2d4a', borderRadius: 10, padding: 20 }}>
      <SkeletonLine width="40%" height={11} style={{ marginBottom: 10 }} />
      <SkeletonLine width="60%" height={22} style={{ marginBottom: 6 }} />
      <SkeletonLine width="30%" height={11} />
    </div>
  )
}

export function SkeletonMemo() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {[1, 2, 3, 4].map(i => (
        <div key={i}>
          <SkeletonLine width="35%" height={16} style={{ marginBottom: 12 }} />
          <SkeletonLine width="100%" height={13} style={{ marginBottom: 8 }} />
          <SkeletonLine width="95%" height={13} style={{ marginBottom: 8 }} />
          <SkeletonLine width="88%" height={13} style={{ marginBottom: 8 }} />
          <SkeletonLine width="72%" height={13} />
        </div>
      ))}
    </div>
  )
}
