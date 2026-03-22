import { useEffect } from 'react'
import StatCard from '../components/ui/StatCard'
import RiskBreakdown from '../components/dashboard/RiskBreakdown'
import RiskTrendChart from '../components/dashboard/RiskTrendChart'
import ExposureRadar from '../components/dashboard/ExposureRadar'
import AlertsFeed from '../components/dashboard/AlertsFeed'
import RecommendationList from '../components/dashboard/RecommendationList'
import useRiskStore from '../store/useRiskStore'
import { useNavigate } from 'react-router-dom'

export default function Dashboard() {
  const { score, breaches, darkWebHits, dataPoints, loading, loaded, fetchRiskData } = useRiskStore()
  const navigate = useNavigate()

  useEffect(() => {
    fetchRiskData()
  }, [])

  if (loading && !loaded) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', flexDirection: 'column', gap: '16px' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid rgba(6,182,212,0.2)', borderTop: '3px solid #06b6d4', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        <div style={{ fontSize: '13px', color: '#475569' }}>Loading your risk data...</div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    )
  }

  if (loaded && score === 0) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', flexDirection: 'column', gap: '16px' }}>
        <div style={{ fontSize: '48px', opacity: 0.2 }}>◎</div>
        <div style={{ fontSize: '18px', fontWeight: 600, color: '#e2e8f0' }}>No scan data yet</div>
        <div style={{ fontSize: '13px', color: '#475569', marginBottom: '8px' }}>Run your first scan to see your risk dashboard</div>
        <button className="btn-primary" style={{ padding: '12px 32px' }} onClick={() => navigate('/scan')}>
          Run First Scan
        </button>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px' }}>
        <StatCard label="Risk Score"      value={score}       sub="↑ Increased this week"  valueColor="#ef4444" glowColor="#ef4444" />
        <StatCard label="Breaches Found"  value={breaches}    sub="+3 new detected"         valueColor="#f59e0b" glowColor="#f59e0b" />
        <StatCard label="Dark Web Hits"   value={darkWebHits} sub="Critical exposure"       valueColor="#ef4444" glowColor="#ef4444" />
        <StatCard label="Data Points"     value={dataPoints}  sub="Collected by OSINT"      valueColor="#06b6d4" glowColor="#06b6d4" />
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' }}>
        <RiskBreakdown />
        <RiskTrendChart />
        <ExposureRadar />
      </div>

      {/* Alerts + Recommendations */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '14px' }}>
        <AlertsFeed />
        <RecommendationList />
      </div>

    </div>
  )
}