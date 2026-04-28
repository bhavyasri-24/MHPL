const asyncHandler = require('../utils/asyncHandler')
const Team = require('../models/Team')

const listTeams = asyncHandler(async (req, res) => {
  const teams = await Team.find().populate('players', 'name skill finalPrice').sort({ name: 1 })

  res.json({
    teams: teams.map((team) => ({
      id: team._id,
      name: team.name,
      budget: team.budget,
      spent: team.spent,
      remainingBudget: team.budget - team.spent,
      squadCount: team.squadCount,
      players: team.players,
    })),
  })
})

module.exports = {
  listTeams,
}
