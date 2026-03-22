import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import useAuthStore from '../store/useAuthStore'
import api from '../services/api'

export default function Register() {
  const [form, setForm]       = useState({ name: '', email: '', password: '', confirm: '' })
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)
  const { login }             = useAuthStore()
  const navigate              = useNavigate()

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.name || !form.email || !form.password) { setError('Please fill all fields'); return }
    if (form.password !== form.confirm) { setError('Passwords do not match'); return }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return }
    setLoading(true)
    setError('')
    try {
      const res = await api.post('/auth/register', {
        name:     form.name,
        email:    form.email,
        password: form.password,
      })
      login(res.data.user, res.data.token)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const fields = [
    { name: 'name',     label: 'Full name',        type: 'text',     placeholder: 'John Doe' },
    { name: 'email',    label: 'Email address',    type: 'email',    placeholder: 'you@example.com' },
    { name: 'password', label: 'Password',         type: 'password', placeholder: '••••••••' },
    { name: 'confirm',  label: 'Confirm password', type: 'password', placeholder: '••••••••' },
  ]

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'fixed', top: '10%', right: '10%', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(59,130,246,0.07) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'fixed', bottom: '10%', left: '10%', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(6,182,212,0.07) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <div className="glass-card glow-cyan" style={{ width: '100%', maxWidth: '420px', padding: '44px 40px' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div className="gradient-text" style={{ fontSize: '32px', fontWeight: 900, letterSpacing: '0.12em' }}>DFRA</div>
          <div style={{ fontSize: '11px', color: '#334155', marginTop: '6px', letterSpacing: '0.06em' }}>DIGITAL FOOTPRINT RISK ANALYZER</div>
          <div style={{ width: '40px', height: '2px', background: 'linear-gradient(90deg, #06b6d4, #3b82f6)', margin: '12px auto 0', borderRadius: '1px' }} />
        </div>

        <div style={{ marginBottom: '22px' }}>
          <div style={{ fontSize: '20px', fontWeight: 700, color: '#e2e8f0' }}>Create account</div>
          <div style={{ fontSize: '13px', color: '#475569', marginTop: '4px' }}>Start protecting your digital identity</div>
        </div>

        {error && (
          <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: '8px', padding: '10px 14px', fontSize: '13px', color: '#ef4444', marginBottom: '16px' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {fields.map(f => (
            <div key={f.name}>
              <label style={{ fontSize: '12px', color: '#64748b', display: 'block', marginBottom: '6px', fontWeight: 500 }}>{f.label}</label>
              <input name={f.name} type={f.type} className="input-field" value={form[f.name]} onChange={handleChange} placeholder={f.placeholder} />
            </div>
          ))}
          <button type="submit" className="btn-primary" disabled={loading}
            style={{ width: '100%', padding: '13px', fontSize: '14px', marginTop: '6px' }}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '22px', fontSize: '13px', color: '#475569' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#06b6d4', textDecoration: 'none', fontWeight: 600 }}>Sign in</Link>
        </div>
      </div>
    </div>
  )
}
