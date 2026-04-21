import { todoRepository } from '../repositories/todo.repository.js'
import { createHttpError } from '../utils/http-error.js'

function hasOwn(object, key) {
  return Object.hasOwn(object, key)
}

export async function listTodos(req, res, next) {
  try {
    const userId = req.auth.userId
    const { status = 'all', search = '', sort = 'createdAt', order = 'desc' } = req.query
    const todos = await todoRepository.list(userId, { status, search, sort, order })
    const stats = await todoRepository.getStats(userId)

    res.json({
      data: todos,
      meta: {
        count: todos.length,
        filters: { status, search, sort, order },
        stats,
      },
    })
  } catch (error) {
    next(error)
  }
}

export async function getTodo(req, res, next) {
  try {
    const todo = await todoRepository.getById(req.auth.userId, req.params.id)

    if (!todo) {
      throw createHttpError(404, 'Todo not found.')
    }

    res.json({ data: todo })
  } catch (error) {
    next(error)
  }
}

export async function createTodo(req, res, next) {
  try {
    const userId = req.auth.userId
    const todo = await todoRepository.create(userId, req.body)
    const stats = await todoRepository.getStats(userId)

    res.status(201).json({
      data: todo,
      meta: {
        stats,
      },
    })
  } catch (error) {
    next(error)
  }
}

export async function updateTodo(req, res, next) {
  try {
    const userId = req.auth.userId
    const hasTitle = hasOwn(req.body, 'title')
    const hasCompleted = hasOwn(req.body, 'completed')

    if (!hasTitle && !hasCompleted) {
      throw createHttpError(400, 'Provide at least one field to update: title or completed.')
    }

    const todo = await todoRepository.update(userId, req.params.id, {
      title: hasTitle ? req.body.title : undefined,
      completed: hasCompleted ? req.body.completed : undefined,
    })
    const stats = await todoRepository.getStats(userId)

    res.json({
      data: todo,
      meta: {
        stats,
      },
    })
  } catch (error) {
    next(error)
  }
}

export async function toggleAllTodos(req, res, next) {
  try {
    const userId = req.auth.userId
    if (!hasOwn(req.body, 'completed')) {
      throw createHttpError(400, 'completed is required.')
    }

    const result = await todoRepository.toggleAll(userId, req.body.completed)
    const stats = await todoRepository.getStats(userId)

    res.json({
      data: result,
      meta: {
        stats,
      },
    })
  } catch (error) {
    next(error)
  }
}

export async function clearCompletedTodos(req, res, next) {
  try {
    const userId = req.auth.userId
    const result = await todoRepository.clearCompleted(userId)
    const stats = await todoRepository.getStats(userId)

    res.json({
      data: result,
      meta: {
        stats,
      },
    })
  } catch (error) {
    next(error)
  }
}

export async function deleteTodo(req, res, next) {
  try {
    const userId = req.auth.userId
    const todo = await todoRepository.delete(userId, req.params.id)
    const stats = await todoRepository.getStats(userId)

    res.json({
      data: todo,
      meta: {
        stats,
      },
    })
  } catch (error) {
    next(error)
  }
}

export async function getTodoStats(req, res, next) {
  try {
    const stats = await todoRepository.getStats(req.auth.userId)

    res.json({
      data: stats,
    })
  } catch (error) {
    next(error)
  }
}