const mongoose = require('mongoose')

const teamSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    budget: { type: Number, required: true, min: 0 },
    spent: { type: Number, default: 0, min: 0 },
    squadCount: { type: Number, default: 0, min: 0 },
    players: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Player' }],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
)

teamSchema.virtual('remainingBudget').get(function remainingBudget() {
  return this.budget - this.spent
})

module.exports = mongoose.model('Team', teamSchema)
