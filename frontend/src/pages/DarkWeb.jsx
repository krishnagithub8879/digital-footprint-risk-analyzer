import GlassCard from '../components/ui/GlassCard'
import SectionTitle from '../components/ui/SectionTitle'
import Badge from '../components/ui/Badge'
import StatCard from '../components/ui/StatCard'

const hits = [
  { marketplace: 'BreachForums',  date: '2024-01-15', type: 'Email + Password', status: 'Active',   risk: 'critical' },
  { marketplace: 'RaidForums',    date: '2023-08-22', type: 'Email + Phone',    status: 'Archived', risk: 'critical' },
  { marketplace: 'Paste site',    date: '2023-11-03', type: 'Email only',       status: 'Active',   risk: 'warning'  },
  { marketplace: 'Telegram dump', date: '2024-02-28', type: 'Full PII bundle',  status: 'Active',   risk: 'critical' },
]

const actions = [
  { icon: '🔑', action: 'Change all passwords now',            detail: 'Especially LinkedIn, email, and banking', priority: 'critical' },
  { icon: '🔐', action: 'Enable 2FA everywhere',              detail: 'Use an authenticator app, not SMS',        priority: 'critical' },
  { icon: '📧', action: 'Monitor email for phishing attempts', detail: 'Attackers may use your exposed data',      priority: 'warning'  },
  { icon: '💳', action: 'Check financial accounts',           detail: 'Look for unauthorized transactions',       priority: 'warning'  },
]

export default function DarkWeb() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '1000px' }}>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px' }}>
        <StatCard label="Dark Web Hits"   value="4"   sub="Across 4 marketplaces" valueColor="#ef4444" glowColor="#ef4444" />
        <StatCard label="Active Listings" value="3"   sub="Currently available"   valueColor="#ef4444" glowColor="#ef4444" />
        <StatCard label="Last Detected"   value="14d" sub="Days since last hit"   valueColor="#f59e0b" glowColor="#f59e0b" />
      </div>

      {/* Alert banner */}
      <div style={{ padding: '18px 20px', borderRadius: '12px', background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.25)', display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
        <div style={{ fontSize: '22px', flexShrink: 0 }}>⚠️</div>
        <div>
          <div style={{ fontSize: '14px', fontWeight: 700, color: '#ef4444', marginBottom: '5px' }}>
            Critical: Your data is actively being sold
          </div>
          <div style={{ fontSize: '13px', color: '#64748b', lineHeight: 1.6 }}>
            Your email and password hash were found on 2 active dark web marketplaces. Change all passwords immediately and enable 2FA on every account.
          </div>
        </div>
      </div>

      {/* Hits table */}
      <GlassCard>
        <SectionTitle right={<Badge type="critical">4 hits found</Badge>}>Dark Web Detections</SectionTitle>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr 1fr 80px', gap: '12px', padding: '6px 14px', fontSize: '10px', color: '#334155', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            <div>Source</div><div>Date</div><div>Data Type</div><div>Status</div><div>Risk</div>
          </div>
          {hits.map((h, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr 1fr 80px', alignItems: 'center', gap: '12px', padding: '12px 14px', borderRadius: '10px', background: 'rgba(255,255,255,0.02)', border: `1px solid ${h.risk === 'critical' ? 'rgba(239,68,68,0.15)' : 'rgba(245,158,11,0.15)'}` }}>
              <div style={{ fontSize: '13px', fontWeight: 600, color: '#e2e8f0' }}>{h.marketplace}</div>
              <div style={{ fontSize: '12px', color: '#475569' }}>{h.date}</div>
              <div style={{ fontSize: '12px', color: '#475569' }}>{h.type}</div>
              <div>
                <span style={{ fontSize: '11px', padding: '3px 8px', borderRadius: '4px', background: h.status === 'Active' ? 'rgba(239,68,68,0.12)' : 'rgba(100,116,139,0.12)', color: h.status === 'Active' ? '#ef4444' : '#64748b', fontWeight: 600 }}>
                  {h.status}
                </span>
              </div>
              <Badge type={h.risk}>{h.risk}</Badge>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Immediate actions */}
      <GlassCard>
        <SectionTitle>Immediate Actions Required</SectionTitle>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          {actions.map((a, i) => (
            <div key={i} style={{ display: 'flex', gap: '12px', padding: '14px', borderRadius: '10px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <span style={{ fontSize: '20px', flexShrink: 0 }}>{a.icon}</span>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#e2e8f0', marginBottom: '4px' }}>{a.action}</div>
                <div style={{ fontSize: '12px', color: '#475569', marginBottom: '8px' }}>{a.detail}</div>
                <Badge type={a.priority}>{a.priority}</Badge>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

    </div>
  )
}
