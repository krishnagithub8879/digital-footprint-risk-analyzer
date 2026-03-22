import Sidebar from './Sidebar'
import Topbar from './Topbar'

export default function AppLayout({ children, title }) {
  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <Topbar title={title} />
        <main style={{ flex: 1, overflowY: 'auto', padding: '24px', background: 'transparent' }}>
          {children}
        </main>
      </div>
    </div>
  )
}
