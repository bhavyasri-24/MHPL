const asyncHandler = require('../utils/asyncHandler')
const Player = require('../models/Player')

const listPlayers = asyncHandler(async (req, res) => {
  const players = await Player.find().populate('soldTo', 'name').sort({ isSold: 1, name: 1 })
  res.json({ players })
})

module.exports = {
  listPlayers,
}
