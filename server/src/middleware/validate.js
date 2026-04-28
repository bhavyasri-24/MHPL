const { validationResult } = require('express-validator')
const ApiError = require('../utils/ApiError')

function validate(requestValidators) {
  return [
    ...requestValidators,
    (req, res, next) => {
      const result = validationResult(req)

      if (!result.isEmpty()) {
        return next(new ApiError(422, 'Validation failed', result.array()))
      }

      return next()
    },
  ]
}

module.exports = validate
