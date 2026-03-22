const styles = {
  critical: { bg: 'rgba(239,68,68,0.12)',  color: '#ef4444', border: 'rgba(239,68,68,0.25)'  },
  warning:  { bg: 'rgba(245,158,11,0.12)', color: '#f59e0b', border: 'rgba(245,158,11,0.25)' },
  info:     { bg: 'rgba(6,182,212,0.12)',  color: '#06b6d4', border: 'rgba(6,182,212,0.25)'  },
  success:  { bg: 'rgba(16,185,129,0.12)', color: '#10b981', border: 'rgba(16,185,129,0.25)' },
}

export default function Badge({ type = 'info', children }) {
  const s = styles[type] || styles.info
  return (
    <span style={{
      fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '4px',
      background: s.bg, color: s.color, border: `1px solid ${s.border}`,
      letterSpacing: '0.05em', textTransform: 'uppercase', display: 'inline-block',
    }}>
      {children}
    </span>
  )
}
