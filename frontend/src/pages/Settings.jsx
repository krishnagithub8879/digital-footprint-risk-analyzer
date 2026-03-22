import { useState } from 'react'
import GlassCard from '../components/ui/GlassCard'
import SectionTitle from '../components/ui/SectionTitle'
import useAuthStore from '../store/useAuthStore'

function Toggle({ value, onChange }) {
  return (
    <div
      onClick={() => onChange(!value)}
      style={{
        width: '42px', height: '24px', borderRadius: '12px', flexShrink: 0,
        background: value ? 'linear-gradient(90deg, #06b6d4, #3b82f6)' : 'rgba(255,255,255,0.1)',
        cursor: 'pointer', position: 'relative', transition: 'background 0.3s',
      }}
    >
      <div style={{
        position: 'absolute', top: '4px',
        left: value ? '22px' : '4px',
        width: '16px', height: '16px', borderRadius: '50%',
        background: '#fff', transition: 'left 0.3s',
        boxShadow: '0 1px 4px rgba(0,0,0,0.4)',
      }} />
    </div>
  )
}

function SettingRow({ label, sub, value, onChange, last = false }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '14px 0',
      borderBottom: last ? 'none' : '1px solid rgba(255,255,255,0.04)',
    }}>
      <div>
        <div style={{ fontSize: '13px', color: '#e2e8f0', fontWeight: 500 }}>{label}</div>
        <div style={{ fontSize: '11px', color: '#334155', marginTop: '2px' }}>{sub}</div>
      </div>
      <Toggle value={value} onChange={onChange} />
    </div>
  )
}

export default function Settings() {
  const { user } = useAuthStore()

  const [notif, setNotif] = useState({
    email:   true,
    darkWeb: true,
    breach:  true,
    weekly:  false,
  })

  const [privacy, setPrivacy] = useState({
    autoScan:  true,
    shareData: false,
  })

  const [saved, setSaved] = useState(false)

  function handleSave() {
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '680px' }}>

      {/* Profile */}
      <GlassCard>
        <SectionTitle>Profile</SectionTitle>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {[
            { label: 'Full name', value: user?.name  || '', type: 'text'  },
            { label: 'Email',     value: user?.email || '', type: 'email' },
          ].map(f => (
            <div key={f.label}>
              <label style={{ fontSize: '12px', color: '#64748b', display: 'block', marginBottom: '6px', fontWeight: 500 }}>
                {f.label}
              </label>
              <input type={f.type} defaultValue={f.value} className="input-field" />
            </div>
          ))}
          <div>
            <label style={{ fontSize: '12px', color: '#64748b', display: 'block', marginBottom: '6px', fontWeight: 500 }}>
              Current password
            </label>
            <input type="password" placeholder="••••••••" className="input-field" />
          </div>
          <div>
            <label style={{ fontSize: '12px', color: '#64748b', display: 'block', marginBottom: '6px', fontWeight: 500 }}>
              New password
            </label>
            <input type="password" placeholder="••••••••" className="input-field" />
          </div>
        </div>
      </GlassCard>

      {/* Notifications */}
      <GlassCard>
        <SectionTitle>Notifications</SectionTitle>
        <SettingRow
          label="Email notifications"
          sub="Get alerts sent to your email address"
          value={notif.email}
          onChange={v => setNotif(n => ({ ...n, email: v }))}
        />
        <SettingRow
          label="Dark web alerts"
          sub="Immediate alert when your data appears on dark web"
          value={notif.darkWeb}
          onChange={v => setNotif(n => ({ ...n, darkWeb: v }))}
        />
        <SettingRow
          label="New breach alerts"
          sub="Notify when your email appears in a new breach"
          value={notif.breach}
          onChange={v => setNotif(n => ({ ...n, breach: v }))}
        />
        <SettingRow
          label="Weekly digest"
          sub="Summary of your risk score and activity each week"
          value={notif.weekly}
          onChange={v => setNotif(n => ({ ...n, weekly: v }))}
          last
        />
      </GlassCard>

      {/* Privacy */}
      <GlassCard>
        <SectionTitle>Privacy & Scanning</SectionTitle>
        <SettingRow
          label="Auto-scan weekly"
          sub="Automatically run a full OSINT scan every 7 days"
          value={privacy.autoScan}
          onChange={v => setPrivacy(p => ({ ...p, autoScan: v }))}
        />
        <SettingRow
          label="Share anonymized data"
          sub="Help improve our AI model with fully anonymized reports"
          value={privacy.shareData}
          onChange={v => setPrivacy(p => ({ ...p, shareData: v }))}
          last
        />
      </GlassCard>

      {/* Danger zone */}
      <GlassCard>
        <SectionTitle>Danger Zone</SectionTitle>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', borderRadius: '10px', background: 'rgba(239,68,68,0.04)', border: '1px solid rgba(239,68,68,0.15)' }}>
            <div>
              <div style={{ fontSize: '13px', color: '#e2e8f0', fontWeight: 500 }}>Delete all scan data</div>
              <div style={{ fontSize: '11px', color: '#334155', marginTop: '2px' }}>Permanently remove all your collected OSINT data</div>
            </div>
            <button className="btn-ghost" style={{ color: '#ef4444', borderColor: 'rgba(239,68,68,0.3)', whiteSpace: 'nowrap', padding: '7px 14px' }}>
              Delete Data
            </button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', borderRadius: '10px', background: 'rgba(239,68,68,0.04)', border: '1px solid rgba(239,68,68,0.15)' }}>
            <div>
              <div style={{ fontSize: '13px', color: '#e2e8f0', fontWeight: 500 }}>Delete account</div>
              <div style={{ fontSize: '11px', color: '#334155', marginTop: '2px' }}>Permanently delete your account and all associated data</div>
            </div>
            <button className="btn-ghost" style={{ color: '#ef4444', borderColor: 'rgba(239,68,68,0.3)', whiteSpace: 'nowrap', padding: '7px 14px' }}>
              Delete Account
            </button>
          </div>
        </div>
      </GlassCard>

      {/* Save */}
      <div style={{ display: 'flex', gap: '12px', paddingBottom: '24px' }}>
        <button className="btn-primary" style={{ padding: '11px 32px' }} onClick={handleSave}>
          {saved ? '✓ Saved successfully!' : 'Save Changes'}
        </button>
        <button className="btn-ghost" style={{ padding: '11px 24px' }}>Cancel</button>
      </div>

    </div>
  )
}
