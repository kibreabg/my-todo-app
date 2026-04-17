import { startTransition, useDeferredValue, useEffect, useState } from 'react'
import { TodoComposer } from './components/TodoComposer'
import { TodoControls } from './components/TodoControls'
import { TodoList } from './components/TodoList'
import { TodoSummary } from './components/TodoSummary'
import {
  clearCompletedTodos,
  createTodo,
  deleteTodo,
  fetchTodoStats,
  fetchTodos,
  toggleAllTodos,
  updateTodo,
} from './lib/todo-api'
import type { Todo, TodoFilterStatus, TodoSortField, TodoSortOrder, TodoStats } from './types/todo'

function App() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [stats, setStats] = useState<TodoStats>({ total: 0, active: 0, completed: 0 })
  const [status, setStatus] = useState<TodoFilterStatus>('all')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<TodoSortField>('createdAt')
  const [order, setOrder] = useState<TodoSortOrder>('desc')
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [pendingIds, setPendingIds] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)

  const deferredSearch = useDeferredValue(search)
  const allCompleted = stats.total > 0 && stats.completed === stats.total

  async function loadDashboard(options?: {
    showLoader?: boolean
    status?: TodoFilterStatus
    search?: string
    sort?: TodoSortField
    order?: TodoSortOrder
  }) {
    const nextStatus = options?.status ?? status
    const nextSearch = options?.search ?? deferredSearch
    const nextSort = options?.sort ?? sort
    const nextOrder = options?.order ?? order

    if (options?.showLoader) {
      setIsLoading(true)
    } else {
      setIsRefreshing(true)
    }

    try {
      const [listResponse, statsResponse] = await Promise.all([
        fetchTodos({
          status: nextStatus,
          search: nextSearch,
          sort: nextSort,
          order: nextOrder,
        }),
        fetchTodoStats(),
      ])

      setTodos(listResponse.data)
      setStats(statsResponse.data)
      setError(null)
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : 'Unable to load todos.'
      setError(message)
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }

  function markPending(id: string) {
    setPendingIds((current) => (current.includes(id) ? current : [...current, id]))
  }

  function clearPending(id: string) {
    setPendingIds((current) => current.filter((entry) => entry !== id))
  }

  useEffect(() => {
    void loadDashboard({
      showLoader: true,
      status,
      search: deferredSearch,
      sort,
      order,
    })
  }, [status, deferredSearch, sort, order])

  async function handleCreate(title: string) {
    setIsSubmitting(true)

    try {
      await createTodo(title)
      await loadDashboard()
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : 'Unable to create todo.'
      setError(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleToggleAll(completed: boolean) {
    setIsSubmitting(true)

    try {
      await toggleAllTodos(completed)
      await loadDashboard()
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : 'Unable to update todos.'
      setError(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleClearCompleted() {
    setIsSubmitting(true)

    try {
      await clearCompletedTodos()
      await loadDashboard()
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : 'Unable to clear completed todos.'
      setError(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleToggle(id: string, completed: boolean) {
    markPending(id)

    try {
      await updateTodo(id, { completed })
      await loadDashboard()
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : 'Unable to update todo.'
      setError(message)
    } finally {
      clearPending(id)
    }
  }

  async function handleRename(id: string, title: string) {
    markPending(id)

    try {
      await updateTodo(id, { title })
      await loadDashboard()
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : 'Unable to rename todo.'
      setError(message)
    } finally {
      clearPending(id)
    }
  }

  async function handleDelete(id: string) {
    markPending(id)

    try {
      await deleteTodo(id)
      await loadDashboard()
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : 'Unable to delete todo.'
      setError(message)
    } finally {
      clearPending(id)
    }
  }

  function resetView() {
    startTransition(() => {
      setStatus('all')
      setSearch('')
      setSort('createdAt')
      setOrder('desc')
    })
  }

  return (
    <main className="grid gap-6 p-5 md:p-10">
      <section className="panel grid items-end gap-6 md:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="eyebrow">Modern classic</p>
          <h1>Todo flow for real work, not demo counters.</h1>
          <p className="max-w-[62ch] text-[1.05rem]">
            Built on the Express API you just created. Add, search, sort, edit, complete, bulk update,
            and clear finished work from one screen.
          </p>
        </div>
        <TodoSummary stats={stats} isRefreshing={isRefreshing} />
      </section>

      <TodoComposer
        isSubmitting={isSubmitting}
        canToggleAll={stats.total > 0}
        allCompleted={allCompleted}
        onCreate={handleCreate}
        onToggleAll={handleToggleAll}
      />

      <TodoControls
        status={status}
        search={search}
        sort={sort}
        order={order}
        canClearCompleted={stats.completed > 0 && !isSubmitting}
        onStatusChange={(nextStatus) => startTransition(() => setStatus(nextStatus))}
        onSearchChange={(value) => setSearch(value)}
        onSortChange={(value) => startTransition(() => setSort(value))}
        onOrderChange={(value) => startTransition(() => setOrder(value))}
        onClearCompleted={handleClearCompleted}
      />

      <TodoList
        todos={todos}
        pendingIds={pendingIds}
        isLoading={isLoading}
        error={error}
        hasSearch={Boolean(search.trim()) || status !== 'all'}
        hasCompleted={stats.completed > 0}
        onResetView={resetView}
        onToggle={handleToggle}
        onDelete={handleDelete}
        onRename={handleRename}
      />
    </main>
  )
}

export default App
