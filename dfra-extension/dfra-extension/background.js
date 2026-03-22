const API_BASE = 'http://localhost:3000/api'
const POLL_INTERVAL_MINUTES = 30

// ─── On install ───────────────────────────────────────────────────────────────
chrome.runtime.onInstalled.addListener(() => {
  console.log('DFRA Extension installed')
  setupAlarm()
  pollRiskData()
})

// ─── On startup ──────────────────────────────────────────────────────────────
chrome.runtime.onStartup.addListener(() => {
  setupAlarm()
  pollRiskData()
})

// ─── Setup polling alarm ──────────────────────────────────────────────────────
function setupAlarm() {
  chrome.alarms.create('pollRisk', {
    periodInMinutes: POLL_INTERVAL_MINUTES
  })
}

// ─── Alarm fires → poll ───────────────────────────────────────────────────────
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'pollRisk') {
    pollRiskData()
  }
})

// ─── Poll risk data from backend ──────────────────────────────────────────────
async function pollRiskData() {
  try {
    const token = await getToken()
    if (!token) {
      updateBadge('?', '#64748b')
      return
    }

    const response = await fetch(`${API_BASE}/risk/score`, {
      headers: { Authorization: `Bearer ${token}` }
    })

    if (!response.ok) {
      if (response.status === 401) {
        await clearToken()
        updateBadge('?', '#64748b')
      }
      return
    }

    const data = await response.json()

    if (!data.success) return

    const score = data.score || 0
    const level = data.level || 'Low'

    // Save to storage
    await chrome.storage.local.set({
      riskScore:   score,
      riskLevel:   level,
      breaches:    data.breaches    || 0,
      darkWebHits: data.darkWebHits || 0,
      dataPoints:  data.dataPoints  || 0,
      lastUpdated: new Date().toISOString(),
    })

    // Update badge
    const badgeColor = score >= 80 ? '#dc2626' :
                       score >= 60 ? '#ef4444' :
                       score >= 40 ? '#f59e0b' : '#10b981'
    updateBadge(String(score), badgeColor)

    // Check for new critical alerts
    await checkAlerts(token, score)

  } catch (err) {
    console.error('DFRA poll error:', err)
    updateBadge('!', '#ef4444')
  }
}

// ─── Check for new alerts ─────────────────────────────────────────────────────
async function checkAlerts(token, currentScore) {
  try {
    const response = await fetch(`${API_BASE}/risk/alerts`, {
      headers: { Authorization: `Bearer ${token}` }
    })

    if (!response.ok) return

    const data = await response.json()
    const alerts = data.alerts || []

    const criticalAlerts = alerts.filter(a => a.type === 'critical')

    // Get previously notified alerts
    const stored = await chrome.storage.local.get('notifiedAlerts')
    const notified = stored.notifiedAlerts || []

    // Notify for new critical alerts
    for (const alert of criticalAlerts) {
      const alertKey = `${alert.title}-${alert.message}`
      if (!notified.includes(alertKey)) {
        showNotification(alert.title, alert.message, 'critical')
        notified.push(alertKey)
      }
    }

    // Keep only last 20 notified
    await chrome.storage.local.set({
      notifiedAlerts: notified.slice(-20),
      alerts: alerts.slice(0, 10),
    })

  } catch (err) {
    console.error('DFRA alert check error:', err)
  }
}

// ─── Show Chrome notification ─────────────────────────────────────────────────
function showNotification(title, message, type) {
  chrome.notifications.create({
    type:     'basic',
    iconUrl:  'icons/icon48.png',
    title:    `DFRA Alert: ${title}`,
    message:  message,
    priority: type === 'critical' ? 2 : 1,
  })
}

// ─── Update extension badge ───────────────────────────────────────────────────
function updateBadge(text, color) {
  chrome.action.setBadgeText({ text })
  chrome.action.setBadgeBackgroundColor({ color })
}

// ─── Token helpers ────────────────────────────────────────────────────────────
async function getToken() {
  const result = await chrome.storage.local.get('authToken')
  return result.authToken || null
}

async function clearToken() {
  await chrome.storage.local.remove('authToken')
}

// ─── Message listener (from popup) ───────────────────────────────────────────
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'SAVE_TOKEN') {
    chrome.storage.local.set({ authToken: message.token }, () => {
      pollRiskData()
      sendResponse({ success: true })
    })
    return true
  }

  if (message.type === 'POLL_NOW') {
    pollRiskData().then(() => sendResponse({ success: true }))
    return true
  }

  if (message.type === 'LOGOUT') {
    chrome.storage.local.remove(['authToken', 'riskScore', 'riskLevel', 'alerts'])
    updateBadge('', '#64748b')
    sendResponse({ success: true })
    return true
  }

  if (message.type === 'GET_DATA') {
    chrome.storage.local.get(
      ['riskScore', 'riskLevel', 'breaches', 'darkWebHits', 'dataPoints', 'lastUpdated', 'alerts', 'authToken'],
      (data) => sendResponse(data)
    )
    return true
  }
})
