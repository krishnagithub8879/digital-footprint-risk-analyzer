const express = require('express')
const bcrypt  = require('bcryptjs')
const User    = require('../models/User')
const Scan    = require('../models/Scan')
const Alert   = require('../models/Alert')
const { protect } = require('../middleware/auth')
const { validateEmail, validateName } = require('../utils/validators')

const router = express.Router()

// ─── GET /api/user/profile ────────────────────────────────────────────────────
router.get('/profile', protect, async (req, res) => {
  const user = await User.findById(req.user._id)

  res.json({
    success: true,
    user: {
      id:            user._id,
      name:          user.name,
      email:         user.email,
      plan:          user.plan,
      notifications: user.notifications,
      privacy:       user.privacy,
      createdAt:     user.createdAt,
    },
  })
})

// ─── PUT /api/user/profile ────────────────────────────────────────────────────
router.put('/profile', protect, async (req, res) => {
  const { name, email, notifications, privacy } = req.body

  if (name) {
    const err = validateName(name)
    if (err) return res.status(400).json({ success: false, message: err })
  }

  if (email) {
    const err = validateEmail(email)
    if (err) return res.status(400).json({ success: false, message: err })

    // Check email not taken by another user
    const existing = await User.findOne({ email: email.toLowerCase(), _id: { $ne: req.user._id } })
    if (existing) {
      return res.status(400).json({ success: false, message: 'Email already in use' })
    }
  }

  const updateFields = {}
  if (name)          updateFields.name          = name.trim()
  if (email)         updateFields.email         = email.toLowerCase()
  if (notifications) updateFields.notifications = notifications
  if (privacy)       updateFields.privacy       = privacy

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: updateFields },
    { new: true, runValidators: true }
  )

  res.json({
    success: true,
    message: 'Profile updated successfully',
    user: {
      id:            user._id,
      name:          user.name,
      email:         user.email,
      plan:          user.plan,
      notifications: user.notifications,
      privacy:       user.privacy,
    },
  })
})

// ─── PUT /api/user/password ───────────────────────────────────────────────────
router.put('/password', protect, async (req, res) => {
  const { currentPassword, newPassword } = req.body

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ success: false, message: 'Please provide current and new password' })
  }

  if (newPassword.length < 6) {
    return res.status(400).json({ success: false, message: 'New password must be at least 6 characters' })
  }

  const user = await User.findById(req.user._id).select('+password')

  const isMatch = await user.matchPassword(currentPassword)
  if (!isMatch) {
    return res.status(401).json({ success: false, message: 'Current password is incorrect' })
  }

  user.password = newPassword
  await user.save()

  res.json({ success: true, message: 'Password updated successfully' })
})

// ─── DELETE /api/user/data ────────────────────────────────────────────────────
// Delete all scan data but keep account
router.delete('/data', protect, async (req, res) => {
  await Scan.deleteMany({ user: req.user._id })
  await Alert.deleteMany({ user: req.user._id })

  res.json({ success: true, message: 'All scan data deleted successfully' })
})

// ─── DELETE /api/user/account ─────────────────────────────────────────────────
// Delete account and all data
router.delete('/account', protect, async (req, res) => {
  await Scan.deleteMany({ user: req.user._id })
  await Alert.deleteMany({ user: req.user._id })
  await User.findByIdAndDelete(req.user._id)

  res.json({ success: true, message: 'Account deleted successfully' })
})

module.exports = router
