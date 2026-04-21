import type { Todo } from '../types/todo'
import { Alert, Box, Button, Paper, Skeleton, Stack } from '@mui/material'
import { EmptyState } from './EmptyState'
import { TodoItem } from './TodoItem'

interface TodoListProps {
  todos: Todo[]
  pendingIds: string[]
  isLoading: boolean
  error: string | null
  hasSearch: boolean
  hasCompleted: boolean
  onResetView: () => void
  onToggle: (id: string, completed: boolean) => Promise<void>
  onDelete: (id: string) => Promise<void>
  onRename: (id: string, title: string) => Promise<void>
}

export function TodoList({
  todos,
  pendingIds,
  isLoading,
  error,
  hasSearch,
  hasCompleted,
  onResetView,
  onToggle,
  onDelete,
  onRename,
}: TodoListProps) {
  if (isLoading) {
    return (
      <Paper component="section" sx={{ minHeight: 280, borderRadius: '28px', p: 3 }} aria-live="polite">
        <Stack spacing={2}>
          <Skeleton variant="rounded" height={82} sx={{ borderRadius: '24px' }} />
          <Skeleton variant="rounded" height={82} sx={{ borderRadius: '24px' }} />
          <Skeleton variant="rounded" height={82} sx={{ borderRadius: '24px' }} />
        </Stack>
      </Paper>
    )
  }

  if (error) {
    return (
      <Paper component="section" sx={{ minHeight: 280, borderRadius: '28px', p: 3 }} aria-live="polite">
        <Stack
          spacing={2}
          sx={{
            height: '100%',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
          }}
        >
          <Alert severity="error" sx={{ width: '100%', maxWidth: 640 }}>
            {error}
          </Alert>
          <Button variant="contained" type="button" onClick={onResetView}>
          Reset view
          </Button>
        </Stack>
      </Paper>
    )
  }

  if (todos.length === 0) {
    return <EmptyState hasSearch={hasSearch} hasCompleted={hasCompleted} onResetView={onResetView} />
  }

  return (
    <Paper component="section" sx={{ borderRadius: '28px', p: 3, overflow: 'hidden' }}>
      <Box component="ul" sx={{ display: 'grid', listStyle: 'none', gap: 1.75, p: 0, m: 0 }}>
        {todos.map((todo) => (
          <TodoItem
            key={todo.id}
            todo={todo}
            isPending={pendingIds.includes(todo.id)}
            onToggle={onToggle}
            onDelete={onDelete}
            onRename={onRename}
          />
        ))}
      </Box>
    </Paper>
  )
}