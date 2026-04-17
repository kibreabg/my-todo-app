import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import todoRouter from './routes/todo.routes.js'
import { closeDatabase, initializeDatabase } from './db/database.js'
import { notFoundHandler } from './middleware/not-found.js'
import { errorHandler } from './middleware/error-handler.js'

dotenv.config()

async function startServer() {
  const databaseLabel = await initializeDatabase()
  const app = express()
  const port = Number(process.env.PORT) || 5000

  app.use(cors())
  app.use(express.json())

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'server',
      timestamp: new Date().toISOString(),
    })
  })

  app.use('/api/todos', todoRouter)

  app.use(notFoundHandler)
  app.use(errorHandler)

  const server = app.listen(port, () => {
    console.log(`PostgreSQL connection ready at ${databaseLabel}`)
    console.log(`Server listening on http://localhost:${port}`)
  })

  async function shutdown(signal) {
    console.log(`${signal} received, shutting down server.`)
    server.close(async () => {
      await closeDatabase()
      process.exit(0)
    })
  }

  process.on('SIGINT', () => {
    void shutdown('SIGINT')
  })

  process.on('SIGTERM', () => {
    void shutdown('SIGTERM')
  })
}

startServer().catch(async (error) => {
  console.error('Failed to start server.')
  console.error(error)
  await closeDatabase()
  process.exit(1)
})
