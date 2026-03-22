import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts'
import GlassCard from '../ui/GlassCard'
import SectionTitle from '../ui/SectionTitle'
import useRiskStore from '../../store/useRiskStore'

export default function ExposureRadar() {
  const { radarData } = useRiskStore()

  return (
    <GlassCard>
      <SectionTitle>Exposure Radar</SectionTitle>
      <ResponsiveContainer width="100%" height={210}>
        <RadarChart data={radarData} margin={{ top: 10, right: 20, bottom: 10, left: 20 }}>
          <PolarGrid stroke="rgba(255,255,255,0.06)" />
          <PolarAngleAxis dataKey="subject" tick={{ fill: '#475569', fontSize: 10 }} />
          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
          <Radar dataKey="value" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.15}
            strokeWidth={2} dot={{ fill: '#06b6d4', r: 3 }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </GlassCard>
  )
}
