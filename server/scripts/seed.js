import bcrypt from 'bcryptjs'
import { query, closeDatabase } from '../src/db/database.js'

const seedUser = {
  id: '9c53d72d-ecda-4f63-b2e2-67fc39494855',
  email: 'demo@example.com',
  password: 'password123',
  displayName: 'Demo User',
}

const seedTodos = [
  {
    id: '0b9f52fc-48cd-4c74-8146-4729a4f10a61',
    title: 'Review API contract for todos',
    completed: false,
  },
  {
    id: '9f8bc63f-34b1-4cb4-841d-fffd11ff34d9',
    title: 'Ship the PostgreSQL migration',
    completed: true,
  },
  {
    id: '6401d533-0636-4eb5-a396-d253dc4d24b3',
    title: 'Write seed and reset documentation',
    completed: false,
  },
]

async function seedDatabase() {
  const now = new Date().toISOString()
  const passwordHash = await bcrypt.hash(seedUser.password, 12)

  await query(
    `
      INSERT INTO users (id, email, password_hash, display_name, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (email)
      DO UPDATE SET
        display_name = EXCLUDED.display_name,
        updated_at = EXCLUDED.updated_at
    `,
    [seedUser.id, seedUser.email, passwordHash, seedUser.displayName, now, now],
  )

  for (const todo of seedTodos) {
    await query(
      `
        INSERT INTO todos (id, user_id, title, completed, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT (id)
        DO UPDATE SET
          user_id = EXCLUDED.user_id,
          title = EXCLUDED.title,
          completed = EXCLUDED.completed,
          updated_at = EXCLUDED.updated_at
      `,
      [todo.id, seedUser.id, todo.title, todo.completed, now, now],
    )
  }

  console.log(`Seeded user ${seedUser.email} and ${seedTodos.length} todos.`)
}

seedDatabase()
  .catch((error) => {
    console.error('Failed to seed database.')
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => {
    await closeDatabase()
  })