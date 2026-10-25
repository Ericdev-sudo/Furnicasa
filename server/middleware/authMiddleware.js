const jwt = require('jsonwebtoken')

function protectCustomer(req, res, next) {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      })
    }

    const token = authHeader.startsWith('Bearer ')
      ? authHeader.substring(7)
      : authHeader

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    )

    req.customerId = decoded.id

    next()
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication token',
    })
  }
}

module.exports = {
  protectCustomer,
}