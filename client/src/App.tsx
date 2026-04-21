import { startTransition, useDeferredValue, useEffect, useState } from 'react'
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Paper,
  Stack,
  Typography,
} from '@mui/material'
import { AuthCard } from './components/AuthCard'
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
  initializeAuthSession,
  loginUser,
  logoutUser,
  registerUser,
  toggleAllTodos,
  updateTodo,
} from './lib/todo-api'
import type { AuthUser, Todo, TodoFilterStatus, TodoSortField, TodoSortOrder, TodoStats } from './types/todo'

function App() {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login')
  const [user, setUser] = useState<AuthUser | null>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [isAuthBootstrapping, setIsAuthBootstrapping] = useState(true)
  const [isAuthSubmitting, setIsAuthSubmitting] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false)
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

  useEffect(() => {
    void (async () => {
      try {
        const currentUser = await initializeAuthSession()
        setUser(currentUser)
      } finally {
        setIsAuthBootstrapping(false)
      }
    })()
  }, [])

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
    if (!user) {
      setTodos([])
      setStats({ total: 0, active: 0, completed: 0 })
      setIsLoading(false)
      return
    }

    void loadDashboard({
      showLoader: true,
      status,
      search: deferredSearch,
      sort,
      order,
    })
  }, [user, status, deferredSearch, sort, order])

  async function handleAuthenticate() {
    setIsAuthSubmitting(true)
    setAuthError(null)

    try {
      const nextUser =
        authMode === 'login'
          ? await loginUser({ email, password })
          : await registerUser({
              email,
              password,
              displayName: displayName || undefined,
            })

      setUser(nextUser)
      setPassword('')
      setDisplayName('')
      setError(null)
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : 'Authentication failed.'
      setAuthError(message)
    } finally {
      setIsAuthSubmitting(false)
    }
  }

  async function handleLogout() {
    setIsAuthSubmitting(true)

    try {
      await logoutUser()
      setUser(null)
      setTodos([])
      setStats({ total: 0, active: 0, completed: 0 })
      setError(null)
      setAuthError(null)
      setIsLogoutDialogOpen(false)
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : 'Unable to logout.'
      setAuthError(message)
    } finally {
      setIsAuthSubmitting(false)
    }
  }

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

  if (isAuthBootstrapping) {
    return (
      <Box component="main" sx={{ minHeight: '80vh', display: 'grid', placeItems: 'center' }}>
        <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
          <CircularProgress size={20} />
          <Typography>Restoring session...</Typography>
        </Stack>
      </Box>
    )
  }

  if (!user) {
    return (
      <Box component="main" sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', p: 2 }}>
        <AuthCard
          mode={authMode}
          email={email}
          password={password}
          displayName={displayName}
          isSubmitting={isAuthSubmitting}
          error={authError}
          onModeChange={(mode) => {
            setAuthMode(mode)
            setAuthError(null)
          }}
          onEmailChange={setEmail}
          onPasswordChange={setPassword}
          onDisplayNameChange={setDisplayName}
          onSubmit={handleAuthenticate}
          onUseDemoCredentials={() => {
            setAuthMode('login')
            setEmail('demo@example.com')
            setPassword('password123')
            setAuthError(null)
          }}
        />
      </Box>
    )
  }

  return (
    <Box component="main" sx={{ display: 'grid', gap: 3, p: { xs: 2, md: 5 } }}>
      <Paper
        component="section"
        sx={{
          borderRadius: '28px',
          p: 3,
          display: 'grid',
          gap: 3,
          alignItems: 'end',
          gridTemplateColumns: { xs: '1fr', md: '1.1fr 0.9fr' },
          backgroundColor: 'rgba(255, 249, 240, 0.74)',
        }}
      >
        <Box>
          <Typography variant="overline" sx={{ letterSpacing: '0.2em', color: 'text.secondary' }}>
            My Todo App
          </Typography>
          <Typography sx={{ mt: 0.5, fontSize: '0.85rem', color: 'text.secondary' }}>
            Signed in as {user.displayName || user.email}
          </Typography>
          <Typography variant="h1" sx={{ mt: 1, mb: 2, fontSize: { xs: '2.8rem', md: '5.2rem' } }}>
            Todo flow for real work.
          </Typography>
          <Typography sx={{ maxWidth: '62ch', fontSize: '1.05rem' }}>
            Built on Express API. Add, search, sort, edit, complete, bulk update,
            and clear finished work from one screen.
          </Typography>
          <Button
            sx={{ mt: 2 }}
            variant="outlined"
            onClick={() => {
              setIsLogoutDialogOpen(true)
            }}
            disabled={isAuthSubmitting}
          >
            Sign out
          </Button>
        </Box>
        <TodoSummary stats={stats} isRefreshing={isRefreshing} />
      </Paper>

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

      <Dialog
        open={isLogoutDialogOpen}
        onClose={() => {
          if (!isAuthSubmitting) {
            setIsLogoutDialogOpen(false)
          }
        }}
      >
        <DialogTitle>Sign out now?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            This ends your current authenticated session on this browser and clears the refresh cookie.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setIsLogoutDialogOpen(false)
            }}
            disabled={isAuthSubmitting}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={() => {
              void handleLogout()
            }}
            disabled={isAuthSubmitting}
          >
            {isAuthSubmitting ? 'Signing out...' : 'Sign out'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default App
