import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Scan from './pages/Scan'
import Report from './pages/Report'
import DarkWeb from './pages/DarkWeb'
import Alerts from './pages/Alerts'
import Settings from './pages/Settings'
import AppLayout from './components/layout/AppLayout'
import useAuthStore from './store/useAuthStore'

function PrivateRoute({ children }) {
  const { token } = useAuthStore()
  return token ? children : <Navigate to="/login" replace />
}

function Protected({ title, children }) {
  return (
    <PrivateRoute>
      <AppLayout title={title}>{children}</AppLayout>
    </PrivateRoute>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login"    element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/"         element={<Protected title="Security Operations Center"><Dashboard /></Protected>} />
        <Route path="/scan"     element={<Protected title="Run New Scan"><Scan /></Protected>} />
        <Route path="/report"   element={<Protected title="Risk Report"><Report /></Protected>} />
        <Route path="/darkweb"  element={<Protected title="Dark Web Monitor"><DarkWeb /></Protected>} />
        <Route path="/alerts"   element={<Protected title="Alerts Center"><Alerts /></Protected>} />
        <Route path="/settings" element={<Protected title="Settings"><Settings /></Protected>} />
        <Route path="*"         element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
