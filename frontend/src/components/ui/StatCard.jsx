export default function StatCard({ label, value, sub, valueColor = '#06b6d4', glowColor }) {
  return (
    <div
      className="glass-card"
      style={{ padding: '18px 20px', transition: 'border-color 0.2s', cursor: 'default' }}
      onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(6,182,212,0.3)'}
      onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(6,182,212,0.12)'}
    >
      <div style={{ fontSize: '10px', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600, marginBottom: '10px' }}>
        {label}
      </div>
      <div style={{
        fontSize: '28px', fontWeight: 800, lineHeight: 1, color: valueColor,
        ...(glowColor ? { filter: `drop-shadow(0 0 8px ${glowColor}80)` } : {}),
      }}>
        {value}
      </div>
      {sub && (
        <div style={{ fontSize: '11px', color: '#334155', marginTop: '6px' }}>{sub}</div>
      )}
    </div>
  )
}
