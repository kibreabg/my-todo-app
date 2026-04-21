import { randomUUID } from 'node:crypto'
import {
  TODO_FILTERS,
  TODO_SORT_FIELDS,
  TODO_SORT_ORDERS,
  validateTodoCompleted,
  validateTodoTitle,
} from '../models/todo.model.js'
import { query } from '../db/database.js'
import { createHttpError } from '../utils/http-error.js'

class TodoRepository {
  #sortColumnMap = {
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    title: 'title',
  }

  async list(userId, { status = 'all', search = '', sort = 'createdAt', order = 'desc' } = {}) {
    const normalizedStatus = this.#normalizeStatus(status)
    const normalizedSort = this.#normalizeSort(sort)
    const normalizedOrder = this.#normalizeOrder(order)
    const normalizedSearch = typeof search === 'string' ? search.trim().toLowerCase() : ''

    const clauses = ['user_id = $1']
    const parameters = [userId]

    if (normalizedStatus === 'active') {
      clauses.push('completed = false')
    }

    if (normalizedStatus === 'completed') {
      clauses.push('completed = true')
    }

    if (normalizedSearch) {
      clauses.push(`title ILIKE $${parameters.length + 1}`)
      parameters.push(`%${normalizedSearch}%`)
    }

    const whereClause = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : ''
    const orderByClause = `${this.#sortColumnMap[normalizedSort]} ${normalizedOrder.toUpperCase()}`
    const result = await query(
      `
      SELECT id, title, completed, created_at, updated_at
      FROM todos
      ${whereClause}
      ORDER BY ${orderByClause}
    `,
      parameters,
    )

    return result.rows.map(mapTodoRow)
  }

  async getById(userId, id) {
    const result = await query(
      `
        SELECT id, title, completed, created_at, updated_at
        FROM todos
        WHERE user_id = $1 AND id = $2
      `,
      [userId, id],
    )

    const row = result.rows[0]

    return row ? mapTodoRow(row) : null
  }

  async create(userId, input) {
    const title = this.#validateTitle(input?.title)
    const now = new Date().toISOString()
    const result = await query(
      `
        INSERT INTO todos (id, user_id, title, completed, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING id, title, completed, created_at, updated_at
      `,
      [randomUUID(), userId, title, false, now, now],
    )

    return mapTodoRow(result.rows[0])
  }

  async update(userId, id, input) {
    const existingTodo = await this.#findByIdOrThrow(userId, id)
    const nextTitle = input.title === undefined ? existingTodo.title : this.#validateTitle(input.title)
    const nextCompleted =
      input.completed === undefined ? existingTodo.completed : this.#validateCompleted(input.completed)

    const updatedAt = new Date().toISOString()

    const result = await query(
      `
        UPDATE todos
        SET title = $1, completed = $2, updated_at = $3
        WHERE user_id = $4 AND id = $5
        RETURNING id, title, completed, created_at, updated_at
      `,
      [nextTitle, nextCompleted, updatedAt, userId, id],
    )

    return mapTodoRow(result.rows[0])
  }

  async delete(userId, id) {
    const result = await query(
      `
        DELETE FROM todos
        WHERE user_id = $1 AND id = $2
        RETURNING id, title, completed, created_at, updated_at
      `,
      [userId, id],
    )

    if (result.rowCount === 0) {
      throw createHttpError(404, 'Todo not found.')
    }

    return mapTodoRow(result.rows[0])
  }

  async toggleAll(userId, completed) {
    const nextCompleted = this.#validateCompleted(completed)
    const updatedAt = new Date().toISOString()

    const result = await query(
      `
        UPDATE todos
        SET completed = $1, updated_at = $2
        WHERE user_id = $3 AND completed IS DISTINCT FROM $1
      `,
      [nextCompleted, updatedAt, userId],
    )

    return {
      todos: await this.list(userId),
      updatedCount: result.rowCount,
    }
  }

  async clearCompleted(userId) {
    const result = await query(
      `
        DELETE FROM todos
        WHERE user_id = $1 AND completed = true
      `,
      [userId],
    )

    return {
      deletedCount: result.rowCount,
    }
  }

  async getStats(userId) {
    const result = await query(
      `
        SELECT
          COUNT(*)::int AS total,
          COUNT(*) FILTER (WHERE completed = true)::int AS completed
        FROM todos
        WHERE user_id = $1
      `,
      [userId],
    )

    const row = result.rows[0]

    const total = Number(row.total ?? 0)
    const completed = Number(row.completed ?? 0)

    return {
      total,
      completed,
      active: total - completed,
    }
  }

  async #findByIdOrThrow(userId, id) {
    const todo = await this.getById(userId, id)

    if (!todo) {
      throw createHttpError(404, 'Todo not found.')
    }

    return todo
  }

  #normalizeStatus(status) {
    if (!TODO_FILTERS.includes(status)) {
      throw createHttpError(400, `Invalid status filter. Expected one of: ${TODO_FILTERS.join(', ')}.`)
    }

    return status
  }

  #normalizeSort(sort) {
    if (!TODO_SORT_FIELDS.includes(sort)) {
      throw createHttpError(400, `Invalid sort field. Expected one of: ${TODO_SORT_FIELDS.join(', ')}.`)
    }

    return sort
  }

  #normalizeOrder(order) {
    if (!TODO_SORT_ORDERS.includes(order)) {
      throw createHttpError(400, `Invalid sort order. Expected one of: ${TODO_SORT_ORDERS.join(', ')}.`)
    }

    return order
  }

  #validateTitle(value) {
    try {
      return validateTodoTitle(value)
    } catch (error) {
      throw createHttpError(400, error.message)
    }
  }

  #validateCompleted(value) {
    try {
      return validateTodoCompleted(value)
    } catch (error) {
      throw createHttpError(400, error.message)
    }
  }
}

export const todoRepository = new TodoRepository()

function mapTodoRow(row) {
  return {
    id: row.id,
    title: row.title,
    completed: Boolean(row.completed),
    createdAt: toIsoString(row.created_at),
    updatedAt: toIsoString(row.updated_at),
  }
}

function toIsoString(value) {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString()
}