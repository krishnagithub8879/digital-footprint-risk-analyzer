import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import GlassCard from '../ui/GlassCard'
import SectionTitle from '../ui/SectionTitle'
import useRiskStore from '../../store/useRiskStore'

export default function RiskTrendChart() {
  const { trendData } = useRiskStore()

  const data = trendData && trendData.length > 0 ? trendData : [
    { month: 'Oct', score: 0 },
    { month: 'Nov', score: 0 },
    { month: 'Dec', score: 0 },
    { month: 'Jan', score: 0 },
    { month: 'Feb', score: 0 },
    { month: 'Mar', score: 0 },
  ]

  return (
    <GlassCard>
      <SectionTitle>Risk Trend — 6 months</SectionTitle>
      <ResponsiveContainer width="100%" height={210}>
        <AreaChart data={data} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
          <defs>
            <linearGradient id="riskGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#ef4444" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#ef4444" stopOpacity={0}    />
            </linearGradient>
          </defs>
          <XAxis dataKey="month" tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis domain={[0, 100]} tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{ background: '#0d1b2e', border: '1px solid rgba(6,182,212,0.2)', borderRadius: '8px', fontSize: '12px', color: '#e2e8f0' }}
            cursor={{ stroke: 'rgba(6,182,212,0.2)' }}
          />
          <Area type="monotone" dataKey="score" stroke="#ef4444" strokeWidth={2.5}
            fill="url(#riskGrad)"
            dot={{ fill: '#ef4444', r: 4, strokeWidth: 0 }}
            activeDot={{ r: 6, fill: '#ef4444' }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </GlassCard>
  )
}