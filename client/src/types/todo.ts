export type TodoFilterStatus = 'all' | 'active' | 'completed'
export type TodoSortField = 'createdAt' | 'updatedAt' | 'title'
export type TodoSortOrder = 'asc' | 'desc'

export interface Todo {
  id: string
  title: string
  completed: boolean
  createdAt: string
  updatedAt: string
}

export interface TodoStats {
  total: number
  active: number
  completed: number
}

export interface TodoListResponse {
  data: Todo[]
  meta: {
    count: number
    filters: {
      status: TodoFilterStatus
      search: string
      sort: TodoSortField
      order: TodoSortOrder
    }
    stats: TodoStats
  }
}

export interface TodoResponse {
  data: Todo
  meta?: {
    stats: TodoStats
  }
}

export interface TodoStatsResponse {
  data: TodoStats
}

export interface ToggleAllResponse {
  data: {
    todos: Todo[]
    updatedCount: number
  }
  meta: {
    stats: TodoStats
  }
}

export interface ClearCompletedResponse {
  data: {
    deletedCount: number
  }
  meta: {
    stats: TodoStats
  }
}

export interface AuthUser {
  id: string
  email: string
  displayName: string | null
  createdAt: string
  updatedAt: string
}

export interface AuthResponse {
  data: {
    user: AuthUser
    accessToken: string
  }
}

export interface UserResponse {
  data: AuthUser
}