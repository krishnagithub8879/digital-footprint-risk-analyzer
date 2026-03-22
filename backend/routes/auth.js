const express       = require('express')
const User          = require('../models/User')
const generateToken = require('../utils/generateToken')
const { protect }   = require('../middleware/auth')
const { authLimiter } = require('../middleware/rateLimiter')
const { validateEmail, validatePassword, validateName } = require('../utils/validators')

const router = express.Router()

// ─── POST /api/auth/register ──────────────────────────────────────────────────
router.post('/register', authLimiter, async (req, res) => {
  const { name, email, password } = req.body

  // Validate inputs
  const nameErr  = validateName(name)
  const emailErr = validateEmail(email)
  const passErr  = validatePassword(password)
  if (nameErr)  return res.status(400).json({ success: false, message: nameErr  })
  if (emailErr) return res.status(400).json({ success: false, message: emailErr })
  if (passErr)  return res.status(400).json({ success: false, message: passErr  })

  // Check if email already exists
  const existing = await User.findOne({ email: email.toLowerCase() })
  if (existing) {
    return res.status(400).json({ success: false, message: 'An account with this email already exists' })
  }

  // Create user
  const user  = await User.create({ name: name.trim(), email: email.toLowerCase(), password })
  const token = generateToken(user._id)

  res.status(201).json({
    success: true,
    token,
    user: {
      id:    user._id,
      name:  user.name,
      email: user.email,
      plan:  user.plan,
    },
  })
})

// ─── POST /api/auth/login ─────────────────────────────────────────────────────
router.post('/login', authLimiter, async (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Please provide email and password' })
  }

  // Find user with password field
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password')
  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' })
  }

  const isMatch = await user.matchPassword(password)
  if (!isMatch) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' })
  }

  const token = generateToken(user._id)

  res.json({
    success: true,
    token,
    user: {
      id:    user._id,
      name:  user.name,
      email: user.email,
      plan:  user.plan,
    },
  })
})

// ─── GET /api/auth/me ─────────────────────────────────────────────────────────
router.get('/me', protect, async (req, res) => {
  res.json({
    success: true,
    user: {
      id:    req.user._id,
      name:  req.user.name,
      email: req.user.email,
      plan:  req.user.plan,
    },
  })
})

module.exports = router
