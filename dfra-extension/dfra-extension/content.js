// DFRA Content Script
// Runs on every page — checks if current site is risky

(function() {
  'use strict'

  let alertShown = false

  // Listen for messages from background
  chrome.runtime.onMessage.addListener((message) => {
    if (message.type === 'SHOW_PAGE_ALERT' && !alertShown) {
      showPageAlert(message.score, message.level)
    }
  })

  // Show floating alert banner on page
  function showPageAlert(score, level) {
    if (alertShown) return
    alertShown = true

    const color = score >= 80 ? '#dc2626' :
                  score >= 60 ? '#ef4444' :
                  score >= 40 ? '#f59e0b' : '#10b981'

    const banner = document.createElement('div')
    banner.id    = 'dfra-alert-banner'
    banner.style.cssText = `
      position: fixed;
      top: 16px;
      right: 16px;
      z-index: 2147483647;
      background: linear-gradient(135deg, #0d1b2e, #0a0e1a);
      border: 1px solid ${color}40;
      border-left: 3px solid ${color};
      border-radius: 10px;
      padding: 12px 16px;
      min-width: 260px;
      max-width: 320px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.4);
      font-family: -apple-system, BlinkMacSystemFont, 'Inter', sans-serif;
      animation: dfraSlideIn 0.3s ease;
    `

    banner.innerHTML = `
      <style>
        @keyframes dfraSlideIn {
          from { transform: translateX(120%); opacity: 0; }
          to   { transform: translateX(0);    opacity: 1; }
        }
        #dfra-alert-banner * { box-sizing: border-box; }
        #dfra-close-btn:hover { opacity: 1 !important; }
      </style>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
        <div style="display:flex;align-items:center;gap:8px;">
          <div style="width:8px;height:8px;border-radius:50%;background:${color};box-shadow:0 0 6px ${color};"></div>
          <span style="font-size:12px;font-weight:700;color:${color};text-transform:uppercase;letter-spacing:0.06em;">DFRA Alert</span>
        </div>
        <button id="dfra-close-btn" style="background:none;border:none;color:#64748b;cursor:pointer;font-size:16px;padding:0;opacity:0.7;line-height:1;">×</button>
      </div>
      <div style="font-size:13px;font-weight:600;color:#e2e8f0;margin-bottom:4px;">
        Risk Score: ${score} — ${level}
      </div>
      <div style="font-size:11px;color:#64748b;line-height:1.5;">
        Your digital footprint has been flagged. Check your DFRA dashboard for details.
      </div>
      <div style="margin-top:10px;display:flex;gap:8px;">
        <a href="http://localhost:5173" target="_blank" style="flex:1;text-align:center;padding:6px;border-radius:6px;background:linear-gradient(135deg,#06b6d4,#3b82f6);color:white;text-decoration:none;font-size:11px;font-weight:600;">
          View Dashboard
        </a>
        <button id="dfra-dismiss-btn" style="flex:1;padding:6px;border-radius:6px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);color:#94a3b8;cursor:pointer;font-size:11px;">
          Dismiss
        </button>
      </div>
    `

    document.body.appendChild(banner)

    // Close button
    document.getElementById('dfra-close-btn').addEventListener('click', () => {
      banner.remove()
    })

    // Dismiss button
    document.getElementById('dfra-dismiss-btn').addEventListener('click', () => {
      banner.remove()
    })

    // Auto dismiss after 8 seconds
    setTimeout(() => {
      if (document.getElementById('dfra-alert-banner')) {
        banner.style.animation = 'dfraSlideIn 0.3s ease reverse'
        setTimeout(() => banner.remove(), 300)
      }
    }, 8000)
  }

  // Check risk on page load for high risk users
  chrome.storage.local.get(['riskScore', 'riskLevel', 'authToken'], (data) => {
    if (data.authToken && data.riskScore >= 70) {
      // Only show on external sites, not localhost
      const isLocalhost = window.location.hostname === 'localhost' ||
                          window.location.hostname === '127.0.0.1'
      if (!isLocalhost) {
        setTimeout(() => showPageAlert(data.riskScore, data.riskLevel), 2000)
      }
    }
  })
})()
