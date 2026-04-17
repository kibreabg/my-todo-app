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
todoRouter.get('/:id', getTodo)
todoRouter.patch('/:id', updateTodo)
todoRouter.delete('/:id', deleteTodo)

export default todoRouter