const express = require('express')
const { body } = require('express-validator')
const authController = require('../controllers/authController')
const validate = require('../middleware/validate')
const { requireAuth } = require('../middleware/auth')

const router = express.Router()

router.post(
  '/login',
  validate([
    body('username').trim().notEmpty(),
    body('password').isString().notEmpty(),
  ]),
  authController.login
)

router.get('/me', requireAuth, authController.me)

module.exports = router
