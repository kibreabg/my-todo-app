import dotenv from 'dotenv'
import { Pool } from 'pg'

dotenv.config()

const defaultDatabaseUrl = 'postgres://postgres:postgres@localhost:5432/my_todo_app'

let pool

function getDatabaseUrl() {
  return process.env.DATABASE_URL || defaultDatabaseUrl
}

function getPool() {
  if (!pool) {
    pool = new Pool({
      connectionString: getDatabaseUrl(),
    })
  }

  return pool
}

export function getDatabaseLabel() {
  const databaseUrl = new URL(getDatabaseUrl())
  const databaseName = databaseUrl.pathname.replace(/^\//, '') || 'postgres'
  const port = databaseUrl.port || '5432'

  return `${databaseUrl.hostname}:${port}/${databaseName}`
}

export async function initializeDatabase() {
  const client = await getPool().connect()

  try {
    await client.query('SELECT 1')
    return getDatabaseLabel()
  } finally {
    client.release()
  }
}

export async function query(text, params = []) {
  return getPool().query(text, params)
}

export async function withClient(callback) {
  const client = await getPool().connect()

  try {
    return await callback(client)
  } finally {
    client.release()
  }
}

export async function closeDatabase() {
  if (pool) {
    await pool.end()
    pool = undefined
  }
}