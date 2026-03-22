const express = require('express')
const Scan    = require('../models/Scan')
const { protect } = require('../middleware/auth')
const { scanDarkWeb } = require('../services/darkWebService')

const router = express.Router()

// ─── GET /api/darkweb/hits ────────────────────────────────────────────────────
router.get('/hits', protect, async (req, res) => {
  const latest = await Scan.findOne({
    user:   req.user._id,
    status: 'done',
  }).sort({ createdAt: -1 })

  if (!latest) {
    return res.json({
      success:       true,
      totalHits:     0,
      activeListings:0,
      hits:          [],
    })
  }

  // Re-use dark web service with the scanned email
  const darkWebData = await scanDarkWeb(latest.email)

  res.json({
    success:        true,
    totalHits:      darkWebData.totalHits,
    activeListings: darkWebData.activeListings,
    lastDetected:   darkWebData.lastDetected,
    hits:           darkWebData.hits,
  })
})

// ─── GET /api/darkweb/stats ───────────────────────────────────────────────────
router.get('/stats', protect, async (req, res) => {
  const latest = await Scan.findOne({
    user:   req.user._id,
    status: 'done',
  }).sort({ createdAt: -1 })

  res.json({
    success:        true,
    totalHits:      latest?.darkWebHits     || 0,
    activeListings: latest ? Math.ceil(latest.darkWebHits * 0.75) : 0,
    lastScan:       latest?.createdAt       || null,
    riskLevel:      latest?.riskLevel       || 'Low',
  })
})

module.exports = router
