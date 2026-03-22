const API_BASE = 'http://localhost:3000/api'

// ─── DOM refs ─────────────────────────────────────────────────────────────────
const loginView     = document.getElementById('login-view')
const dashboardView = document.getElementById('dashboard-view')
const loginEmail    = document.getElementById('login-email')
const loginPassword = document.getElementById('login-password')
const loginBtn      = document.getElementById('login-btn')
const loginError    = document.getElementById('login-error')
const logoutBtn     = document.getElementById('logout-btn')
const refreshBtn    = document.getElementById('refresh-btn')
const lastUpdated   = document.getElementById('last-updated')
const riskScoreVal  = document.getElementById('risk-score-val')
const riskLevelBadge= document.getElementById('risk-level-badge')
const gaugeArc      = document.getElementById('gauge-arc')
const statBreaches  = document.getElementById('stat-breaches')
const statDarkweb   = document.getElementById('stat-darkweb')
const statDatapoints= document.getElementById('stat-datapoints')
const alertsList    = document.getElementById('alerts-list')

// ─── Init ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  const data = await getMessage('GET_DATA')

  if (data.authToken) {
    showDashboard(data)
  } else {
    showLogin()
  }
})

// ─── Login ────────────────────────────────────────────────────────────────────
loginBtn.addEventListener('click', async () => {
  const email    = loginEmail.value.trim()
  const password = loginPassword.value

  if (!email || !password) {
    showError('Please fill all fields')
    return
  }

  loginBtn.textContent = 'Signing in...'
  loginBtn.disabled    = true
  loginError.textContent = ''

  try {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ email, password }),
    })

    const result = await response.json()

    if (!response.ok || !result.success) {
      showError(result.message || 'Login failed')
      loginBtn.textContent = 'Sign In'
      loginBtn.disabled    = false
      return
    }

    // Save token and load dashboard
    await getMessage('SAVE_TOKEN', { token: result.token })
    const data = await getMessage('GET_DATA')
    showDashboard(data)

  } catch (err) {
    showError('Cannot connect to DFRA backend. Make sure it is running on port 3000.')
    loginBtn.textContent = 'Sign In'
    loginBtn.disabled    = false
  }
})

// Allow Enter key to login
loginPassword.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') loginBtn.click()
})

// ─── Logout ───────────────────────────────────────────────────────────────────
logoutBtn.addEventListener('click', async () => {
  await getMessage('LOGOUT')
  showLogin()
})

// ─── Refresh ──────────────────────────────────────────────────────────────────
refreshBtn.addEventListener('click', async () => {
  refreshBtn.style.animation = 'spin 0.5s linear'
  refreshBtn.textContent     = '↻'

  await getMessage('POLL_NOW')
  await new Promise(r => setTimeout(r, 1500))

  const data = await getMessage('GET_DATA')
  updateDashboard(data)

  refreshBtn.style.animation = ''
})

// ─── Show login view ──────────────────────────────────────────────────────────
function showLogin() {
  loginView.classList.remove('hidden')
  dashboardView.classList.add('hidden')
  loginBtn.textContent   = 'Sign In'
  loginBtn.disabled      = false
  loginEmail.value       = ''
  loginPassword.value    = ''
  loginError.textContent = ''
}

// ─── Show dashboard view ──────────────────────────────────────────────────────
function showDashboard(data) {
  loginView.classList.add('hidden')
  dashboardView.classList.remove('hidden')
  updateDashboard(data)
}

// ─── Update dashboard with data ───────────────────────────────────────────────
function updateDashboard(data) {
  const score      = data.riskScore   || 0
  const level      = data.riskLevel   || 'Low'
  const breaches   = data.breaches    || 0
  const darkWeb    = data.darkWebHits || 0
  const dataPoints = data.dataPoints  || 0
  const alerts     = data.alerts      || []

  // Update score
  riskScoreVal.textContent = score

  // Update gauge color
  const color = score >= 80 ? '#dc2626' :
                score >= 60 ? '#ef4444' :
                score >= 40 ? '#f59e0b' : '#10b981'

  riskScoreVal.style.color = color
  gaugeArc.setAttribute('stroke', color)
  gaugeArc.style.filter    = `drop-shadow(0 0 6px ${color}80)`

  // Update gauge arc
  const circumference = 2 * Math.PI * 38
  const arc           = circumference * 0.75
  const filled        = arc * (score / 100)
  gaugeArc.setAttribute('stroke-dasharray', `${filled} ${circumference - filled}`)

  // Update risk badge
  const levelLower = level.toLowerCase()
  riskLevelBadge.textContent = level
  riskLevelBadge.className   = `risk-badge ${levelLower}`

  // Update stats
  statBreaches.textContent   = breaches
  statDarkweb.textContent    = darkWeb
  statDatapoints.textContent = dataPoints

  statBreaches.className  = `stat-val ${breaches  > 0 ? 'danger' : 'cyan'}`
  statDarkweb.className   = `stat-val ${darkWeb   > 0 ? 'danger' : 'cyan'}`

  // Update last updated time
  if (data.lastUpdated) {
    const diff = Date.now() - new Date(data.lastUpdated).getTime()
    const mins = Math.floor(diff / 60000)
    lastUpdated.textContent = mins < 1 ? 'Just now' : `${mins}m ago`
  }

  // Update alerts
  renderAlerts(alerts)
}

// ─── Render alerts list ───────────────────────────────────────────────────────
function renderAlerts(alerts) {
  if (!alerts || alerts.length === 0) {
    alertsList.innerHTML = '<div class="empty-state">No alerts yet — run a scan</div>'
    return
  }

  alertsList.innerHTML = alerts.slice(0, 5).map(alert => {
    const type = alert.type || 'info'
    return `
      <div class="alert-item ${type === 'critical' ? '' : type}">
        <div class="alert-dot ${type === 'critical' ? '' : type}"></div>
        <div>
          <div class="alert-title">${escapeHtml(alert.title || '')}</div>
          <div class="alert-message">${escapeHtml(alert.message || '')}</div>
        </div>
      </div>
    `
  }).join('')
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function showError(msg) {
  loginError.textContent = msg
}

function getMessage(type, extra = {}) {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ type, ...extra }, resolve)
  })
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}
