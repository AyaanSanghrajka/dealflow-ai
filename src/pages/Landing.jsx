import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { TrendingUp, Zap, Shield, BarChart3, ArrowRight, ChevronRight, Activity } from 'lucide-react'

// Animated particle grid canvas
function ParticleCanvas() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    let w = canvas.width = window.innerWidth
    let h = canvas.height = window.innerHeight

    const handleResize = () => {
      w = canvas.width = window.innerWidth
      h = canvas.height = window.innerHeight
    }
    window.addEventListener('resize', handleResize)

    const COLS = Math.floor(w / 60)
    const ROWS = Math.floor(h / 60)
    const dots = []

    for (let i = 0; i <= COLS; i++) {
      for (let j = 0; j <= ROWS; j++) {
        dots.push({
          x: i * (w / COLS),
          y: j * (h / ROWS),
          opacity: Math.random() * 0.4 + 0.05,
          phase: Math.random() * Math.PI * 2,
          speed: Math.random() * 0.008 + 0.004,
        })
      }
    }

    let frame = 0
    let animId
    const render = () => {
      ctx.clearRect(0, 0, w, h)
      frame++

      // Grid lines
      ctx.strokeStyle = 'rgba(0,163,255,0.04)'
      ctx.lineWidth = 1
      for (let i = 0; i <= COLS; i++) {
        ctx.beginPath()
        ctx.moveTo(i * (w / COLS), 0)
        ctx.lineTo(i * (w / COLS), h)
        ctx.stroke()
      }
      for (let j = 0; j <= ROWS; j++) {
        ctx.beginPath()
        ctx.moveTo(0, j * (h / ROWS))
        ctx.lineTo(w, j * (h / ROWS))
        ctx.stroke()
      }

      // Animated intersection dots
      dots.forEach(d => {
        const osc = Math.sin(frame * d.speed + d.phase)
        const op = d.opacity + osc * 0.15
        ctx.beginPath()
        ctx.arc(d.x, d.y, 1.5, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(0,163,255,${op})`
        ctx.fill()
      })

      // Radial gradient overlay (center glow)
      const grd = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.6)
      grd.addColorStop(0, 'rgba(0,163,255,0.04)')
      grd.addColorStop(1, 'transparent')
      ctx.fillStyle = grd
      ctx.fillRect(0, 0, w, h)

      animId = requestAnimationFrame(render)
    }
    render()

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        top: 0, left: 0,
        width: '100%', height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    />
  )
}

const FEATURES = [
  {
    icon: Activity,
    title: 'Live Financial Screening',
    desc: 'Pull real-time data on 10,000+ public companies filtered by revenue, EBITDA, leverage, and growth across every major sector.',
  },
  {
    icon: Zap,
    title: 'AI Acquisition Rationale',
    desc: 'Claude AI drafts a 4-section PE memo for every target — Investment Thesis, Value Creation Levers, Key Risks, and Valuation Snapshot.',
  },
  {
    icon: BarChart3,
    title: 'Proprietary Deal Score',
    desc: 'Our 0–100 algorithm weights growth, margins, leverage, FCF conversion, and size fit to rank every target by PE attractiveness.',
  },
  {
    icon: Shield,
    title: 'Deal Pipeline Board',
    desc: 'Drag companies through a Kanban board — Screening → Under Review → Priority Target — and export any memo as a formatted PDF.',
  },
]

const STATS = [
  { value: '10,000+', label: 'Companies Screened' },
  { value: '<3s', label: 'AI Memo Generation' },
  { value: '6', label: 'Sectors Covered' },
  { value: '100', label: 'Point Deal Score' },
]

export default function Landing() {
  const navigate = useNavigate()

  return (
    <div style={{ position: 'relative', overflow: 'hidden', minHeight: '100vh', background: '#0a0e1a' }}>
      <ParticleCanvas />

      {/* Nav */}
      <nav
        style={{
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 48px',
          height: 64,
          borderBottom: '1px solid rgba(30,45,74,0.5)',
          background: 'rgba(10,14,26,0.8)',
          backdropFilter: 'blur(12px)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 34,
              height: 34,
              background: 'linear-gradient(135deg, #0077cc, #00a3ff)',
              borderRadius: 8,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 16px rgba(0,163,255,0.5)',
            }}
          >
            <TrendingUp size={18} color="#fff" />
          </div>
          <span style={{ fontWeight: 700, fontSize: 18, color: '#e2e8f0', letterSpacing: '-0.03em' }}>
            DealFlow<span style={{ color: '#00a3ff' }}>AI</span>
          </span>
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button
            onClick={() => navigate('/screener')}
            style={{
              padding: '7px 20px',
              borderRadius: 8,
              border: '1px solid #1e2d4a',
              background: 'transparent',
              color: '#94a3b8',
              fontSize: 13,
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.color = '#e2e8f0'; e.currentTarget.style.borderColor = '#2a3f5f' }}
            onMouseLeave={e => { e.currentTarget.style.color = '#94a3b8'; e.currentTarget.style.borderColor = '#1e2d4a' }}
          >
            Screener
          </button>
          <button
            onClick={() => navigate('/screener')}
            style={{
              padding: '7px 20px',
              borderRadius: 8,
              border: '1px solid rgba(0,163,255,0.5)',
              background: 'linear-gradient(135deg, #0077cc, #00a3ff)',
              color: '#fff',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: '0 0 16px rgba(0,163,255,0.3)',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => e.currentTarget.style.boxShadow = '0 0 28px rgba(0,163,255,0.6)'}
            onMouseLeave={e => e.currentTarget.style.boxShadow = '0 0 16px rgba(0,163,255,0.3)'}
          >
            Launch Platform
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section
        style={{
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          padding: '120px 24px 80px',
          minHeight: '82vh',
        }}
      >
        {/* Label pill */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '6px 16px',
            borderRadius: 20,
            border: '1px solid rgba(245,197,24,0.3)',
            background: 'rgba(245,197,24,0.08)',
            marginBottom: 32,
            color: '#f5c518',
            fontSize: 12,
            fontWeight: 600,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
          }}
        >
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#f5c518', boxShadow: '0 0 8px #f5c518' }} />
          Private Equity Deal Intelligence
        </div>

        {/* Headline */}
        <h1
          style={{
            fontSize: 'clamp(42px, 6vw, 80px)',
            fontWeight: 800,
            lineHeight: 1.05,
            letterSpacing: '-0.04em',
            color: '#e2e8f0',
            maxWidth: 900,
            marginBottom: 24,
          }}
        >
          Find your next deal.{' '}
          <span
            style={{
              background: 'linear-gradient(135deg, #00a3ff 0%, #60d0ff 50%, #f5c518 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            Instantly.
          </span>
        </h1>

        {/* Subtext */}
        <p
          style={{
            fontSize: 18,
            color: '#64748b',
            maxWidth: 560,
            lineHeight: 1.65,
            marginBottom: 48,
          }}
        >
          AI-powered screening across 10,000+ public companies. Set your criteria,
          rank targets by a proprietary deal score, and generate an institutional-grade
          acquisition memo in seconds.
        </p>

        {/* CTAs */}
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 64 }}>
          <button
            onClick={() => navigate('/screener')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '14px 32px',
              borderRadius: 10,
              border: '1px solid rgba(0,163,255,0.4)',
              background: 'linear-gradient(135deg, #0077cc, #00a3ff)',
              color: '#fff',
              fontSize: 15,
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 0 30px rgba(0,163,255,0.35), 0 4px 24px rgba(0,0,0,0.3)',
              transition: 'all 0.25s',
              letterSpacing: '-0.01em',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.boxShadow = '0 0 50px rgba(0,163,255,0.6), 0 4px 30px rgba(0,0,0,0.4)'
              e.currentTarget.style.transform = 'translateY(-2px)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.boxShadow = '0 0 30px rgba(0,163,255,0.35), 0 4px 24px rgba(0,0,0,0.3)'
              e.currentTarget.style.transform = 'translateY(0)'
            }}
          >
            Run Your First Screen
            <ArrowRight size={16} />
          </button>
          <button
            onClick={() => navigate('/pipeline')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '14px 28px',
              borderRadius: 10,
              border: '1px solid #1e2d4a',
              background: 'transparent',
              color: '#94a3b8',
              fontSize: 15,
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.color = '#e2e8f0'; e.currentTarget.style.borderColor = '#2a3f5f'; e.currentTarget.style.background = 'rgba(30,45,74,0.3)' }}
            onMouseLeave={e => { e.currentTarget.style.color = '#94a3b8'; e.currentTarget.style.borderColor = '#1e2d4a'; e.currentTarget.style.background = 'transparent' }}
          >
            View Pipeline
            <ChevronRight size={15} />
          </button>
        </div>

        {/* Stats bar */}
        <div
          style={{
            display: 'flex',
            gap: 0,
            background: 'rgba(15,22,41,0.8)',
            border: '1px solid #1e2d4a',
            borderRadius: 12,
            overflow: 'hidden',
            backdropFilter: 'blur(12px)',
          }}
        >
          {STATS.map((s, i) => (
            <div
              key={i}
              style={{
                padding: '20px 36px',
                textAlign: 'center',
                borderRight: i < STATS.length - 1 ? '1px solid #1e2d4a' : 'none',
              }}
            >
              <div
                style={{
                  fontFamily: 'IBM Plex Mono, monospace',
                  fontSize: 24,
                  fontWeight: 700,
                  color: '#00a3ff',
                  marginBottom: 4,
                }}
              >
                {s.value}
              </div>
              <div style={{ fontSize: 11, color: '#4a5568', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section
        style={{
          position: 'relative',
          zIndex: 1,
          maxWidth: 1100,
          margin: '0 auto',
          padding: '80px 32px',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <p style={{ fontSize: 12, color: '#f5c518', textTransform: 'uppercase', letterSpacing: '0.15em', fontWeight: 700, marginBottom: 12 }}>
            Platform Capabilities
          </p>
          <h2 style={{ fontSize: 38, fontWeight: 800, color: '#e2e8f0', letterSpacing: '-0.03em', lineHeight: 1.1 }}>
            Everything a deal team needs
          </h2>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: 20,
          }}
        >
          {FEATURES.map(({ icon: Icon, title, desc }, i) => (
            <div
              key={i}
              style={{
                background: '#0f1629',
                border: '1px solid #1e2d4a',
                borderRadius: 12,
                padding: '28px 24px',
                transition: 'all 0.25s',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = 'rgba(0,163,255,0.4)'
                e.currentTarget.style.background = '#111e38'
                e.currentTarget.style.transform = 'translateY(-3px)'
                e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.3)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = '#1e2d4a'
                e.currentTarget.style.background = '#0f1629'
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = 'none'
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  background: 'rgba(0,163,255,0.12)',
                  border: '1px solid rgba(0,163,255,0.2)',
                  borderRadius: 10,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 16,
                }}
              >
                <Icon size={20} color="#00a3ff" />
              </div>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: '#e2e8f0', marginBottom: 8, letterSpacing: '-0.01em' }}>
                {title}
              </h3>
              <p style={{ fontSize: 13, color: '#64748b', lineHeight: 1.6 }}>
                {desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section
        style={{
          position: 'relative',
          zIndex: 1,
          maxWidth: 900,
          margin: '0 auto 100px',
          padding: '0 32px',
        }}
      >
        <div
          style={{
            background: 'linear-gradient(135deg, rgba(0,77,153,0.3) 0%, rgba(0,163,255,0.1) 100%)',
            border: '1px solid rgba(0,163,255,0.25)',
            borderRadius: 16,
            padding: '56px 48px',
            textAlign: 'center',
            boxShadow: '0 0 60px rgba(0,163,255,0.08)',
          }}
        >
          <h2 style={{ fontSize: 36, fontWeight: 800, color: '#e2e8f0', letterSpacing: '-0.03em', marginBottom: 12 }}>
            Start screening in 30 seconds
          </h2>
          <p style={{ color: '#64748b', fontSize: 15, marginBottom: 32 }}>
            No signup. No credit card. Just set your criteria and run.
          </p>
          <button
            onClick={() => navigate('/screener')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '14px 36px',
              borderRadius: 10,
              border: '1px solid rgba(0,163,255,0.4)',
              background: 'linear-gradient(135deg, #0077cc, #00a3ff)',
              color: '#fff',
              fontSize: 15,
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 0 30px rgba(0,163,255,0.4)',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 0 50px rgba(0,163,255,0.65)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
            onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 0 30px rgba(0,163,255,0.4)'; e.currentTarget.style.transform = 'translateY(0)' }}
          >
            Open Deal Screener
            <ArrowRight size={16} />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer
        style={{
          position: 'relative',
          zIndex: 1,
          borderTop: '1px solid #1e2d4a',
          padding: '20px 48px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          color: '#2d3f5f',
          fontSize: 12,
        }}
      >
        <span>DealFlow AI — Private Equity Intelligence Platform</span>
        <span style={{ fontFamily: 'IBM Plex Mono, monospace' }}>v1.0.0</span>
      </footer>
    </div>
  )
}
