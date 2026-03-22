import useRiskStore from '../../store/useRiskStore'

export default function Topbar({ title }) {
  const { score, level } = useRiskStore()
  const levelColor = score >= 70 ? '#ef4444' : score >= 40 ? '#f59e0b' : '#10b981'

  return (
    <header style={{
      padding: '14px 26px',
      borderBottom: '1px solid rgba(6,182,212,0.1)',
      background: 'rgba(6,182,212,0.015)',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      flexShrink: 0,
    }}>
      <div style={{ fontSize: '15px', fontWeight: 600, color: '#e2e8f0' }}>{title}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', padding: '5px 12px', borderRadius: '20px', background: 'rgba(16,185,129,0.1)', color: '#10b981', border: '1px solid rgba(16,185,129,0.2)' }}>
          <div style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 6px #10b981', animation: 'pulse-dot 2s infinite' }} />
          Live Monitor
        </div>
        <div style={{ fontSize: '11px', padding: '5px 12px', borderRadius: '20px', background: `${levelColor}18`, color: levelColor, border: `1px solid ${levelColor}30`, fontWeight: 600 }}>
          Risk: {score} — {level}
        </div>
      </div>
    </header>
  )
}
