import bcrypt from 'bcryptjs'
import { refreshTokenRepository } from '../repositories/refresh-token.repository.js'
import { userRepository } from '../repositories/user.repository.js'
import { validateUserPassword } from '../models/user.model.js'
import {
  getRefreshCookieName,
  getRefreshCookieOptions,
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../services/auth-token.service.js'
import { createHttpError } from '../utils/http-error.js'

function buildAuthPayload(user) {
  const accessToken = signAccessToken(user)

  return {
    user,
    accessToken,
  }
}

async function issueRefreshToken(user, req) {
  const refreshSession = signRefreshToken(user)

  await refreshTokenRepository.create({
    userId: user.id,
    tokenHash: hashToken(refreshSession.token),
    expiresAt: refreshSession.expiresAt,
    userAgent: req.get('user-agent'),
    ipAddress: req.ip,
  })

  return refreshSession.token
}

function setRefreshCookie(res, refreshToken) {
  res.cookie(getRefreshCookieName(), refreshToken, getRefreshCookieOptions())
}

function clearRefreshCookie(res) {
  res.clearCookie(getRefreshCookieName(), {
    ...getRefreshCookieOptions(),
    maxAge: undefined,
  })
}

export async function register(req, res, next) {
  try {
    const password = validateUserPassword(req.body?.password)
    const passwordHash = await bcrypt.hash(password, 12)
    const user = await userRepository.create({
      email: req.body?.email,
      displayName: req.body?.displayName,
      passwordHash,
    })

    const refreshToken = await issueRefreshToken(user, req)
    setRefreshCookie(res, refreshToken)

    res.status(201).json({
      data: buildAuthPayload(user),
    })
  } catch (error) {
    next(normalizeAuthError(error))
  }
}

export async function login(req, res, next) {
  try {
    const email = req.body?.email
    const password = validateUserPassword(req.body?.password)
    const userWithSecret = await userRepository.getByEmail(email)

    if (!userWithSecret) {
      throw createHttpError(401, 'Invalid email or password.')
    }

    const isMatch = await bcrypt.compare(password, userWithSecret.passwordHash)

    if (!isMatch) {
      throw createHttpError(401, 'Invalid email or password.')
    }

    const user = await userRepository.getById(userWithSecret.id)
    const refreshToken = await issueRefreshToken(user, req)
    setRefreshCookie(res, refreshToken)

    res.json({
      data: buildAuthPayload(user),
    })
  } catch (error) {
    next(normalizeAuthError(error))
  }
}

export async function refresh(req, res, next) {
  try {
    const token = req.cookies?.[getRefreshCookieName()]

    if (!token) {
      throw createHttpError(401, 'Refresh token is required.')
    }

    const payload = verifyRefreshToken(token)
    const tokenHash = hashToken(token)
    const session = await refreshTokenRepository.findActiveByHash(tokenHash)

    if (!session || session.userId !== payload.sub) {
      throw createHttpError(401, 'Refresh token is invalid or expired.')
    }

    await refreshTokenRepository.revokeById(session.id)

    const user = await userRepository.getById(payload.sub)

    if (!user) {
      throw createHttpError(401, 'User not found.')
    }

    const nextRefreshToken = await issueRefreshToken(user, req)
    setRefreshCookie(res, nextRefreshToken)

    res.json({
      data: buildAuthPayload(user),
    })
  } catch (error) {
    next(normalizeAuthError(error))
  }
}

export async function logout(req, res, next) {
  try {
    const token = req.cookies?.[getRefreshCookieName()]

    if (token) {
      const tokenHash = hashToken(token)
      const session = await refreshTokenRepository.findActiveByHash(tokenHash)

      if (session) {
        await refreshTokenRepository.revokeById(session.id)
      }
    }

    clearRefreshCookie(res)
    res.status(204).send()
  } catch (error) {
    next(error)
  }
}

export async function me(req, res, next) {
  try {
    const user = await userRepository.getById(req.auth.userId)

    if (!user) {
      throw createHttpError(404, 'User not found.')
    }

    res.json({
      data: user,
    })
  } catch (error) {
    next(error)
  }
}

function normalizeAuthError(error) {
  if (error?.status) {
    return error
  }

  if (error?.message === 'Invalid token type.') {
    return createHttpError(401, 'Token is invalid.')
  }

  return error
}
