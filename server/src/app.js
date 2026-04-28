const express = require('express')
const cors = require('cors')
const morgan = require('morgan')
const routes = require('./routes')
const env = require('./config/env')
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler')

function createApp() {
  const app = express()

  app.use(
    cors({
      origin: env.clientOrigin,
      credentials: true,
    })
  )
  app.use(express.json())
  app.use(morgan('dev'))

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' })
  })

  app.use('/api', routes)
  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}

module.exports = createApp
