const jwt = require('jsonwebtoken')
const env = require('../config/env')
const ApiError = require('../utils/ApiError')
const User = require('../models/User')

async function requireAuth(req, res, next) {
  const header = req.headers.authorization

  if (!header || !header.startsWith('Bearer ')) {
    return next(new ApiError(401, 'Authorization token is required'))
  }

  try {
    const token = header.split(' ')[1]
    const decoded = jwt.verify(token, env.jwtSecret)
    const user = await User.findById(decoded.userId).populate('team')

    if (!user) {
      return next(new ApiError(401, 'User not found'))
    }

    req.user = user
    return next()
  } catch (error) {
    return next(new ApiError(401, 'Invalid or expired token'))
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication is required'))
    }

    if (!roles.includes(req.user.role)) {
      return next(new ApiError(403, 'You are not allowed to perform this action'))
    }

    return next()
  }
}

module.exports = {
  requireAuth,
  requireRole,
}
