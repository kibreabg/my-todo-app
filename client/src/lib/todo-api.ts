import type {
  ClearCompletedResponse,
  TodoFilterStatus,
  TodoListResponse,
  TodoResponse,
  TodoSortField,
  TodoSortOrder,
  TodoStatsResponse,
  ToggleAllResponse,
} from '../types/todo'

const API_BASE_URL = import.meta.env.VITE_API_URL ?? '/api'

class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  })

  const payload = await response.json().catch(() => null)

  if (!response.ok) {
    const message = payload?.error?.message ?? 'Request failed.'
    throw new ApiError(message, response.status)
  }

  return payload as T
}

export function fetchTodos(params: {
  status: TodoFilterStatus
  search: string
  sort: TodoSortField
  order: TodoSortOrder
}) {
  const searchParams = new URLSearchParams({
    status: params.status,
    search: params.search,
    sort: params.sort,
    order: params.order,
  })

  return requestJson<TodoListResponse>(`/todos?${searchParams.toString()}`)
}

export function fetchTodoStats() {
  return requestJson<TodoStatsResponse>('/todos/stats')
}

export function createTodo(title: string) {
  return requestJson<TodoResponse>('/todos', {
    method: 'POST',
    body: JSON.stringify({ title }),
  })
}

export function updateTodo(id: string, updates: { title?: string; completed?: boolean }) {
  return requestJson<TodoResponse>(`/todos/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  })
}

export function deleteTodo(id: string) {
  return requestJson<TodoResponse>(`/todos/${id}`, {
    method: 'DELETE',
  })
}

export function toggleAllTodos(completed: boolean) {
  return requestJson<ToggleAllResponse>('/todos/toggle-all', {
    method: 'PATCH',
    body: JSON.stringify({ completed }),
  })
}

export function clearCompletedTodos() {
  return requestJson<ClearCompletedResponse>('/todos/completed', {
    method: 'DELETE',
  })
}