import Badge from './Badge'

const cfg = {
  critical: { border: 'rgba(239,68,68,0.2)',  bg: 'rgba(239,68,68,0.05)',  dot: '#ef4444' },
  warning:  { border: 'rgba(245,158,11,0.2)', bg: 'rgba(245,158,11,0.05)', dot: '#f59e0b' },
  info:     { border: 'rgba(6,182,212,0.2)',  bg: 'rgba(6,182,212,0.05)',  dot: '#06b6d4' },
}

export default function AlertItem({ type = 'info', title, message, time }) {
  const c = cfg[type] || cfg.info
  return (
    <div
      style={{
        display: 'flex', alignItems: 'flex-start', gap: '12px',
        padding: '12px 14px', borderRadius: '10px',
        border: `1px solid ${c.border}`, background: c.bg,
        transition: 'border-color 0.2s',
      }}
      onMouseEnter={e => e.currentTarget.style.borderColor = c.dot + '60'}
      onMouseLeave={e => e.currentTarget.style.borderColor = c.border}
    >
      <div style={{
        width: '8px', height: '8px', borderRadius: '50%', background: c.dot,
        marginTop: '5px', flexShrink: 0, boxShadow: `0 0 6px ${c.dot}`,
      }} />
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
          <span style={{ fontSize: '13px', fontWeight: 600, color: '#e2e8f0' }}>{title}</span>
          <Badge type={type}>{type}</Badge>
        </div>
        <div style={{ fontSize: '12px', color: '#64748b', lineHeight: 1.5 }}>{message}</div>
        {time && <div style={{ fontSize: '10px', color: '#1e3a5f', marginTop: '5px' }}>{time}</div>}
      </div>
    </div>
  )
}
