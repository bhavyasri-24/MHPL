const express = require('express')
const teamController = require('../controllers/teamController')
const { requireAuth } = require('../middleware/auth')

const router = express.Router()

router.get('/', requireAuth, teamController.listTeams)

module.exports = router
