const express    = require('express')
const Scan       = require('../models/Scan')
const Alert      = require('../models/Alert')
const { protect }     = require('../middleware/auth')
const { scanLimiter } = require('../middleware/rateLimiter')
const { collectOSINT }      = require('../services/osintService')
const { scanDarkWeb }       = require('../services/darkWebService')
const { calculateRiskScore } = require('../services/riskService')
const { sendAlertEmail }    = require('../services/emailService')

const router = express.Router()

// ─── POST /api/scan ───────────────────────────────────────────────────────────
// Trigger a new OSINT scan
router.post('/', protect, scanLimiter, async (req, res) => {
  const { email } = req.body

  if (!email) {
    return res.status(400).json({ success: false, message: 'Email address is required' })
  }

  // Create scan record with pending status
  const scan = await Scan.create({
    user:   req.user._id,
    email,
    status: 'running',
  })

  // Run scan asynchronously — don't await so we respond immediately
  runScanAsync(scan._id, email, req.user)

  res.json({
    success: true,
    jobId:   scan._id,
    message: 'Scan started — poll /api/scan/:id for results',
  })
})

// ─── Async scan runner ────────────────────────────────────────────────────────
async function runScanAsync(scanId, email, user) {
  try {
    const osintData   = await collectOSINT(email)
    const darkWebData = await scanDarkWeb(email)
    const result      = await calculateRiskScore(osintData, darkWebData)

    // Make sure alerts is always an array
    const alerts          = Array.isArray(result.alerts)          ? result.alerts          : []
    const recommendations = Array.isArray(result.recommendations) ? result.recommendations : []
    const reasons         = Array.isArray(result.reasons)         ? result.reasons         : []
    const trendData       = Array.isArray(result.trendData)       ? result.trendData       : []

    // Save scan results to MongoDB
    await Scan.findByIdAndUpdate(scanId, {
      riskScore:       result.riskScore   || 0,
      riskLevel:       result.riskLevel   || 'Low',
      breachCount:     result.breachCount || 0,
      darkWebHits:     result.darkWebHits || 0,
      dataPoints:      result.dataPoints  || 0,
      reasons,
      alerts,
      recommendations,
      trendData,
      status: 'done',
    })

    // Save alerts to Alert collection
    for (const alert of alerts) {
      await Alert.create({
        user:     user._id,
        type:     alert.type    || 'info',
        title:    alert.title   || 'Alert',
        message:  alert.message || '',
        category: alert.type === 'critical' ? 'Dark Web' : 'Breach',
      })
    }

    // Send email for critical alerts
    if (alerts.some(a => a.type === 'critical') && user.notifications?.email) {
      const criticalAlert = alerts.find(a => a.type === 'critical')
      await sendAlertEmail({
        to:           user.email,
        name:         user.name,
        alertType:    criticalAlert.type,
        alertTitle:   criticalAlert.title,
        alertMessage: criticalAlert.message,
      })
    }

    console.log(`✅ Scan ${scanId} complete — Risk score: ${result.riskScore}`)

  } catch (err) {
    console.error(`❌ Scan ${scanId} failed:`, err.message)
    await Scan.findByIdAndUpdate(scanId, { status: 'error' })
  }
}


// ─── GET /api/scan/:id ────────────────────────────────────────────────────────
// Poll scan result by job ID
router.get('/:id', protect, async (req, res) => {
  const scan = await Scan.findById(req.params.id)

  if (!scan) {
    return res.status(404).json({ success: false, message: 'Scan not found' })
  }

  if (scan.user.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Not authorized to view this scan' })
  }

  res.json({ success: true, scan })
})

// ─── GET /api/scan ────────────────────────────────────────────────────────────
// Get all scans for current user
router.get('/', protect, async (req, res) => {
  const scans = await Scan.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .limit(20)

  res.json({ success: true, count: scans.length, scans })
})

// ─── DELETE /api/scan/:id ─────────────────────────────────────────────────────
router.delete('/:id', protect, async (req, res) => {
  const scan = await Scan.findById(req.params.id)
  if (!scan) return res.status(404).json({ success: false, message: 'Scan not found' })
  if (scan.user.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Not authorized' })
  }
  await scan.deleteOne()
  res.json({ success: true, message: 'Scan deleted' })
})

module.exports = router
