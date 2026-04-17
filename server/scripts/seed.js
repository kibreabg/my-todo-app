import { query, closeDatabase } from '../src/db/database.js'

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
  for (const todo of seedTodos) {
    const now = new Date().toISOString()

    await query(
      `
        INSERT INTO todos (id, title, completed, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5)
        ON CONFLICT (id)
        DO UPDATE SET
          title = EXCLUDED.title,
          completed = EXCLUDED.completed,
          updated_at = EXCLUDED.updated_at
      `,
      [todo.id, todo.title, todo.completed, now, now],
    )
  }

  console.log(`Seeded ${seedTodos.length} todos.`)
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