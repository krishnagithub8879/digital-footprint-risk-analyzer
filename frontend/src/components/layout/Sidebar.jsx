import { NavLink, useNavigate } from 'react-router-dom'
import useAuthStore from '../../store/useAuthStore'

const navGroups = [
  { section: 'Monitor', items: [
    { label: 'Dashboard',   path: '/',         icon: '▣' },
    { label: 'Scan',        path: '/scan',     icon: '◎' },
    { label: 'Risk Report', path: '/report',   icon: '◈' },
  ]},
  { section: 'Threat Intel', items: [
    { label: 'Dark Web',    path: '/darkweb',  icon: '◉' },
    { label: 'Alerts',      path: '/alerts',   icon: '◆' },
  ]},
  { section: 'Account', items: [
    { label: 'Settings',    path: '/settings', icon: '◧' },
  ]},
]

export default function Sidebar() {
  const navigate        = useNavigate()
  const { user, logout } = useAuthStore()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U'

  return (
    <aside style={{
      width: '225px', flexShrink: 0,
      background: 'rgba(6,182,212,0.02)',
      borderRight: '1px solid rgba(6,182,212,0.1)',
      display: 'flex', flexDirection: 'column',
    }}>
      <div style={{ padding: '22px 20px', borderBottom: '1px solid rgba(6,182,212,0.1)' }}>
        <div className="gradient-text" style={{ fontSize: '18px', fontWeight: 800, letterSpacing: '0.08em' }}>DFRA</div>
        <div style={{ fontSize: '10px', color: '#334155', marginTop: '3px', letterSpacing: '0.04em' }}>Digital Footprint Analyzer</div>
      </div>

      <nav style={{ flex: 1, paddingTop: '10px', overflowY: 'auto' }}>
        {navGroups.map(group => (
          <div key={group.section} style={{ marginBottom: '4px' }}>
            <div style={{ fontSize: '10px', color: '#1e3a5f', padding: '12px 20px 4px', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 700 }}>
              {group.section}
            </div>
            {group.items.map(item => (
              <NavLink key={item.path} to={item.path} end={item.path === '/'}
                style={({ isActive }) => ({
                  display: 'flex', alignItems: 'center', gap: '10px',
                  padding: '10px 20px', fontSize: '13px', cursor: 'pointer',
                  textDecoration: 'none', transition: 'all 0.2s',
                  color:      isActive ? '#06b6d4' : '#475569',
                  background: isActive ? 'rgba(6,182,212,0.08)' : 'transparent',
                  borderLeft: `2px solid ${isActive ? '#06b6d4' : 'transparent'}`,
                })}
              >
                {({ isActive }) => (
                  <>
                    <span style={{ fontSize: '14px', opacity: isActive ? 1 : 0.5 }}>{item.icon}</span>
                    <span style={{ fontWeight: isActive ? 600 : 400 }}>{item.label}</span>
                    {isActive && (
                      <div style={{ marginLeft: 'auto', width: '4px', height: '4px', borderRadius: '50%', background: '#06b6d4', boxShadow: '0 0 6px #06b6d4' }} />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div style={{ padding: '14px 20px', borderTop: '1px solid rgba(6,182,212,0.1)', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{ width: '32px', height: '32px', borderRadius: '50%', flexShrink: 0, background: 'linear-gradient(135deg, #06b6d4, #3b82f6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 700, color: '#fff' }}>
          {initials}
        </div>
        <div style={{ flex: 1, overflow: 'hidden' }}>
          <div style={{ fontSize: '12px', color: '#e2e8f0', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name || 'User'}</div>
          <div style={{ fontSize: '10px', color: '#334155' }}>Free plan</div>
        </div>
        <button onClick={handleLogout} title="Logout"
          style={{ background: 'none', border: 'none', color: '#334155', cursor: 'pointer', fontSize: '16px', padding: '4px', transition: 'color 0.2s' }}
          onMouseEnter={e => e.target.style.color = '#ef4444'}
          onMouseLeave={e => e.target.style.color = '#334155'}
        >⏻</button>
      </div>
    </aside>
  )
}
