import type {
  AuthResponse,
  AuthUser,
  ClearCompletedResponse,
  TodoFilterStatus,
  TodoListResponse,
  TodoResponse,
  TodoSortField,
  TodoSortOrder,
  TodoStatsResponse,
  ToggleAllResponse,
  UserResponse,
} from '../types/todo'

const API_BASE_URL = import.meta.env.VITE_API_URL ?? '/api'
let accessToken: string | null = null

class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

function mergeHeaders(init?: RequestInit): Headers {
  const headers = new Headers(init?.headers ?? {})

  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  if (accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`)
  }

  return headers
}

async function requestJson<T>(path: string, init?: RequestInit, allowRetry = true): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: mergeHeaders(init),
    credentials: 'include',
    ...init,
  })

  if (response.status === 401 && allowRetry && path !== '/auth/refresh') {
    const refreshed = await tryRefreshAccessToken()

    if (refreshed) {
      return requestJson<T>(path, init, false)
    }
  }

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

async function tryRefreshAccessToken() {
  const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
  })

  if (!response.ok) {
    setAccessToken(null)
    return false
  }

  const payload = (await response.json()) as AuthResponse
  setAccessToken(payload.data.accessToken)
  return true
}

export function setAccessToken(token: string | null) {
  accessToken = token
}

export function getAccessToken() {
  return accessToken
}

export async function initializeAuthSession(): Promise<AuthUser | null> {
  const refreshed = await tryRefreshAccessToken()

  if (!refreshed) {
    return null
  }

  const me = await requestJson<UserResponse>('/auth/me')
  return me.data
}

export async function registerUser(input: { email: string; password: string; displayName?: string }) {
  const payload = await requestJson<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(input),
  })

  setAccessToken(payload.data.accessToken)
  return payload.data.user
}

export async function loginUser(input: { email: string; password: string }) {
  const payload = await requestJson<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(input),
  })

  setAccessToken(payload.data.accessToken)
  return payload.data.user
}

export async function logoutUser() {
  try {
    await requestJson<void>(
      '/auth/logout',
      {
        method: 'POST',
      },
      false,
    )
  } finally {
    setAccessToken(null)
  }
}