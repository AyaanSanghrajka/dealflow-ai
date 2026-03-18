// Reusable button components

export function PrimaryButton({ children, onClick, disabled, loading, className = '', ...props }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={`relative inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg font-medium text-sm transition-all duration-200 cursor-pointer select-none ${className}`}
      style={{
        background: disabled || loading
          ? 'rgba(0,163,255,0.2)'
          : 'linear-gradient(135deg, #0077cc 0%, #00a3ff 100%)',
        color: disabled || loading ? 'rgba(0,163,255,0.5)' : '#fff',
        border: '1px solid rgba(0,163,255,0.4)',
        boxShadow: disabled || loading ? 'none' : '0 0 20px rgba(0,163,255,0.25)',
        cursor: disabled || loading ? 'not-allowed' : 'pointer',
      }}
      onMouseEnter={e => {
        if (!disabled && !loading) {
          e.currentTarget.style.boxShadow = '0 0 30px rgba(0,163,255,0.5)'
          e.currentTarget.style.transform = 'translateY(-1px)'
        }
      }}
      onMouseLeave={e => {
        e.currentTarget.style.boxShadow = '0 0 20px rgba(0,163,255,0.25)'
        e.currentTarget.style.transform = 'translateY(0)'
      }}
      {...props}
    >
      {loading && (
        <span
          style={{
            width: 14,
            height: 14,
            border: '2px solid rgba(255,255,255,0.3)',
            borderTop: '2px solid #fff',
            borderRadius: '50%',
            animation: 'spin 0.6s linear infinite',
            display: 'inline-block',
          }}
        />
      )}
      {children}
    </button>
  )
}

export function GhostButton({ children, onClick, className = '', ...props }) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${className}`}
      style={{
        background: 'transparent',
        color: '#94a3b8',
        border: '1px solid #1e2d4a',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.background = 'rgba(30,45,74,0.5)'
        e.currentTarget.style.color = '#e2e8f0'
        e.currentTarget.style.borderColor = '#2a3f5f'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.background = 'transparent'
        e.currentTarget.style.color = '#94a3b8'
        e.currentTarget.style.borderColor = '#1e2d4a'
      }}
      {...props}
    >
      {children}
    </button>
  )
}

export function IconButton({ children, onClick, title, className = '', ...props }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`inline-flex items-center justify-center w-8 h-8 rounded-md transition-all duration-200 ${className}`}
      style={{ background: 'transparent', color: '#4a5568', border: 'none', cursor: 'pointer' }}
      onMouseEnter={e => {
        e.currentTarget.style.background = 'rgba(30,45,74,0.6)'
        e.currentTarget.style.color = '#94a3b8'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.background = 'transparent'
        e.currentTarget.style.color = '#4a5568'
      }}
      {...props}
    >
      {children}
    </button>
  )
}
