const express = require('express')
const authRoutes = require('./authRoutes')
const playerRoutes = require('./playerRoutes')
const teamRoutes = require('./teamRoutes')
const auctionRoutes = require('./auctionRoutes')

const router = express.Router()

router.use('/auth', authRoutes)
router.use('/players', playerRoutes)
router.use('/teams', teamRoutes)
router.use('/auction', auctionRoutes)

module.exports = router
