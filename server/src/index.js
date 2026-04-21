import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import dotenv from 'dotenv'
import todoRouter from './routes/todo.routes.js'
import authRouter from './routes/auth.routes.js'
import { closeDatabase, initializeDatabase } from './db/database.js'
import { authenticateAccessToken } from './middleware/authenticate.js'
import { notFoundHandler } from './middleware/not-found.js'
import { errorHandler } from './middleware/error-handler.js'

dotenv.config()

async function startServer() {
  const databaseLabel = await initializeDatabase()
  const app = express()
  const port = Number(process.env.PORT) || 5000
  const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)

  app.use(
    cors({
      origin: allowedOrigins,
      credentials: true,
    }),
  )
  app.use(cookieParser())
  app.use(express.json())

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'server',
      timestamp: new Date().toISOString(),
    })
  })

  app.use('/api/auth', authRouter)
  app.use('/api/todos', authenticateAccessToken, todoRouter)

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

try {
  await startServer()
} catch (error) {
  console.error('Failed to start server.')
  console.error(error)
  await closeDatabase()
  process.exit(1)
}
