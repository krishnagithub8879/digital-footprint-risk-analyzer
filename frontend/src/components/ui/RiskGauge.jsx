export default function RiskGauge({ score, size = 150 }) {
  const color  = score >= 70 ? '#ef4444' : score >= 40 ? '#f59e0b' : '#10b981'
  const label  = score >= 70 ? 'High Risk' : score >= 40 ? 'Medium Risk' : 'Low Risk'
  const r      = 52
  const circ   = 2 * Math.PI * r
  const arc    = circ * 0.75
  const filled = arc * (score / 100)
  const empty  = circ - filled

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 140 140">
          {/* Track arc */}
          <circle cx="70" cy="70" r={r} fill="none"
            stroke="rgba(255,255,255,0.05)" strokeWidth="10"
            strokeDasharray={`${arc} ${circ - arc}`}
            strokeDashoffset={circ * 0.125}
            transform="rotate(135 70 70)"
          />
          {/* Value arc */}
          <circle cx="70" cy="70" r={r} fill="none"
            stroke={color} strokeWidth="10" strokeLinecap="round"
            strokeDasharray={`${filled} ${empty}`}
            strokeDashoffset={circ * 0.125}
            transform="rotate(135 70 70)"
            style={{ filter: `drop-shadow(0 0 8px ${color}80)`, transition: 'stroke-dasharray 1s ease' }}
          />
        </svg>
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', textAlign: 'center' }}>
          <div style={{ fontSize: '30px', fontWeight: 800, color, lineHeight: 1 }}>{score}</div>
          <div style={{ fontSize: '10px', color: '#475569', marginTop: '2px' }}>/ 100</div>
        </div>
      </div>
      <div style={{ fontSize: '12px', fontWeight: 600, color, letterSpacing: '0.04em' }}>{label}</div>
    </div>
  )
}
