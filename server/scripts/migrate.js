import dotenv from 'dotenv'
import { runner } from 'node-pg-migrate'

dotenv.config()

const defaultDatabaseUrl = 'postgres://postgres:postgres@localhost:5432/my_todo_app'

async function runMigrations() {
  const direction = process.argv[2] === 'down' ? 'down' : 'up'
  const countArgument = process.argv[3]
  const count = countArgument ? Number(countArgument) : undefined

  if (countArgument && Number.isNaN(count)) {
    throw new TypeError('Migration count must be a number.')
  }

  const migrations = await runner({
    databaseUrl: process.env.DATABASE_URL || defaultDatabaseUrl,
    dir: 'migrations',
    direction,
    count,
    migrationsTable: 'pgmigrations',
    checkOrder: true,
    singleTransaction: true,
    verbose: true,
  })

  console.log(`${direction === 'up' ? 'Applied' : 'Rolled back'} ${migrations.length} migration(s).`)
}

runMigrations().catch((error) => {
  console.error('Migration command failed.')
  console.error(error)
  process.exit(1)
})