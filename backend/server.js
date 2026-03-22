require('dotenv').config()
require('express-async-errors')

const express      = require('express')
const cors         = require('cors')
const connectDB    = require('./config/db')
const errorHandler = require('./middleware/errorHandler')
const { apiLimiter } = require('./middleware/rateLimiter')

// ─── Route imports ────────────────────────────────────────────────────────────
const authRoutes    = require('./routes/auth')
const scanRoutes    = require('./routes/scan')
const riskRoutes    = require('./routes/risk')
const userRoutes    = require('./routes/user')
const darkWebRoutes = require('./routes/darkweb')

// ─── Connect Database ─────────────────────────────────────────────────────────
connectDB()

const app = express()

// ─── Core Middleware ──────────────────────────────────────────────────────────
app.use(cors({
  origin:      [
    'http://localhost:5173',
    'http://localhost:5174',
    process.env.FRONTEND_URL,
  ].filter(Boolean),
  credentials: true,
  methods:     ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}))

app.use(express.json({ limit: '10kb' }))
app.use(express.urlencoded({ extended: true }))

// ─── Rate Limiting ────────────────────────────────────────────────────────────
app.use('/api', apiLimiter)

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    success:     true,
    message:     'DFRA API is running',
    environment: process.env.NODE_ENV,
    timestamp:   new Date().toISOString(),
  })
})

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use('/api/auth',    authRoutes)
app.use('/api/scan',    scanRoutes)
app.use('/api/risk',    riskRoutes)
app.use('/api/user',    userRoutes)
app.use('/api/darkweb', darkWebRoutes)

// ─── 404 Handler ──────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  })
})

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use(errorHandler)

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
  console.log(``)
  console.log(`  ██████╗ ███████╗██████╗  █████╗ `)
  console.log(`  ██╔══██╗██╔════╝██╔══██╗██╔══██╗`)
  console.log(`  ██║  ██║█████╗  ██████╔╝███████║`)
  console.log(`  ██║  ██║██╔══╝  ██╔══██╗██╔══██║`)
  console.log(`  ██████╔╝██║     ██║  ██║██║  ██║`)
  console.log(`  ╚═════╝ ╚═╝     ╚═╝  ╚═╝╚═╝  ╚═╝`)
  console.log(``)
  console.log(`  🚀 API running on http://localhost:${PORT}`)
  console.log(`  🌍 Environment: ${process.env.NODE_ENV}`)
  console.log(`  🔗 Health: http://localhost:${PORT}/api/health`)
  console.log(``)
})
