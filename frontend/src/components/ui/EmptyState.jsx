export default function EmptyState({ icon = '◎', title = 'No data yet', sub = 'Run a scan to see results' }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '48px 20px', gap: '10px' }}>
      <div style={{ fontSize: '36px', opacity: 0.15 }}>{icon}</div>
      <div style={{ fontSize: '14px', color: '#475569', fontWeight: 500 }}>{title}</div>
      <div style={{ fontSize: '12px', color: '#334155' }}>{sub}</div>
    </div>
  )
}
