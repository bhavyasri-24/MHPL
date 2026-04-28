const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const env = require('../config/env')
const ApiError = require('../utils/ApiError')
const User = require('../models/User')
const { USER_ROLES } = require('../config/constants')

function buildToken(user) {
  return jwt.sign(
    {
      userId: user._id,
      role: user.role,
      teamId: user.team?._id || user.team || null,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  )
}

async function login(username, password) {
  const user = await User.findOne({ username }).populate('team')

  if (!user) {
    throw new ApiError(401, 'Invalid username or password')
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash)

  if (!passwordMatches) {
    throw new ApiError(401, 'Invalid username or password')
  }

  return {
    token: buildToken(user),
    user: {
      id: user._id,
      username: user.username,
      role: user.role,
      team: user.team,
    },
  }
}

async function createUser({ username, password, role, team }) {
  if (!Object.values(USER_ROLES).includes(role)) {
    throw new ApiError(400, 'Invalid role')
  }

  if (role === USER_ROLES.MANAGER && !team) {
    throw new ApiError(400, 'Manager accounts must be linked to a team')
  }

  const passwordHash = await bcrypt.hash(password, 10)

  const user = await User.create({
    username,
    passwordHash,
    role,
    team: team || null,
  })

  return user.populate('team')
}

module.exports = {
  login,
  createUser,
}
