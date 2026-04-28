const AuctionState = require('../models/AuctionState')
const Player = require('../models/Player')
const Team = require('../models/Team')
const ApiError = require('../utils/ApiError')
const env = require('../config/env')
const { AUCTION_STATUS, USER_ROLES } = require('../config/constants')

class TaskQueue {
  constructor() {
    this.current = Promise.resolve()
  }

  run(task) {
    const next = this.current.then(task, task)
    this.current = next.then(
      () => undefined,
      () => undefined
    )
    return next
  }
}

class AuctionService {
  constructor() {
    this.io = null
    this.timer = null
    this.queue = new TaskQueue()
  }

  setIo(io) {
    this.io = io
  }

  async ensureAuctionState() {
    let state = await AuctionState.findOne({ key: 'GLOBAL_AUCTION' })

    if (!state) {
      state = await AuctionState.create({ key: 'GLOBAL_AUCTION' })
    }

    return state
  }

  async getPopulatedState() {
    await this.ensureAuctionState()

    return AuctionState.findOne({ key: 'GLOBAL_AUCTION' })
      .populate('currentPlayer')
      .populate('highestBidderTeam')
      .populate('highestBidderUser', 'username role')
  }

  async getTeams() {
    return Team.find().populate('players', 'name skill finalPrice').sort({ name: 1 })
  }

  async buildSnapshot() {
    const [state, teams, players] = await Promise.all([
      this.getPopulatedState(),
      this.getTeams(),
      Player.find().populate('soldTo', 'name').sort({ isSold: 1, name: 1 }),
    ])

    return {
      state: this.serializeState(state),
      teams: teams.map((team) => this.serializeTeam(team)),
      players,
    }
  }

  serializeTeam(team) {
    return {
      id: team._id,
      name: team.name,
      budget: team.budget,
      spent: team.spent,
      remainingBudget: team.budget - team.spent,
      squadCount: team.squadCount,
      players: team.players,
    }
  }

  serializeState(state) {
    if (!state) {
      return null
    }

    return {
      id: state._id,
      status: state.status,
      currentPlayer: state.currentPlayer,
      highestBid: state.highestBid,
      highestBidderTeam: state.highestBidderTeam,
      highestBidderUser: state.highestBidderUser,
      lastBidAt: state.lastBidAt,
      endsAt: state.endsAt,
      version: state.version,
      history: state.history,
    }
  }

  minimumAllowedBid(state) {
    if (state.highestBid > 0) {
      return state.highestBid + env.minimumBidIncrement
    }

    return state.currentPlayer.basePrice
  }

  clearTimer() {
    if (this.timer) {
      clearTimeout(this.timer)
      this.timer = null
    }
  }

  scheduleTimer(state) {
    this.clearTimer()

    if (!state.endsAt || state.status !== AUCTION_STATUS.ACTIVE) {
      return
    }

    const delay = Math.max(new Date(state.endsAt).getTime() - Date.now(), 0)

    this.timer = setTimeout(() => {
      this.handleTimerExpiry().catch((error) => {
        console.error('Timer expiry failed', error)
      })
    }, delay)
  }

  emit(event, payload) {
    if (this.io) {
      this.io.emit(event, payload)
    }
  }

  async emitSnapshot() {
    const snapshot = await this.buildSnapshot()
    this.emit('stateSync', snapshot)
    return snapshot
  }

  async resetAuctionState(eventName = 'auctionReset') {
    const state = await this.getPopulatedState()

    await AuctionState.updateOne(
      { _id: state._id },
      {
        $set: {
          status: AUCTION_STATUS.WAITING,
          currentPlayer: null,
          highestBid: 0,
          highestBidderTeam: null,
          highestBidderUser: null,
          lastBidAt: null,
          endsAt: null,
          history: [],
        },
        $inc: { version: 1 },
      }
    )

    this.clearTimer()
    const snapshot = await this.emitSnapshot()
    this.emit(eventName, snapshot)
    return snapshot
  }

  async startAuction(playerId, actor) {
    return this.queue.run(async () => {
      if (actor.role !== USER_ROLES.AUCTIONEER) {
        throw new ApiError(403, 'Only the auctioneer can start an auction')
      }

      const currentState = await this.getPopulatedState()

      if (currentState.status === AUCTION_STATUS.ACTIVE) {
        throw new ApiError(409, 'An auction is already active')
      }

      const player = await Player.findById(playerId)

      if (!player) {
        throw new ApiError(404, 'Player not found')
      }

      if (player.isSold) {
        throw new ApiError(400, 'This player has already been sold')
      }

      const endsAt = new Date(Date.now() + env.auctionDurationSeconds * 1000)

      await AuctionState.updateOne(
        { _id: currentState._id },
        {
          $set: {
            status: AUCTION_STATUS.ACTIVE,
            currentPlayer: player._id,
            highestBid: 0,
            highestBidderTeam: null,
            highestBidderUser: null,
            lastBidAt: null,
            endsAt,
            history: [],
          },
          $inc: { version: 1 },
        }
      )

      const updated = await this.getPopulatedState()
      this.scheduleTimer(updated)
      const snapshot = await this.emitSnapshot()
      this.emit('auctionStarted', snapshot)
      return snapshot
    })
  }

  async placeBid(amount, actor) {
    return this.queue.run(async () => {
      if (actor.role !== USER_ROLES.MANAGER) {
        throw new ApiError(403, 'Only managers can place bids')
      }

      if (!actor.team) {
        throw new ApiError(400, 'Manager is not linked to a team')
      }

      const state = await this.getPopulatedState()

      if (state.status !== AUCTION_STATUS.ACTIVE || !state.currentPlayer) {
        throw new ApiError(400, 'There is no active auction right now')
      }

      if (state.endsAt && new Date(state.endsAt).getTime() <= Date.now()) {
        if (state.highestBid > 0 && state.highestBidderTeam) {
          return this.finalizeSale('AUTO_SOLD')
        }

        return this.resetAuctionState('auctionReset')
      }

      const minBid = this.minimumAllowedBid(state)

      if (Number(amount) < minBid) {
        throw new ApiError(400, `Bid must be at least ${minBid}`)
      }

      const team = await Team.findById(actor.team._id || actor.team)

      if (!team) {
        throw new ApiError(404, 'Manager team not found')
      }

      if (team.budget - team.spent < Number(amount)) {
        throw new ApiError(400, 'Bid exceeds the remaining team budget')
      }

      const endsAt = new Date(Date.now() + env.auctionDurationSeconds * 1000)

      const historyEntry = {
        amount: Number(amount),
        team: team._id,
        user: actor._id,
        createdAt: new Date(),
      }

      const result = await AuctionState.findOneAndUpdate(
        {
          key: 'GLOBAL_AUCTION',
          status: AUCTION_STATUS.ACTIVE,
        },
        {
          $set: {
            highestBid: Number(amount),
            highestBidderTeam: team._id,
            highestBidderUser: actor._id,
            lastBidAt: new Date(),
            endsAt,
          },
          $push: { history: historyEntry },
          $inc: { version: 1 },
        },
        { new: true }
      )
        .populate('currentPlayer')
        .populate('highestBidderTeam')
        .populate('highestBidderUser', 'username role')

      if (!result) {
        throw new ApiError(409, 'Auction state changed before the bid could be recorded')
      }

      this.scheduleTimer(result)
      const snapshot = await this.emitSnapshot()
      this.emit('bidUpdated', snapshot)
      return snapshot
    })
  }

  async acceptBid(actor) {
    return this.queue.run(async () => {
      if (actor.role !== USER_ROLES.AUCTIONEER) {
        throw new ApiError(403, 'Only the auctioneer can accept bids')
      }

      return this.finalizeSale('ACCEPTED')
    })
  }

  async rejectBid(actor) {
    return this.queue.run(async () => {
      if (actor.role !== USER_ROLES.AUCTIONEER) {
        throw new ApiError(403, 'Only the auctioneer can reject bids')
      }

      const state = await this.getPopulatedState()

      if (state.status !== AUCTION_STATUS.ACTIVE || !state.currentPlayer) {
        throw new ApiError(400, 'There is no active auction to reject')
      }

      return this.resetAuctionState('auctionReset')
    })
  }

  async finalizeSale(reason) {
    const state = await this.getPopulatedState()

    if (state.status !== AUCTION_STATUS.ACTIVE || !state.currentPlayer) {
      throw new ApiError(400, 'There is no active auction to complete')
    }

    if (!state.highestBidderTeam || state.highestBid <= 0) {
      throw new ApiError(400, 'Cannot complete the auction without a valid bid')
    }

    const team = await Team.findById(state.highestBidderTeam._id || state.highestBidderTeam)
    const player = await Player.findById(state.currentPlayer._id || state.currentPlayer)

    if (!team || !player) {
      throw new ApiError(404, 'Auction references are invalid')
    }

    if (player.isSold) {
      throw new ApiError(409, 'Player has already been sold')
    }

    if (team.budget - team.spent < state.highestBid) {
      throw new ApiError(400, 'Winning team no longer has enough budget')
    }

    const soldPlayer = {
      _id: player._id,
      name: player.name,
      skill: player.skill,
      basePrice: player.basePrice,
    }

    const soldTeam = {
      _id: team._id,
      name: team.name,
    }

    team.spent += state.highestBid
    team.squadCount += 1
    team.players.push(player._id)
    player.isSold = true
    player.soldTo = team._id
    player.finalPrice = state.highestBid

    await Promise.all([team.save(), player.save()])

    await AuctionState.updateOne(
      { _id: state._id },
      {
        $set: {
          status: AUCTION_STATUS.SOLD,
          currentPlayer: null,
          highestBid: state.highestBid,
          highestBidderTeam: team._id,
          highestBidderUser: state.highestBidderUser?._id || state.highestBidderUser,
          lastBidAt: new Date(),
          endsAt: null,
        },
        $inc: { version: 1 },
      }
    )

    this.clearTimer()
    const snapshot = await this.emitSnapshot()
    this.emit('playerSold', { ...snapshot, reason, soldPlayer, soldTeam })

    await AuctionState.updateOne(
      { key: 'GLOBAL_AUCTION' },
      {
        $set: {
          status: AUCTION_STATUS.WAITING,
          currentPlayer: null,
          highestBid: 0,
          highestBidderTeam: null,
          highestBidderUser: null,
          lastBidAt: null,
          endsAt: null,
          history: [],
        },
        $inc: { version: 1 },
      }
    )

    return this.emitSnapshot()
  }

  async handleTimerExpiry() {
    return this.queue.run(async () => {
      const state = await this.getPopulatedState()

      if (state.status !== AUCTION_STATUS.ACTIVE) {
        return this.buildSnapshot()
      }

      if (state.highestBid > 0 && state.highestBidderTeam) {
        return this.finalizeSale('AUTO_SOLD')
      }

      return this.resetAuctionState('auctionReset')
    })
  }
}

module.exports = new AuctionService()
