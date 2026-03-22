import { useEffect } from 'react'
import GlassCard from '../components/ui/GlassCard'
import SectionTitle from '../components/ui/SectionTitle'
import Badge from '../components/ui/Badge'
import RiskGauge from '../components/ui/RiskGauge'
import ProgressBar from '../components/ui/ProgressBar'
import useRiskStore from '../store/useRiskStore'
import { useNavigate } from 'react-router-dom'

export default function Report() {
  const navigate = useNavigate()
  const {
    score, level, breaches, darkWebHits, dataPoints,
    reasons, alerts, recommendations, lastScan,
    loading, loaded, fetchRiskData,
  } = useRiskStore()

  useEffect(() => {
    if (!loaded) fetchRiskData()
  }, [])

  // Loading state
  if (loading && !loaded) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', flexDirection: 'column', gap: '16px' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid rgba(6,182,212,0.2)', borderTop: '3px solid #06b6d4', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        <div style={{ fontSize: '13px', color: '#475569' }}>Loading your risk report...</div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    )
  }

  // No scan yet
  if (loaded && score === 0) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', flexDirection: 'column', gap: '16px' }}>
        <div style={{ fontSize: '48px', opacity: 0.2 }}>◈</div>
        <div style={{ fontSize: '18px', fontWeight: 600, color: '#e2e8f0' }}>No report available yet</div>
        <div style={{ fontSize: '13px', color: '#475569', marginBottom: '8px' }}>Run a scan first to generate your risk report</div>
        <button className="btn-primary" style={{ padding: '12px 32px' }} onClick={() => navigate('/scan')}>
          Run Scan Now
        </button>
      </div>
    )
  }

  const riskColor = score >= 70 ? '#ef4444' : score >= 40 ? '#f59e0b' : '#10b981'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '1000px' }}>

      {/* Summary header */}
      <GlassCard>
        <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
          <RiskGauge score={score} size={130} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '11px', color: '#334155', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px' }}>
              Full Risk Report — Last scan: {lastScan}
            </div>
            <div style={{ fontSize: '22px', fontWeight: 800, color: '#e2e8f0', marginBottom: '8px', lineHeight: 1.3 }}>
              Your digital footprint is{' '}
              <span style={{ color: riskColor }}>{level === 'High' || level === 'Critical' ? 'highly exposed' : level === 'Medium' ? 'moderately exposed' : 'well protected'}</span>
            </div>
            <div style={{ fontSize: '13px', color: '#64748b', lineHeight: 1.7, maxWidth: '500px' }}>
              Our AI found {breaches} breach records and {darkWebHits} dark web hits across {dataPoints} data points collected.
              {score >= 70 ? ' Immediate action is recommended.' : score >= 40 ? ' Some actions are recommended.' : ' Keep up the good work!'}
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
              <button className="btn-primary" style={{ padding: '9px 20px' }}>Download PDF Report</button>
              <button className="btn-ghost"   style={{ padding: '9px 20px' }}>Share Report</button>
            </div>
          </div>
          {/* Quick stats */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flexShrink: 0 }}>
            {[
              { label: 'Breaches',    value: breaches,    color: '#ef4444' },
              { label: 'Dark Web',    value: darkWebHits, color: '#ef4444' },
              { label: 'Data Points', value: dataPoints,  color: '#06b6d4' },
            ].map(s => (
              <div key={s.label} style={{ textAlign: 'center', padding: '10px 16px', borderRadius: '8px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ fontSize: '20px', fontWeight: 800, color: s.color }}>{s.value}</div>
                <div style={{ fontSize: '10px', color: '#475569', marginTop: '2px' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </GlassCard>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>

        {/* Risk breakdown */}
        <GlassCard>
          <SectionTitle>Risk Breakdown</SectionTitle>
          {reasons.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {reasons.map(r => (
                <ProgressBar key={r.label} label={r.label} value={r.value} color={r.color} showLabel height={6} />
              ))}
            </div>
          ) : (
            <div style={{ fontSize: '13px', color: '#475569', padding: '20px 0' }}>No breakdown available</div>
          )}
        </GlassCard>

        {/* XAI — Why this score */}
        <GlassCard>
          <SectionTitle>Why this score?</SectionTitle>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {reasons.length > 0 ? reasons.map((r, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', borderRadius: '8px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ fontSize: '12px', color: '#94a3b8' }}>{r.label}</div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: r.color, flexShrink: 0, marginLeft: '12px' }}>
                  +{Math.round(r.value * score / 100)} pts
                </div>
              </div>
            )) : (
              <div style={{ fontSize: '13px', color: '#475569', padding: '20px 0' }}>No explanation available</div>
            )}
          </div>
        </GlassCard>
      </div>

      {/* Alerts */}
      <GlassCard>
        <SectionTitle right={<Badge type="critical">{alerts.filter(a => a.type === 'critical').length} critical</Badge>}>
          Security Alerts
        </SectionTitle>
        {alerts.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {alerts.map((a, i) => {
              const colors = {
                critical: { border: 'rgba(239,68,68,0.2)',  bg: 'rgba(239,68,68,0.05)',  dot: '#ef4444' },
                warning:  { border: 'rgba(245,158,11,0.2)', bg: 'rgba(245,158,11,0.05)', dot: '#f59e0b' },
                info:     { border: 'rgba(6,182,212,0.2)',  bg: 'rgba(6,182,212,0.05)',  dot: '#06b6d4' },
              }
              const c = colors[a.type] || colors.info
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '12px 14px', borderRadius: '10px', border: `1px solid ${c.border}`, background: c.bg }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: c.dot, marginTop: '5px', flexShrink: 0, boxShadow: `0 0 6px ${c.dot}` }} />
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: '#e2e8f0', marginBottom: '3px' }}>{a.title}</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>{a.message}</div>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div style={{ fontSize: '13px', color: '#475569', padding: '20px 0' }}>No alerts found</div>
        )}
      </GlassCard>

      {/* Action plan */}
      <GlassCard>
        <SectionTitle>AI Action Plan</SectionTitle>
        {recommendations.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            {recommendations.map((r, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '14px', borderRadius: '10px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <span style={{ fontSize: '20px' }}>{r.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '13px', color: '#cbd5e1', lineHeight: 1.5, marginBottom: '6px' }}>{r.text}</div>
                  <Badge type={r.priority}>{r.priority}</Badge>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ fontSize: '13px', color: '#475569', padding: '20px 0' }}>No recommendations available</div>
        )}
      </GlassCard>

    </div>
  )
}