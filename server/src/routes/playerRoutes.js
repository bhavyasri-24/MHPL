const express = require('express')
const playerController = require('../controllers/playerController')
const { requireAuth } = require('../middleware/auth')

const router = express.Router()

router.get('/', requireAuth, playerController.listPlayers)

module.exports = router
