const asyncHandler = require('../utils/asyncHandler')
const authService = require('../services/authService')

const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body.username, req.body.password)
  res.json(result)
})

const me = asyncHandler(async (req, res) => {
  res.json({
    user: {
      id: req.user._id,
      username: req.user.username,
      role: req.user.role,
      team: req.user.team,
    },
  })
})

module.exports = {
  login,
  me,
}
