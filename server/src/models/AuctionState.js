const mongoose = require('mongoose')
const { AUCTION_STATUS } = require('../config/constants')

const bidHistorySchema = new mongoose.Schema(
  {
    amount: { type: Number, required: true },
    team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
)

const auctionStateSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'GLOBAL_AUCTION', unique: true },
    status: {
      type: String,
      enum: Object.values(AUCTION_STATUS),
      default: AUCTION_STATUS.WAITING,
    },
    currentPlayer: { type: mongoose.Schema.Types.ObjectId, ref: 'Player', default: null },
    highestBid: { type: Number, default: 0 },
    highestBidderTeam: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', default: null },
    highestBidderUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    lastBidAt: { type: Date, default: null },
    endsAt: { type: Date, default: null },
    version: { type: Number, default: 0 },
    history: [bidHistorySchema],
  },
  {
    timestamps: true,
  }
)

module.exports = mongoose.model('AuctionState', auctionStateSchema)
