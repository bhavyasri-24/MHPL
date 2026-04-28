const dotenv = require('dotenv')

dotenv.config()

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 5000),
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/cricket-auction',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  jwtSecret: process.env.JWT_SECRET || 'change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '12h',
  auctionDurationSeconds: Number(process.env.AUCTION_DURATION_SECONDS || 45),
  minimumBidIncrement: Number(process.env.MINIMUM_BID_INCREMENT || 10),
  teamBudget: Number(process.env.TEAM_BUDGET || 1000),
}

const requiredInProduction = ['jwtSecret', 'mongoUri']

if (env.nodeEnv === 'production') {
  requiredInProduction.forEach((key) => {
    if (!env[key] || env[key] === 'change-me') {
      throw new Error(`Missing production environment value: ${key}`)
    }
  })
}

module.exports = env
