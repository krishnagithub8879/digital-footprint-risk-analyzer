export default function ProgressBar({ value, color = '#06b6d4', height = 4, showLabel = false, label = '' }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      {label && (
        <div style={{ fontSize: '11px', color: '#64748b', width: '110px', flexShrink: 0 }}>{label}</div>
      )}
      <div style={{ flex: 1, height: `${height}px`, background: 'rgba(255,255,255,0.06)', borderRadius: `${height}px`, overflow: 'hidden' }}>
        <div style={{
          height: '100%', width: `${value}%`, background: color,
          borderRadius: `${height}px`, boxShadow: `0 0 8px ${color}60`,
          transition: 'width 1s ease',
        }} />
      </div>
      {showLabel && (
        <div style={{ fontSize: '11px', color, width: '32px', textAlign: 'right', fontWeight: 600 }}>{value}%</div>
      )}
    </div>
  )
}
