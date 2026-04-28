require('dotenv').config();
const http = require('http')
const { Server } = require('socket.io')
const createApp = require('./app')
const connectDatabase = require('./config/db')
const env = require('./config/env')
const registerAuctionSockets = require('./sockets/auctionSocket')
const auctionService = require('./services/auctionService')

async function bootstrap() {
  await connectDatabase()

  const app = createApp()
  const server = http.createServer(app)
  const io = new Server(server, {
    cors: {
      origin: env.clientOrigin,
      credentials: true,
    },
  })

  registerAuctionSockets(io)
  await auctionService.ensureAuctionState()

  server.listen(env.port, () => {
    console.log(`Server listening on port ${env.port}`)
  })
}

bootstrap().catch((error) => {
  console.error('Failed to start server', error)
  process.exit(1)
})
