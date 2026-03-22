export default function GlassCard({ children, style = {}, padding = '20px' }) {
  return (
    <div className="glass-card" style={{ padding, ...style }}>
      {children}
    </div>
  )
}
