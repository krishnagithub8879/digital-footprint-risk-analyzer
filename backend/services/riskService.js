const axios = require('axios')

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000'

/**
 * Call the FastAPI AI service to calculate risk score
 * Falls back to rule-based scoring if AI service is unavailable
 */
const calculateRiskScore = async (osintData, darkWebData) => {
  try {
    const response = await axios.post(
      `${AI_SERVICE_URL}/api/analyze`,
      {
        osint:   osintData,
        darkWeb: darkWebData,
      },
      { timeout: 15000 }
    )

    console.log(`✅ AI service responded — Risk score: ${response.data.riskScore}`)
    return response.data

  } catch (err) {
    console.warn(`⚠️  AI service unavailable (${err.message}) — using fallback scoring`)
    return fallbackScoring(osintData, darkWebData)
  }
}

/**
 * Rule-based fallback if AI service is down
 */
const fallbackScoring = (osintData, darkWebData) => {
  const breachCount    = Array.isArray(osintData.breaches)      ? osintData.breaches.length      : (osintData.breachCount    || 0)
  const darkWebHits    = darkWebData.totalHits                  || 0
  const pasteCount     = Array.isArray(osintData.pastes)        ? osintData.pastes.length        : (osintData.pasteCount     || 0)
  const publicProfiles = Array.isArray(osintData.socialProfiles)? osintData.socialProfiles.filter(p => p.public).length : 0

  let score = 0
  score += Math.min(breachCount    * 8, 35)
  score += Math.min(darkWebHits    * 7, 25)
  score += Math.min(pasteCount     * 4, 10)
  score += Math.min(publicProfiles * 3, 15)
  score  = Math.min(score, 100)

  const level = score >= 70 ? 'High' : score >= 40 ? 'Medium' : 'Low'

  const alerts = []
  if (darkWebHits > 0) {
    alerts.push({ type: 'critical', title: 'Dark web exposure',  message: `Email found on ${darkWebHits} dark web sources`, time: 'Just now' })
  }
  if (breachCount > 0) {
    alerts.push({ type: 'warning',  title: 'Breach detected',    message: `Found in ${breachCount} data breaches`,          time: 'Just now' })
  }
  alerts.push({ type: 'info', title: 'Scan completed', message: `OSINT scan finished — ${osintData.dataPoints || 0} data points collected`, time: 'Just now' })

  return {
    riskScore:   score,
    riskLevel:   level,
    breachCount,
    darkWebHits,
    dataPoints:  osintData.dataPoints || 0,
    reasons: [
      { label: 'Data leaks',      value: Math.min(breachCount    * 18, 95), color: '#ef4444' },
      { label: 'Social exposure', value: Math.min(publicProfiles * 16, 85), color: '#f59e0b' },
      { label: 'Dark web hits',   value: Math.min(darkWebHits    * 14, 80), color: '#8b5cf6' },
      { label: 'Weak passwords',  value: breachCount > 2 ? 65 : 30,         color: '#06b6d4' },
      { label: 'Location data',   value: Math.min(publicProfiles * 10, 55), color: '#10b981' },
    ],
    alerts,
    recommendations: [
      { icon: '🔐', text: 'Enable 2FA on all accounts immediately',   priority: 'critical' },
      { icon: '🔑', text: 'Change passwords on breached services',    priority: 'critical' },
      { icon: '📵', text: 'Remove phone number from public profiles', priority: 'warning'  },
      { icon: '🌐', text: 'Request removal from data broker sites',   priority: 'warning'  },
      { icon: '📧', text: 'Use email alias for public signups',       priority: 'info'     },
    ],
    trendData: [
      { month: 'Oct', score: Math.max(score - 30, 5) },
      { month: 'Nov', score: Math.max(score - 22, 5) },
      { month: 'Dec', score: Math.max(score - 15, 5) },
      { month: 'Jan', score: Math.max(score - 10, 5) },
      { month: 'Feb', score: Math.max(score - 5,  5) },
      { month: 'Mar', score },
    ],
    xaiFactors: [
      { factor: 'Data breach exposure', impact: `+${breachCount * 8} pts`,    points: breachCount * 8,    color: '#ef4444' },
      { factor: 'Dark web detections',  impact: `+${darkWebHits * 7} pts`,    points: darkWebHits * 7,    color: '#ef4444' },
      { factor: 'Social overexposure',  impact: `+${publicProfiles * 3} pts`, points: publicProfiles * 3, color: '#f59e0b' },
    ],
    confidence: 0.75,
  }
}

module.exports = { calculateRiskScore }
