const rateLimit = require('express-rate-limit')

// General API limiter — 100 requests per 15 minutes
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max:      100,
  message:  { success: false, message: 'Too many requests — please try again later' },
  standardHeaders: true,
  legacyHeaders:   false,
})

// Auth limiter — 10 login/register attempts per 15 minutes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max:      10,
  message:  { success: false, message: 'Too many auth attempts — please try again in 15 minutes' },
  standardHeaders: true,
  legacyHeaders:   false,
})

// Scan limiter — 5 scans per 10 minutes
const scanLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max:      5,
  message:  { success: false, message: 'Too many scan requests — please wait before scanning again' },
  standardHeaders: true,
  legacyHeaders:   false,
})

module.exports = { apiLimiter, authLimiter, scanLimiter }
