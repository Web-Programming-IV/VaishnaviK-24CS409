/**
 * Handle requests to undefined routes.
 */
function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  })
}

/**
 * Centralized Express error handler returning structured JSON responses.
 */
function errorHandler(err, req, res, _next) {
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((item) => item.message)
    return res.status(400).json({ success: false, message: 'Validation failed', errors })
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid MongoDB ID format' })
  }

  if (err.code === 11000) {
    return res.status(409).json({ success: false, message: 'Duplicate value violates unique constraint' })
  }

  return res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  })
}

module.exports = { notFoundHandler, errorHandler }
