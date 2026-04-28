const mongoose = require('mongoose')
const { USER_ROLES } = require('../config/constants')

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: Object.values(USER_ROLES), required: true },
    team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', default: null },
  },
  {
    timestamps: true,
  }
)

module.exports = mongoose.model('User', userSchema)
