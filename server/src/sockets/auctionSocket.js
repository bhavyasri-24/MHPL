const jwt = require('jsonwebtoken')
const env = require('../config/env')
const auctionService = require('../services/auctionService')
const User = require('../models/User')

async function socketAuth(socket, next) {
  try {
    const token = socket.handshake.auth?.token

    if (!token) {
      return next(new Error('Authentication token is required'))
    }

    const decoded = jwt.verify(token, env.jwtSecret)
    const user = await User.findById(decoded.userId).populate('team')

    if (!user) {
      return next(new Error('User not found'))
    }

    socket.user = user
    return next()
  } catch (error) {
    return next(new Error('Socket authentication failed'))
  }
}

function registerAuctionSockets(io) {
  auctionService.setIo(io)
  io.use(socketAuth)

  io.on('connection', async (socket) => {
    const snapshot = await auctionService.buildSnapshot()
    socket.emit('stateSync', snapshot)

    socket.on('startAuction', async ({ playerId }) => {
      try {
        await auctionService.startAuction(playerId, socket.user)
      } catch (error) {
        socket.emit('error', { message: error.message })
      }
    })

    socket.on('placeBid', async ({ amount }) => {
      try {
        await auctionService.placeBid(amount, socket.user)
      } catch (error) {
        socket.emit('error', { message: error.message })
      }
    })

    socket.on('acceptBid', async () => {
      try {
        await auctionService.acceptBid(socket.user)
      } catch (error) {
        socket.emit('error', { message: error.message })
      }
    })

    socket.on('rejectBid', async () => {
      try {
        await auctionService.rejectBid(socket.user)
      } catch (error) {
        socket.emit('error', { message: error.message })
      }
    })
  })
}

module.exports = registerAuctionSockets
