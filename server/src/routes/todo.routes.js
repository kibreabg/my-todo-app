import { Router } from 'express'
import {
  clearCompletedTodos,
  createTodo,
  deleteTodo,
  getTodo,
  getTodoStats,
  listTodos,
  toggleAllTodos,
  updateTodo,
} from '../controllers/todo.controller.js'

const todoRouter = Router()

todoRouter.get('/', listTodos)
todoRouter.get('/stats', getTodoStats)
todoRouter.post('/', createTodo)
todoRouter.patch('/toggle-all', toggleAllTodos)
todoRouter.delete('/completed', clearCompletedTodos)
todoRouter.route('/:id').get(getTodo).patch(updateTodo).delete(deleteTodo)

export default todoRouter