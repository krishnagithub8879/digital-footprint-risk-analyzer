const mongoose = require('mongoose')

const AlertSchema = new mongoose.Schema(
  {
    user: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
    },
    type:    { type: String, enum: ['critical', 'warning', 'info'], default: 'info' },
    title:   { type: String, required: true },
    message: { type: String, required: true },
    read:    { type: Boolean, default: false },
    category:{ type: String, enum: ['Dark Web', 'Breach', 'Social', 'System'], default: 'System' },
  },
  { timestamps: true }
)

module.exports = mongoose.model('Alert', AlertSchema)
