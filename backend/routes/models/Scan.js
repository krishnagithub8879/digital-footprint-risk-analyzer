const mongoose = require('mongoose')

const ReasonSchema = new mongoose.Schema({
  label: String,
  value: Number,
  color: String,
})

const AlertSchema = new mongoose.Schema({
  type:    { type: String, enum: ['critical', 'warning', 'info'], default: 'info' },
  title:   String,
  message: String,
  time:    { type: String, default: 'Just now' },
})

const RecommendationSchema = new mongoose.Schema({
  icon:     String,
  text:     String,
  priority: { type: String, enum: ['critical', 'warning', 'info'], default: 'info' },
})

const ScanSchema = new mongoose.Schema(
  {
    user: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
    },
    email: {
      type:     String,
      required: true,
    },
    status: {
      type:    String,
      enum:    ['pending', 'running', 'done', 'error'],
      default: 'pending',
    },
    riskScore:  { type: Number, default: 0   },
    riskLevel:  { type: String, default: 'Low' },
    breachCount:{ type: Number, default: 0   },
    darkWebHits:{ type: Number, default: 0   },
    dataPoints: { type: Number, default: 0   },

    reasons:         [ReasonSchema],
    alerts:          [AlertSchema],
    recommendations: [RecommendationSchema],

    trendData: [
      {
        month: String,
        score: Number,
      }
    ],
  },
  { timestamps: true }
)

module.exports = mongoose.model('Scan', ScanSchema)
