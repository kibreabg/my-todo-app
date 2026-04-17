import type { Todo } from '../types/todo'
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
      <section className="panel grid min-h-[280px] place-items-center p-6 text-center" aria-live="polite">
        <div className="h-[82px] w-full animate-shimmer rounded-[24px] bg-[linear-gradient(90deg,var(--surface),var(--surface-strong),var(--surface))] bg-[length:200%_100%]" />
        <div className="h-[82px] w-full animate-shimmer rounded-[24px] bg-[linear-gradient(90deg,var(--surface),var(--surface-strong),var(--surface))] bg-[length:200%_100%]" />
        <div className="h-[82px] w-full animate-shimmer rounded-[24px] bg-[linear-gradient(90deg,var(--surface),var(--surface-strong),var(--surface))] bg-[length:200%_100%]" />
      </section>
    )
  }

  if (error) {
    return (
      <section className="panel grid min-h-[280px] place-items-center p-6 text-center" aria-live="polite">
        <p className="eyebrow">Request failed</p>
        <h3>{error}</h3>
        <button className="btn btn-primary" type="button" onClick={onResetView}>
          Reset view
        </button>
      </section>
    )
  }

  if (todos.length === 0) {
    return <EmptyState hasSearch={hasSearch} hasCompleted={hasCompleted} onResetView={onResetView} />
  }

  return (
    <section className="panel overflow-hidden p-6">
      <ul className="grid list-none gap-3.5 p-0">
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
      </ul>
    </section>
  )
}