import { useState } from 'react'
import type { SyntheticEvent } from 'react'
import type { Todo } from '../types/todo'

interface TodoItemProps {
  todo: Todo
  isPending: boolean
  onToggle: (id: string, completed: boolean) => Promise<void>
  onDelete: (id: string) => Promise<void>
  onRename: (id: string, title: string) => Promise<void>
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

export function TodoItem({ todo, isPending, onToggle, onDelete, onRename }: Readonly<TodoItemProps>) {
  const [isEditing, setIsEditing] = useState(false)
  const [title, setTitle] = useState(todo.title)

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextTitle = title.trim()

    if (!nextTitle) {
      setTitle(todo.title)
      setIsEditing(false)
      return
    }

    await onRename(todo.id, nextTitle)
    setIsEditing(false)
  }

  function handleCancel() {
    setTitle(todo.title)
    setIsEditing(false)
  }

  return (
    <li
      className={
        todo.completed
          ? 'grid grid-cols-[auto_minmax(0,1fr)] gap-3.5 rounded-[24px] border border-[var(--border)] bg-[var(--surface)] p-[18px] opacity-70'
          : 'grid grid-cols-[auto_minmax(0,1fr)] gap-3.5 rounded-[24px] border border-[var(--border)] bg-[var(--surface)] p-[18px]'
      }
    >
      <label className="relative inline-flex h-7 w-7">
        <input
          className="peer absolute inset-0 m-0 cursor-pointer opacity-0"
          type="checkbox"
          checked={todo.completed}
          disabled={isPending}
          aria-label={`Mark ${todo.title} as ${todo.completed ? 'active' : 'completed'}`}
          onChange={(event) => void onToggle(todo.id, event.target.checked)}
        />
        <span className="h-7 w-7 rounded-full border-2 border-[var(--border-strong)] bg-[var(--bg)] transition peer-checked:border-[var(--accent)] peer-checked:bg-[radial-gradient(circle_at_center,var(--accent)_0_48%,transparent_49%)]" />
      </label>

      <div className="grid gap-3.5">
        {isEditing ? (
          <form className="grid gap-3" onSubmit={handleSubmit}>
            <input
              className="field"
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              aria-label="Edit todo title"
              placeholder="Rename task"
              maxLength={200}
              autoFocus
              disabled={isPending}
            />
            <div className="flex flex-wrap gap-2.5">
              <button className="btn btn-primary" type="submit" disabled={isPending}>
                Save
              </button>
              <button className="btn btn-ghost" type="button" onClick={handleCancel}>
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="grid gap-2">
              <h3
                className={
                  todo.completed
                    ? 'font-[var(--sans)] text-[1.1rem] font-extrabold text-[var(--text-h)] line-through'
                    : 'font-[var(--sans)] text-[1.1rem] font-extrabold text-[var(--text-h)]'
                }
              >
                {todo.title}
              </h3>
              <p className="text-[0.92rem] text-[var(--text-muted)]">Updated {formatDate(todo.updatedAt)}</p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button className="btn btn-ghost" type="button" onClick={() => setIsEditing(true)}>
                Edit
              </button>
              <button
                className="btn btn-ghost text-[var(--danger)]"
                type="button"
                onClick={() => void onDelete(todo.id)}
                disabled={isPending}
              >
                Delete
              </button>
            </div>
          </>
        )}
      </div>
    </li>
  )
}