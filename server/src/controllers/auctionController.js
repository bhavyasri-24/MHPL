const asyncHandler = require('../utils/asyncHandler')
const auctionService = require('../services/auctionService')

const getAuctionSnapshot = asyncHandler(async (req, res) => {
  const snapshot = await auctionService.buildSnapshot()
  res.json(snapshot)
})

const startAuction = asyncHandler(async (req, res) => {
  const snapshot = await auctionService.startAuction(req.body.playerId, req.user)
  res.json(snapshot)
})

const acceptBid = asyncHandler(async (req, res) => {
  const snapshot = await auctionService.acceptBid(req.user)
  res.json(snapshot)
})

const rejectBid = asyncHandler(async (req, res) => {
  const snapshot = await auctionService.rejectBid(req.user)
  res.json(snapshot)
})

module.exports = {
  getAuctionSnapshot,
  startAuction,
  acceptBid,
  rejectBid,
}
