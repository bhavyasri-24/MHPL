const mongoose = require('mongoose')
const { PLAYER_SKILLS } = require('../config/constants')

const playerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    skill: { type: String, enum: PLAYER_SKILLS, required: true },
    basePrice: { type: Number, required: true, min: 0 },
    isSold: { type: Boolean, default: false },
    soldTo: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', default: null },
    finalPrice: { type: Number, default: null },
  },
  {
    timestamps: true,
  }
)

module.exports = mongoose.model('Player', playerSchema)
