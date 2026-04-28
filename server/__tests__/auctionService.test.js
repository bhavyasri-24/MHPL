const mongoose = require('mongoose')
const { MongoMemoryServer } = require('mongodb-memory-server')
const auctionService = require('../src/services/auctionService')
const authService = require('../src/services/authService')
const Team = require('../src/models/Team')
const Player = require('../src/models/Player')
const User = require('../src/models/User')
const AuctionState = require('../src/models/AuctionState')

let mongoServer

async function seedAuctionBase() {
  const team = await Team.create({
    name: 'Warriors',
    budget: 1000,
    spent: 0,
    squadCount: 0,
    players: [],
  })

  const player = await Player.create({
    name: 'Virat Storm',
    skill: 'batting',
    basePrice: 120,
  })

  await AuctionState.create({
    key: 'GLOBAL_AUCTION',
    status: 'WAITING',
  })

  const auctioneer = await authService.createUser({
    username: 'auctioneer',
    password: 'secret123',
    role: 'AUCTIONEER',
  })

  const manager = await authService.createUser({
    username: 'manager',
    password: 'secret123',
    role: 'MANAGER',
    team: team._id,
  })

  return {
    team,
    player,
    auctioneer: await User.findById(auctioneer._id).populate('team'),
    manager: await User.findById(manager._id).populate('team'),
  }
}

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create()
  await mongoose.connect(mongoServer.getUri())
})

afterEach(async () => {
  auctionService.clearTimer()
  await Promise.all([
    Team.deleteMany({}),
    Player.deleteMany({}),
    User.deleteMany({}),
    AuctionState.deleteMany({}),
  ])
})

afterAll(async () => {
  auctionService.clearTimer()
  await mongoose.disconnect()
  await mongoServer.stop()
})

test('accepting a bid marks the player sold and updates team budget', async () => {
  const { player, team, auctioneer, manager } = await seedAuctionBase()

  await auctionService.startAuction(player._id, auctioneer)
  await auctionService.placeBid(150, manager)
  await auctionService.acceptBid(auctioneer)

  const updatedPlayer = await Player.findById(player._id)
  const updatedTeam = await Team.findById(team._id)

  expect(updatedPlayer.isSold).toBe(true)
  expect(String(updatedPlayer.soldTo)).toBe(String(team._id))
  expect(updatedPlayer.finalPrice).toBe(150)
  expect(updatedTeam.spent).toBe(150)
  expect(updatedTeam.squadCount).toBe(1)
})

test('placing a bid above the remaining budget is rejected', async () => {
  const { player, auctioneer, manager } = await seedAuctionBase()

  await auctionService.startAuction(player._id, auctioneer)

  await expect(auctionService.placeBid(5000, manager)).rejects.toThrow(
    'Bid exceeds the remaining team budget'
  )
})
