import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { TrendingUp, LayoutDashboard, Kanban, Menu, X } from 'lucide-react'

const NAV_ITEMS = [
  { label: 'Screener', path: '/screener', icon: LayoutDashboard },
  { label: 'Pipeline', path: '/pipeline', icon: Kanban },
]

export default function Navbar() {
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  const isActive = path => location.pathname === path

  return (
    <nav
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        background: 'rgba(10,14,26,0.92)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid #1e2d4a',
        padding: '0 24px',
        height: 60,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      {/* Logo */}
      <div
        style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}
        onClick={() => navigate('/')}
      >
        <div
          style={{
            width: 32,
            height: 32,
            background: 'linear-gradient(135deg, #0077cc, #00a3ff)',
            borderRadius: 8,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 12px rgba(0,163,255,0.4)',
          }}
        >
          <TrendingUp size={16} color="#fff" />
        </div>
        <span style={{ fontWeight: 700, fontSize: 16, color: '#e2e8f0', letterSpacing: '-0.02em' }}>
          DealFlow<span style={{ color: '#00a3ff' }}>AI</span>
        </span>
      </div>

      {/* Desktop Nav */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        {NAV_ITEMS.map(({ label, path, icon: Icon }) => (
          <button
            key={path}
            onClick={() => navigate(path)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 14px',
              borderRadius: 8,
              border: 'none',
              background: isActive(path) ? 'rgba(0,163,255,0.12)' : 'transparent',
              color: isActive(path) ? '#00a3ff' : '#94a3b8',
              fontSize: 13,
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => {
              if (!isActive(path)) {
                e.currentTarget.style.background = 'rgba(30,45,74,0.5)'
                e.currentTarget.style.color = '#e2e8f0'
              }
            }}
            onMouseLeave={e => {
              if (!isActive(path)) {
                e.currentTarget.style.background = 'transparent'
                e.currentTarget.style.color = '#94a3b8'
              }
            }}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}

        <div style={{ width: 1, height: 20, background: '#1e2d4a', margin: '0 8px' }} />

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '4px 12px',
            borderRadius: 20,
            background: 'rgba(0,163,255,0.1)',
            border: '1px solid rgba(0,163,255,0.2)',
            fontSize: 11,
            color: '#00a3ff',
            fontFamily: 'IBM Plex Mono, monospace',
            fontWeight: 600,
          }}
        >
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              background: '#00a3ff',
              boxShadow: '0 0 6px #00a3ff',
              animation: 'pulse 2s infinite',
            }}
          />
          LIVE
        </div>
      </div>
    </nav>
  )
}
