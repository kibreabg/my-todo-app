import { verifyAccessToken } from '../services/auth-token.service.js'
import { createHttpError } from '../utils/http-error.js'

export function authenticateAccessToken(req, _res, next) {
  try {
    const token = parseBearerToken(req.headers.authorization)

    if (!token) {
      throw createHttpError(401, 'Access token is required.')
    }

    const payload = verifyAccessToken(token)

    req.auth = {
      userId: payload.sub,
      email: payload.email,
    }

    next()
  } catch (_error) {
    next(createHttpError(401, 'Access token is invalid or expired.'))
  }
}

function parseBearerToken(headerValue) {
  if (typeof headerValue !== 'string') {
    return null
  }

  const [scheme, token] = headerValue.split(' ')

  if (scheme !== 'Bearer' || !token) {
    return null
  }

  return token
}
