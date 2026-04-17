# my-todo-app

This repository is split into two folders:

- `client/`: React + TypeScript + Vite frontend
- `server/`: Node.js + Express backend

## Run both apps

From the repo root:

```bash
npm install
npm --prefix client install
npm --prefix server install
npm run db:up
npm run db:setup
npm run dev
```

## Useful commands

From the repo root:

- `npm run dev` - run server and client together
- `npm run client:dev` - run only the React app
- `npm run server:dev` - run only the Node server in watch mode
- `npm run client:build` - build the React app
- `npm run server:start` - start the Node server
- `npm run db:up` - start local PostgreSQL with Docker Compose
- `npm run db:down` - stop local PostgreSQL
- `npm run db:migrate` - apply pending PostgreSQL migrations
- `npm run db:seed` - seed local development data
- `npm run db:reset` - reset schema and re-run migrations
- `npm run db:setup` - migrate and seed the database

## API health endpoint

When the server is running:

- `GET http://localhost:5000/api/health`

## Todo API

The backend now includes a PostgreSQL-backed todo API under `http://localhost:5000/api/todos`.

- `GET /api/todos` - list todos
- `GET /api/todos?status=active&search=report&sort=updatedAt&order=desc` - filter and sort todos
- `GET /api/todos/stats` - return counts for total, active, and completed todos
- `GET /api/todos/:id` - fetch a single todo
- `POST /api/todos` - create a todo with `{ "title": "Buy milk" }`
- `PATCH /api/todos/:id` - update a todo with `{ "title": "..." }` and/or `{ "completed": true }`
- `PATCH /api/todos/toggle-all` - set all todos to the same completion state with `{ "completed": true }`
- `DELETE /api/todos/:id` - delete one todo
- `DELETE /api/todos/completed` - remove all completed todos

## Database setup

Local development defaults to:

- PostgreSQL via `docker compose`
- database name `my_todo_app`
- username `postgres`
- password `postgres`
- connection string `postgres://postgres:postgres@localhost:5432/my_todo_app`

Copy [server/.env.example](server/.env.example) to `server/.env` if you want to override the default `DATABASE_URL` or server `PORT`.

Migrations are managed with `node-pg-migrate` in [server/migrations/1713282000000_create_todos.cjs](server/migrations/1713282000000_create_todos.cjs) and executed through [server/scripts/migrate.js](server/scripts/migrate.js). The server start scripts run migrations before boot, and you can also run them explicitly with `npm run db:migrate`.

For a clean local database:

1. `npm run db:up`
2. `npm run db:reset`
3. `npm run db:seed`

The reset script drops and recreates the `public` schema, then re-applies migrations.
