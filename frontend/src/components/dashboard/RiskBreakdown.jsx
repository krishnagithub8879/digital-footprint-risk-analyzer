import { useNavigate } from 'react-router-dom'
import GlassCard from '../ui/GlassCard'
import SectionTitle from '../ui/SectionTitle'
import RiskGauge from '../ui/RiskGauge'
import ProgressBar from '../ui/ProgressBar'
import useRiskStore from '../../store/useRiskStore'

export default function RiskBreakdown() {
  const { score, reasons, lastScan } = useRiskStore()
  const navigate = useNavigate()

  return (
    <GlassCard>
      <SectionTitle right={<span style={{ fontSize: '10px', color: '#334155' }}>Last scan: {lastScan}</span>}>
        AI Risk Score
      </SectionTitle>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
        <RiskGauge score={score} />
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {reasons.map(r => (
            <ProgressBar key={r.label} label={r.label} value={r.value} color={r.color} showLabel height={5} />
          ))}
        </div>
        <button className="btn-primary" style={{ width: '100%' }} onClick={() => navigate('/scan')}>
          Run New Scan
        </button>
      </div>
    </GlassCard>
  )
}
