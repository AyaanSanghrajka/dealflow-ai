import { LineChart, Line, ResponsiveContainer, Tooltip } from 'recharts'

export default function SparklineChart({ data, color = '#00a3ff' }) {
  if (!data || data.length < 2) {
    return (
      <div style={{
        width: 80,
        height: 28,
        background: 'rgba(30,45,74,0.3)',
        borderRadius: 3,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <span style={{ fontSize: 9, color: '#2d3f5f' }}>N/A</span>
      </div>
    )
  }

  return (
    <div style={{ width: 80, height: 28 }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <Line
            type="monotone"
            dataKey="revenue"
            stroke={color}
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
          />
          <Tooltip
            contentStyle={{
              background: '#0f1629',
              border: '1px solid #1e2d4a',
              borderRadius: 4,
              fontSize: 10,
              color: '#e2e8f0',
              padding: '4px 8px',
            }}
            formatter={v => [`$${v?.toFixed(0)}M`, 'Revenue']}
            labelStyle={{ color: '#4a5568', fontSize: 9 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
