import { randomUUID } from 'node:crypto'
import { query } from '../db/database.js'
import { createHttpError } from '../utils/http-error.js'
import { validateDisplayName, validateUserEmail } from '../models/user.model.js'

class UserRepository {
  async create(input) {
    const email = this.#validateEmail(input?.email)
    const passwordHash = this.#validatePasswordHash(input?.passwordHash)
    const displayName = this.#validateDisplayName(input?.displayName)
    const now = new Date().toISOString()

    try {
      const result = await query(
        `
          INSERT INTO users (id, email, password_hash, display_name, created_at, updated_at)
          VALUES ($1, $2, $3, $4, $5, $6)
          RETURNING id, email, display_name, created_at, updated_at
        `,
        [randomUUID(), email, passwordHash, displayName, now, now],
      )

      return mapPublicUserRow(result.rows[0])
    } catch (error) {
      if (error?.code === '23505') {
        throw createHttpError(409, 'Email is already in use.')
      }

      throw error
    }
  }

  async getByEmail(email) {
    const normalizedEmail = this.#validateEmail(email)
    const result = await query(
      `
        SELECT id, email, password_hash, display_name, created_at, updated_at
        FROM users
        WHERE email = $1
      `,
      [normalizedEmail],
    )

    const row = result.rows[0]

    return row ? mapUserRow(row) : null
  }

  async getById(id) {
    const result = await query(
      `
        SELECT id, email, display_name, created_at, updated_at
        FROM users
        WHERE id = $1
      `,
      [id],
    )

    const row = result.rows[0]

    return row ? mapPublicUserRow(row) : null
  }

  #validateEmail(value) {
    try {
      return validateUserEmail(value)
    } catch (error) {
      throw createHttpError(400, error.message)
    }
  }

  #validatePasswordHash(value) {
    if (typeof value !== 'string' || !value.trim()) {
      throw createHttpError(400, 'Password hash is required.')
    }

    return value
  }

  #validateDisplayName(value) {
    try {
      return validateDisplayName(value)
    } catch (error) {
      throw createHttpError(400, error.message)
    }
  }
}

function mapUserRow(row) {
  return {
    id: row.id,
    email: row.email,
    passwordHash: row.password_hash,
    displayName: row.display_name,
    createdAt: toIsoString(row.created_at),
    updatedAt: toIsoString(row.updated_at),
  }
}

function mapPublicUserRow(row) {
  return {
    id: row.id,
    email: row.email,
    displayName: row.display_name,
    createdAt: toIsoString(row.created_at),
    updatedAt: toIsoString(row.updated_at),
  }
}

function toIsoString(value) {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString()
}

export const userRepository = new UserRepository()
