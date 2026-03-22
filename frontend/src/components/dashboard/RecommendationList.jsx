import GlassCard from '../ui/GlassCard'
import SectionTitle from '../ui/SectionTitle'
import Badge from '../ui/Badge'
import useRiskStore from '../../store/useRiskStore'

export default function RecommendationList() {
  const { recommendations } = useRiskStore()

  return (
    <GlassCard>
      <SectionTitle>AI Recommendations</SectionTitle>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {recommendations.map(r => (
          <div key={r.id}
            style={{
              display: 'flex', alignItems: 'flex-start', gap: '12px',
              padding: '12px 14px', borderRadius: '10px',
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid rgba(255,255,255,0.05)',
              transition: 'border-color 0.2s, background 0.2s',
              cursor: 'default',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(6,182,212,0.04)'; e.currentTarget.style.borderColor = 'rgba(6,182,212,0.2)' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.02)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)' }}
          >
            <span style={{ fontSize: '18px', flexShrink: 0 }}>{r.icon}</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '13px', color: '#cbd5e1', lineHeight: 1.5 }}>{r.text}</div>
            </div>
            <Badge type={r.priority}>{r.priority}</Badge>
          </div>
        ))}
      </div>
    </GlassCard>
  )
}
