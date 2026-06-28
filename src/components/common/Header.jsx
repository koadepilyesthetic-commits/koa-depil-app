export default function Header({ title, subtitle, onBack, action }) {
  return (
    <header style={{
      background: 'var(--purple)',
      color: '#fff',
      padding: '16px',
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      minHeight: '60px',
      position: 'sticky',
      top: 0,
      zIndex: 40,
    }}>
      {onBack && (
        <button onClick={onBack} style={{ background:'transparent', color:'#fff', padding:'4px', borderRadius:'8px', flexShrink:0 }}>
          <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path d="M15 19l-7-7 7-7"/>
          </svg>
        </button>
      )}
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>{title}</div>
        {subtitle && <div style={{ fontSize: '0.75rem', opacity: 0.8, marginTop: '2px' }}>{subtitle}</div>}
      </div>
      {action && action}
    </header>
  )
}
