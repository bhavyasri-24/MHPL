const express = require('express')
const { body } = require('express-validator')
const auctionController = require('../controllers/auctionController')
const validate = require('../middleware/validate')
const { requireAuth, requireRole } = require('../middleware/auth')
const { USER_ROLES } = require('../config/constants')

const router = express.Router()

router.get('/', requireAuth, auctionController.getAuctionSnapshot)

router.post(
  '/start',
  requireAuth,
  requireRole(USER_ROLES.AUCTIONEER),
  validate([body('playerId').isMongoId()]),
  auctionController.startAuction
)

router.post('/accept', requireAuth, requireRole(USER_ROLES.AUCTIONEER), auctionController.acceptBid)
router.post('/reject', requireAuth, requireRole(USER_ROLES.AUCTIONEER), auctionController.rejectBid)

module.exports = router
