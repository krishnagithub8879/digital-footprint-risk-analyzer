const express = require('express')
const Scan    = require('../models/Scan')
const { protect } = require('../middleware/auth')

const router = express.Router()

// ─── GET /api/risk/score ──────────────────────────────────────────────────────
router.get('/score', protect, async (req, res) => {
  const latest = await Scan.findOne({
    user:   req.user._id,
    status: 'done',
  }).sort({ createdAt: -1 })

  if (!latest) {
    return res.json({
      success:     true,
      score:       0,
      level:       'Low',
      breaches:    0,
      darkWebHits: 0,
      dataPoints:  0,
      reasons:     [],
      trendData:   [],
      lastScan:    null,
    })
  }

  res.json({
    success:     true,
    score:       latest.riskScore,
    level:       latest.riskLevel,
    breaches:    latest.breachCount,
    darkWebHits: latest.darkWebHits,
    dataPoints:  latest.dataPoints,
    reasons:     latest.reasons,
    trendData:   latest.trendData,
    lastScan:    latest.createdAt,
  })
})

// ─── GET /api/risk/alerts ─────────────────────────────────────────────────────
router.get('/alerts', protect, async (req, res) => {
  const latest = await Scan.findOne({
    user:   req.user._id,
    status: 'done',
  }).sort({ createdAt: -1 })

  res.json({
    success: true,
    alerts:  latest?.alerts || [],
  })
})

// ─── GET /api/risk/report ─────────────────────────────────────────────────────
router.get('/report', protect, async (req, res) => {
  const latest = await Scan.findOne({
    user:   req.user._id,
    status: 'done',
  }).sort({ createdAt: -1 })

  if (!latest) {
    return res.status(404).json({
      success: false,
      message: 'No completed scan found. Run a scan first.',
    })
  }

  res.json({ success: true, report: latest })
})

// ─── GET /api/risk/recommendations ───────────────────────────────────────────
router.get('/recommendations', protect, async (req, res) => {
  const latest = await Scan.findOne({
    user:   req.user._id,
    status: 'done',
  }).sort({ createdAt: -1 })

  res.json({
    success:         true,
    recommendations: latest?.recommendations || [],
  })
})

// ─── GET /api/risk/history ────────────────────────────────────────────────────
router.get('/history', protect, async (req, res) => {
  const scans = await Scan.find({
    user:   req.user._id,
    status: 'done',
  })
    .sort({ createdAt: -1 })
    .select('riskScore riskLevel breachCount darkWebHits createdAt email')
    .limit(10)

  res.json({ success: true, history: scans })
})

module.exports = router
