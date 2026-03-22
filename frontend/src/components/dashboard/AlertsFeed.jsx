import GlassCard from '../ui/GlassCard'
import SectionTitle from '../ui/SectionTitle'
import AlertItem from '../ui/AlertItem'
import Badge from '../ui/Badge'
import useRiskStore from '../../store/useRiskStore'

export default function AlertsFeed() {
  const { alerts } = useRiskStore()
  const criticalCount = alerts.filter(a => a.type === 'critical').length

  return (
    <GlassCard>
      <SectionTitle right={criticalCount > 0 && <Badge type="critical">{criticalCount} critical</Badge>}>
        Live Alerts
      </SectionTitle>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {alerts.map(a => <AlertItem key={a.id} {...a} />)}
      </div>
    </GlassCard>
  )
}
