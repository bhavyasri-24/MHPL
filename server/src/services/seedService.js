const fs = require('fs')
const path = require('path')
const connectDatabase = require('../config/db')
const env = require('../config/env')
const Player = require('../models/Player')
const Team = require('../models/Team')
const User = require('../models/User')
const AuctionState = require('../models/AuctionState')
const authService = require('./authService')
const { USER_ROLES } = require('../config/constants')

const samplePlayers = [
  { name: 'Virat Storm', skill: 'batting', basePrice: 120 },
  { name: 'Rohit Blaze', skill: 'batting', basePrice: 110 },
  { name: 'Jasprit Thunder', skill: 'bowling', basePrice: 130 },
  { name: 'Kuldeep Spin', skill: 'bowling', basePrice: 80 },
  { name: 'Hardik Charge', skill: 'all-rounder', basePrice: 150 },
  { name: 'Ravindra Edge', skill: 'all-rounder', basePrice: 140 },
  { name: 'Shubman Crest', skill: 'batting', basePrice: 95 },
  { name: 'Mohammed Pace', skill: 'bowling', basePrice: 90 },
]

const sampleTeams = ['Warriors', 'Titans', 'Royals', 'Strikers']

async function seedCoreData() {
  await connectDatabase()

  await Promise.all([
    Player.deleteMany({}),
    Team.deleteMany({}),
    AuctionState.deleteMany({}),
  ])

  const teams = await Team.insertMany(
    sampleTeams.map((name) => ({
      name,
      budget: env.teamBudget,
      spent: 0,
      squadCount: 0,
      players: [],
    }))
  )

  await Player.insertMany(
    samplePlayers.map((player) => ({
      ...player,
      isSold: false,
      soldTo: null,
      finalPrice: null,
    }))
  )

  await AuctionState.create({
    key: 'GLOBAL_AUCTION',
    status: 'WAITING',
  })

  return teams
}

async function seedUsersFromFile(filePath) {
  await connectDatabase()
  const contents = fs.readFileSync(path.resolve(filePath), 'utf8')
  const users = JSON.parse(contents)

  await User.deleteMany({})

  for (const entry of users) {
    let teamId = null

    if (entry.role === USER_ROLES.MANAGER) {
      const team = await Team.findOne({ name: entry.teamName })

      if (!team) {
        throw new Error(`Team not found for manager: ${entry.teamName}`)
      }

      teamId = team._id
    }

    await authService.createUser({
      username: entry.username,
      password: entry.password,
      role: entry.role,
      team: teamId,
    })
  }
}

module.exports = {
  seedCoreData,
  seedUsersFromFile,
}
