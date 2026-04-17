export function errorHandler(error, _req, res, _next) {
  const status = Number.isInteger(error.status) ? error.status : 500

  res.status(status).json({
    error: {
      message: error.message || 'Internal server error.',
      details: error.details,
    },
  })
}