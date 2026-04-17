import { closeDatabase, withClient, getDatabaseLabel } from '../src/db/database.js'

async function resetDatabase() {
  await withClient(async (client) => {
    await client.query('DROP SCHEMA IF EXISTS public CASCADE')
    await client.query('CREATE SCHEMA public')
  })

  console.log(`Reset PostgreSQL schema for ${getDatabaseLabel()}.`)
}

resetDatabase()
  .catch((error) => {
    console.error('Failed to reset database.')
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => {
    await closeDatabase()
  })