import { useState } from 'react'
import GlassCard from '../components/ui/GlassCard'
import SectionTitle from '../components/ui/SectionTitle'
import AlertItem from '../components/ui/AlertItem'
import StatCard from '../components/ui/StatCard'

const allAlerts = [
  { id: 1, type: 'critical', title: 'Dark web exposure',         message: 'Email found on BreachForums marketplace',              time: '2 hours ago'  },
  { id: 2, type: 'critical', title: 'Active data listing',       message: 'Full PII bundle listed on Telegram dump channel',      time: '6 hours ago'  },
  { id: 3, type: 'warning',  title: 'New breach detected',       message: 'LinkedIn breach — your password hash was exposed',     time: '1 day ago'    },
  { id: 4, type: 'warning',  title: 'Social overexposure',       message: 'Phone number publicly visible on 4 platforms',         time: '1 day ago'    },
  { id: 5, type: 'warning',  title: 'Email paste site exposure', message: 'Email found in 3 public paste dumps',                  time: '2 days ago'   },
  { id: 6, type: 'info',     title: 'Scan completed',            message: 'Full OSINT scan finished — 247 data points collected', time: '2 days ago'   },
  { id: 7, type: 'info',     title: 'Risk score updated',        message: 'Your risk score increased from 70 to 78',              time: '2 days ago'   },
  { id: 8, type: 'warning',  title: 'Password reuse detected',   message: 'Same password used across 3 breached services',        time: '3 days ago'   },
]

const filters = ['All', 'Critical', 'Warning', 'Info']

export default function Alerts() {
  const [activeFilter, setActiveFilter] = useState('All')

  const filtered = allAlerts.filter(a =>
    activeFilter === 'All' || a.type === activeFilter.toLowerCase()
  )

  const counts = {
    critical: allAlerts.filter(a => a.type === 'critical').length,
    warning:  allAlerts.filter(a => a.type === 'warning').length,
    info:     allAlerts.filter(a => a.type === 'info').length,
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '900px' }}>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px' }}>
        <StatCard label="Critical Alerts" value={counts.critical} sub="Immediate action needed" valueColor="#ef4444" glowColor="#ef4444" />
        <StatCard label="Warnings"        value={counts.warning}  sub="Review recommended"      valueColor="#f59e0b" glowColor="#f59e0b" />
        <StatCard label="Info"            value={counts.info}     sub="FYI notifications"        valueColor="#06b6d4" glowColor="#06b6d4" />
      </div>

      <GlassCard>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div style={{ fontSize: '11px', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 700 }}>
            All Alerts
          </div>
          <div style={{ display: 'flex', gap: '6px' }}>
            {filters.map(f => (
              <button key={f} onClick={() => setActiveFilter(f)}
                style={{
                  padding: '5px 14px', borderRadius: '6px', fontSize: '12px', cursor: 'pointer', fontFamily: 'inherit',
                  border: `1px solid ${activeFilter === f ? 'rgba(6,182,212,0.4)' : 'rgba(255,255,255,0.08)'}`,
                  background: activeFilter === f ? 'rgba(6,182,212,0.1)' : 'transparent',
                  color: activeFilter === f ? '#06b6d4' : '#475569',
                  transition: 'all 0.2s',
                }}>
                {f}
              </button>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {filtered.map(a => <AlertItem key={a.id} {...a} />)}
        </div>
      </GlassCard>

    </div>
  )
}
