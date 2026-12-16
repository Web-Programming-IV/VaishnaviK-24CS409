function notFoundHandler(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` })
}

function errorHandler(err, req, res, _next) {
  if (err.name === 'ValidationError') {
    return res.status(400).json({ success: false, message: 'Validation failed', errors: Object.values(err.errors).map((e) => e.message) })
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid MongoDB ID format' })
  }
  return res.status(err.statusCode || 500).json({ success: false, message: err.message || 'Internal Server Error' })
}

module.exports = { notFoundHandler, errorHandler }
