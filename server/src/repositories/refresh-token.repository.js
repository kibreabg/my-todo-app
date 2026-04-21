import { randomUUID } from 'node:crypto'
import { query } from '../db/database.js'

class RefreshTokenRepository {
  async create({ userId, tokenHash, expiresAt, userAgent, ipAddress }) {
    const now = new Date().toISOString()
    const result = await query(
      `
        INSERT INTO refresh_tokens (id, user_id, token_hash, expires_at, user_agent, ip_address, created_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING id, user_id, token_hash, expires_at, revoked_at, user_agent, ip_address, created_at
      `,
      [randomUUID(), userId, tokenHash, expiresAt, userAgent ?? null, ipAddress ?? null, now],
    )

    return mapRefreshTokenRow(result.rows[0])
  }

  async findActiveByHash(tokenHash) {
    const result = await query(
      `
        SELECT id, user_id, token_hash, expires_at, revoked_at, user_agent, ip_address, created_at
        FROM refresh_tokens
        WHERE token_hash = $1
          AND revoked_at IS NULL
          AND expires_at > NOW()
        LIMIT 1
      `,
      [tokenHash],
    )

    const row = result.rows[0]

    return row ? mapRefreshTokenRow(row) : null
  }

  async revokeById(id) {
    await query(
      `
        UPDATE refresh_tokens
        SET revoked_at = NOW()
        WHERE id = $1
      `,
      [id],
    )
  }

  async revokeAllForUser(userId) {
    await query(
      `
        UPDATE refresh_tokens
        SET revoked_at = NOW()
        WHERE user_id = $1
          AND revoked_at IS NULL
      `,
      [userId],
    )
  }
}

function mapRefreshTokenRow(row) {
  return {
    id: row.id,
    userId: row.user_id,
    tokenHash: row.token_hash,
    expiresAt: toIsoString(row.expires_at),
    revokedAt: row.revoked_at ? toIsoString(row.revoked_at) : null,
    userAgent: row.user_agent,
    ipAddress: row.ip_address,
    createdAt: toIsoString(row.created_at),
  }
}

function toIsoString(value) {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString()
}

export const refreshTokenRepository = new RefreshTokenRepository()
