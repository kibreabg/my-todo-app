import { createHash, randomUUID } from 'node:crypto'
import jwt from 'jsonwebtoken'

const ACCESS_TOKEN_TTL = process.env.ACCESS_TOKEN_TTL || '15m'
const REFRESH_TOKEN_TTL = process.env.REFRESH_TOKEN_TTL || '7d'
const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET || 'dev-access-token-secret'
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET || 'dev-refresh-token-secret'
const JWT_ISSUER = process.env.JWT_ISSUER || 'my-todo-app'
const REFRESH_COOKIE_NAME = 'refreshToken'
const REFRESH_COOKIE_MAX_AGE_MS = Number(process.env.REFRESH_COOKIE_MAX_AGE_MS) || 7 * 24 * 60 * 60 * 1000

export function signAccessToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      type: 'access',
    },
    ACCESS_TOKEN_SECRET,
    {
      expiresIn: ACCESS_TOKEN_TTL,
      issuer: JWT_ISSUER,
    },
  )
}

export function signRefreshToken(user) {
  const jti = randomUUID()
  const token = jwt.sign(
    {
      sub: user.id,
      jti,
      type: 'refresh',
    },
    REFRESH_TOKEN_SECRET,
    {
      expiresIn: REFRESH_TOKEN_TTL,
      issuer: JWT_ISSUER,
    },
  )

  const payload = jwt.decode(token)

  return {
    token,
    jti,
    expiresAt: new Date(Number(payload.exp) * 1000).toISOString(),
  }
}

export function verifyAccessToken(token) {
  return verifyToken(token, ACCESS_TOKEN_SECRET, 'access')
}

export function verifyRefreshToken(token) {
  return verifyToken(token, REFRESH_TOKEN_SECRET, 'refresh')
}

export function hashToken(token) {
  return createHash('sha256').update(token).digest('hex')
}

export function getRefreshCookieName() {
  return REFRESH_COOKIE_NAME
}

export function getRefreshCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/api/auth',
    maxAge: REFRESH_COOKIE_MAX_AGE_MS,
  }
}

function verifyToken(token, secret, tokenType) {
  const payload = jwt.verify(token, secret, {
    issuer: JWT_ISSUER,
  })

  if (payload.type !== tokenType) {
    throw new TypeError('Invalid token type.')
  }

  return payload
}
