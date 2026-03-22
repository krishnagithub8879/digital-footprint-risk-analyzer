import { useState } from 'react'
import api from '../services/api'
import GlassCard from '../components/ui/GlassCard'
import SectionTitle from '../components/ui/SectionTitle'
import Badge from '../components/ui/Badge'
import ProgressBar from '../components/ui/ProgressBar'

const steps = [
  { id: 1, label: 'OSINT collection',      sub: 'Scraping public data sources'           },
  { id: 2, label: 'Breach database scan',  sub: 'Checking Have I Been Pwned'             },
  { id: 3, label: 'Social footprint',      sub: 'Analyzing public profiles'              },
  { id: 4, label: 'Dark web check',        sub: 'Searching dark web marketplaces'        },
  { id: 5, label: 'AI risk scoring',       sub: 'Running ML model analysis'              },
  { id: 6, label: 'Generating report',     sub: 'Building your personalized risk report' },
]

export default function Scan() {
  const [email, setEmail]           = useState('')
  const [status, setStatus]         = useState('idle')
  const [progress, setProgress]     = useState(0)
  const [activeStep, setActiveStep] = useState(0)
  const [results, setResults]       = useState(null)

  async function runScan() {
    if (!email) return
    setStatus('scanning')
    setResults(null)
    setProgress(0)
    setActiveStep(0)

    try {
      // Trigger scan on backend immediately
      const { data } = await api.post('/scan', { email })
      const jobId = data.jobId

      // Animate progress steps
      const animateSteps = async () => {
        for (let i = 0; i < steps.length; i++) {
          setActiveStep(i)
          setProgress(Math.round(((i + 1) / steps.length) * 100))
          await new Promise(r => setTimeout(r, 1200))
        }
      }

      // Poll backend until scan is done
      const pollResult = async () => {
        let attempts = 0
        while (attempts < 20) {
          await new Promise(r => setTimeout(r, 1500))
          const res  = await api.get(`/scan/${jobId}`)
          const scan = res.data.scan
          if (scan.status === 'done')  return scan
          if (scan.status === 'error') throw new Error('Scan failed on server')
          attempts++
        }
        throw new Error('Scan timed out — please try again')
      }

      // Run animation and polling at the same time
      const [scan] = await Promise.all([pollResult(), animateSteps()])

      // Map results for display
      setResults([
        {
          category: 'Email breaches',
          count:    scan.breachCount,
          severity: scan.breachCount > 5 ? 'critical' : scan.breachCount > 0 ? 'warning' : 'info',
          detail:   `Found in ${scan.breachCount} data breach databases`,
        },
        {
          category: 'Dark web hits',
          count:    scan.darkWebHits,
          severity: scan.darkWebHits > 0 ? 'critical' : 'info',
          detail:   scan.darkWebHits > 0
            ? `Email listed on ${scan.darkWebHits} dark web sources`
            : 'No dark web exposure found',
        },
        {
          category: 'Risk score',
          count:    scan.riskScore,
          severity: scan.riskScore >= 70 ? 'critical' : scan.riskScore >= 40 ? 'warning' : 'info',
          detail:   `Overall risk level: ${scan.riskLevel}`,
        },
        {
          category: 'Data points',
          count:    scan.dataPoints,
          severity: 'info',
          detail:   'Total OSINT data points collected',
        },
      ])

      setStatus('done')

    } catch (err) {
      console.error('Scan error:', err)
      setStatus('idle')
      alert(err.message || 'Scan failed. Make sure the backend is running on port 3000.')
    }
  }

  function reset() {
    setStatus('idle')
    setEmail('')
    setProgress(0)
    setActiveStep(0)
    setResults(null)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '900px' }}>

      {/* Scan form */}
      <GlassCard>
        <SectionTitle>New OSINT Scan</SectionTitle>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
          <div style={{ flex: 1 }}>
            <label style={{ fontSize: '12px', color: '#64748b', display: 'block', marginBottom: '6px', fontWeight: 500 }}>
              Target email address
            </label>
            <input
              type="email"
              className="input-field"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="target@example.com"
              disabled={status === 'scanning'}
            />
          </div>
          {status === 'idle' ? (
            <button className="btn-primary" onClick={runScan}
              style={{ padding: '11px 28px', whiteSpace: 'nowrap' }}>
              Run Scan
            </button>
          ) : status === 'done' ? (
            <button className="btn-primary" onClick={reset}
              style={{ padding: '11px 28px', whiteSpace: 'nowrap' }}>
              New Scan
            </button>
          ) : (
            <button className="btn-ghost" disabled
              style={{ padding: '11px 28px', whiteSpace: 'nowrap' }}>
              Scanning...
            </button>
          )}
        </div>
      </GlassCard>

      {/* Progress */}
      {(status === 'scanning' || status === 'done') && (
        <GlassCard>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <div style={{ fontSize: '11px', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 700 }}>
              Scan Progress
            </div>
            <span style={{ fontSize: '13px', fontWeight: 700, color: '#06b6d4' }}>{progress}%</span>
          </div>
          <ProgressBar value={progress} color={status === 'done' ? '#10b981' : '#06b6d4'} height={6} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '20px' }}>
            {steps.map((step, i) => {
              const done    = status === 'done' || i < activeStep
              const active  = status === 'scanning' && i === activeStep
              const pending = !done && !active
              return (
                <div key={step.id} style={{
                  display: 'flex', alignItems: 'center', gap: '12px',
                  opacity: pending ? 0.3 : 1, transition: 'opacity 0.3s',
                }}>
                  <div style={{
                    width: '24px', height: '24px', borderRadius: '50%', flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: done   ? 'rgba(16,185,129,0.2)'  :
                                active ? 'rgba(6,182,212,0.2)'   : 'rgba(255,255,255,0.05)',
                    border: `1px solid ${
                      done   ? '#10b981' :
                      active ? '#06b6d4' : 'rgba(255,255,255,0.1)'
                    }`,
                    fontSize: '11px', fontWeight: 700,
                    color: done ? '#10b981' : active ? '#06b6d4' : '#475569',
                    transition: 'all 0.3s',
                  }}>
                    {done ? '✓' : step.id}
                  </div>
                  <div>
                    <div style={{
                      fontSize: '13px', fontWeight: active ? 600 : 400,
                      color: done ? '#10b981' : active ? '#06b6d4' : '#64748b',
                      transition: 'color 0.3s',
                    }}>
                      {step.label}
                      {active && (
                        <span style={{ fontSize: '11px', color: '#334155', fontWeight: 400, marginLeft: '8px' }}>
                          running...
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '11px', color: '#334155' }}>{step.sub}</div>
                  </div>
                </div>
              )
            })}
          </div>
        </GlassCard>
      )}

      {/* Results */}
      {results && status === 'done' && (
        <GlassCard>
          <SectionTitle right={<Badge type="success">Scan Complete</Badge>}>
            Scan Results — {email}
          </SectionTitle>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            {results.map((r, i) => (
              <div key={i} style={{
                padding: '14px 16px', borderRadius: '10px',
                background: 'rgba(255,255,255,0.02)',
                border: `1px solid ${
                  r.severity === 'critical' ? 'rgba(239,68,68,0.2)'  :
                  r.severity === 'warning'  ? 'rgba(245,158,11,0.2)' :
                  'rgba(6,182,212,0.15)'
                }`,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#e2e8f0' }}>{r.category}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{
                      fontSize: '20px', fontWeight: 800,
                      color: r.severity === 'critical' ? '#ef4444' :
                             r.severity === 'warning'  ? '#f59e0b' : '#06b6d4',
                    }}>
                      {r.count}
                    </span>
                    <Badge type={r.severity}>{r.severity}</Badge>
                  </div>
                </div>
                <div style={{ fontSize: '12px', color: '#475569', lineHeight: 1.5 }}>{r.detail}</div>
              </div>
            ))}
          </div>

          {/* View full report */}
          <div style={{ marginTop: '16px', textAlign: 'center' }}>
            <button
              className="btn-primary"
              style={{ padding: '11px 32px' }}
              onClick={() => window.location.href = '/report'}
            >
              View Full Risk Report
            </button>
          </div>
        </GlassCard>
      )}

    </div>
  )
}