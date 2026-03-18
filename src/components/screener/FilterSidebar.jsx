import { useState } from 'react'
import { SlidersHorizontal, RotateCcw } from 'lucide-react'
import { PrimaryButton, GhostButton } from '../ui/Button'
import { formatRevenue } from '../../utils/formatters'

const SECTORS = ['All', 'Technology', 'Healthcare', 'Industrials', 'Consumer', 'Financial Services', 'Energy']

const DEFAULTS = {
  sector: 'All',
  revenueMin: 10,
  revenueMax: 5000,
  ebitdaMarginMin: -20,
  ebitdaMarginMax: 60,
  growthMin: -10,
  growthMax: 50,
  leverageMax: 6,
  marketCapMin: 100,
  marketCapMax: 10000,
}

function RangeSlider({ label, min, max, valueMin, valueMax, onChangeMin, onChangeMax, format, unit = '' }) {
  return (
    <div style={{ marginBottom: 22 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: '#4a5568', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          {label}
        </span>
        <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 11, color: '#00a3ff' }}>
          {format ? format(valueMin) : `${valueMin}${unit}`} – {format ? format(valueMax) : `${valueMax}${unit}`}
        </span>
      </div>
      <div style={{ position: 'relative', marginBottom: 4 }}>
        <input
          type="range"
          min={min}
          max={max}
          value={valueMin}
          onChange={e => {
            const v = parseFloat(e.target.value)
            if (v < valueMax) onChangeMin(v)
          }}
          style={{ width: '100%', marginBottom: 6 }}
        />
        <input
          type="range"
          min={min}
          max={max}
          value={valueMax}
          onChange={e => {
            const v = parseFloat(e.target.value)
            if (v > valueMin) onChangeMax(v)
          }}
          style={{ width: '100%' }}
        />
      </div>
    </div>
  )
}

function SingleSlider({ label, min, max, value, onChange, unit = '', format }) {
  return (
    <div style={{ marginBottom: 22 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: '#4a5568', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          {label}
        </span>
        <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 11, color: '#00a3ff' }}>
          ≤ {format ? format(value) : `${value}${unit}`}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={0.1}
        value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
        style={{ width: '100%' }}
      />
    </div>
  )
}

export default function FilterSidebar({ filters, onChange, onRun, loading }) {
  const update = (key, val) => onChange({ ...filters, [key]: val })

  const reset = () => onChange({ ...DEFAULTS })

  return (
    <div
      style={{
        width: 280,
        flexShrink: 0,
        background: '#0f1629',
        border: '1px solid #1e2d4a',
        borderRadius: 12,
        display: 'flex',
        flexDirection: 'column',
        height: 'fit-content',
        position: 'sticky',
        top: 76,
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '16px 20px',
          borderBottom: '1px solid #1e2d4a',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <SlidersHorizontal size={14} color="#00a3ff" />
          <span style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0' }}>Screening Filters</span>
        </div>
        <button
          onClick={reset}
          style={{ background: 'none', border: 'none', color: '#4a5568', cursor: 'pointer', padding: 4, borderRadius: 4 }}
          title="Reset filters"
          onMouseEnter={e => e.currentTarget.style.color = '#94a3b8'}
          onMouseLeave={e => e.currentTarget.style.color = '#4a5568'}
        >
          <RotateCcw size={13} />
        </button>
      </div>

      {/* Filters */}
      <div style={{ padding: '20px', flex: 1, overflowY: 'auto' }}>

        {/* Sector */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: '#4a5568', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>
            Sector
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {SECTORS.map(s => (
              <button
                key={s}
                onClick={() => update('sector', s)}
                style={{
                  padding: '4px 10px',
                  borderRadius: 6,
                  border: `1px solid ${filters.sector === s ? 'rgba(0,163,255,0.5)' : '#1e2d4a'}`,
                  background: filters.sector === s ? 'rgba(0,163,255,0.12)' : 'transparent',
                  color: filters.sector === s ? '#00a3ff' : '#4a5568',
                  fontSize: 12,
                  fontWeight: 500,
                  cursor: 'pointer',
                  transition: 'all 0.15s',
                }}
                onMouseEnter={e => {
                  if (filters.sector !== s) { e.currentTarget.style.borderColor = '#2a3f5f'; e.currentTarget.style.color = '#94a3b8' }
                }}
                onMouseLeave={e => {
                  if (filters.sector !== s) { e.currentTarget.style.borderColor = '#1e2d4a'; e.currentTarget.style.color = '#4a5568' }
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div style={{ width: '100%', height: 1, background: '#1e2d4a', marginBottom: 20 }} />

        {/* Revenue range */}
        <RangeSlider
          label="Revenue ($M)"
          min={10}
          max={5000}
          valueMin={filters.revenueMin}
          valueMax={filters.revenueMax}
          onChangeMin={v => update('revenueMin', v)}
          onChangeMax={v => update('revenueMax', v)}
          format={v => v >= 1000 ? `$${(v / 1000).toFixed(1)}B` : `$${v}M`}
        />

        {/* Market cap range */}
        <RangeSlider
          label="Market Cap ($M)"
          min={100}
          max={10000}
          valueMin={filters.marketCapMin}
          valueMax={filters.marketCapMax}
          onChangeMin={v => update('marketCapMin', v)}
          onChangeMax={v => update('marketCapMax', v)}
          format={v => v >= 1000 ? `$${(v / 1000).toFixed(1)}B` : `$${v}M`}
        />

        {/* EBITDA margin */}
        <RangeSlider
          label="EBITDA Margin"
          min={-20}
          max={60}
          valueMin={filters.ebitdaMarginMin}
          valueMax={filters.ebitdaMarginMax}
          onChangeMin={v => update('ebitdaMarginMin', v)}
          onChangeMax={v => update('ebitdaMarginMax', v)}
          unit="%"
        />

        {/* Revenue growth */}
        <RangeSlider
          label="Revenue Growth (YoY)"
          min={-10}
          max={50}
          valueMin={filters.growthMin}
          valueMax={filters.growthMax}
          onChangeMin={v => update('growthMin', v)}
          onChangeMax={v => update('growthMax', v)}
          unit="%"
        />

        {/* Leverage */}
        <SingleSlider
          label="Max Leverage (ND/EBITDA)"
          min={0}
          max={10}
          value={filters.leverageMax}
          onChange={v => update('leverageMax', v)}
          unit="x"
        />
      </div>

      {/* Run button */}
      <div style={{ padding: '16px 20px', borderTop: '1px solid #1e2d4a' }}>
        <PrimaryButton
          onClick={onRun}
          loading={loading}
          style={{ width: '100%' }}
          className="w-full"
        >
          {loading ? 'Screening...' : 'Run Screen'}
        </PrimaryButton>
      </div>
    </div>
  )
}

export { DEFAULTS }
