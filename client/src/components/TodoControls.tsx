import type { TodoFilterStatus, TodoSortField, TodoSortOrder } from '../types/todo'

interface TodoControlsProps {
  status: TodoFilterStatus
  search: string
  sort: TodoSortField
  order: TodoSortOrder
  canClearCompleted: boolean
  onStatusChange: (status: TodoFilterStatus) => void
  onSearchChange: (value: string) => void
  onSortChange: (value: TodoSortField) => void
  onOrderChange: (value: TodoSortOrder) => void
  onClearCompleted: () => Promise<void>
}

const filters: Array<{ label: string; value: TodoFilterStatus }> = [
  { label: 'All', value: 'all' },
  { label: 'Active', value: 'active' },
  { label: 'Done', value: 'completed' },
]

export function TodoControls({
  status,
  search,
  sort,
  order,
  canClearCompleted,
  onStatusChange,
  onSearchChange,
  onSortChange,
  onOrderChange,
  onClearCompleted,
}: TodoControlsProps) {
  return (
    <section className="panel grid gap-[18px] p-6">
      <div className="flex flex-wrap gap-2.5" aria-label="Filter todos by status">
        {filters.map((filter) => (
          <button
            key={filter.value}
            type="button"
            className={filter.value === status ? 'chip chip-active' : 'chip'}
            onClick={() => onStatusChange(filter.value)}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <label>
        <span className="sr-only">Search todos</span>
        <input
          className="field"
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search by title"
        />
      </label>

      <div className="grid items-end gap-4 md:grid-cols-3">
        <label className="grid gap-2">
          <span className="text-sm text-[var(--text-muted)]">Sort</span>
          <select className="field" value={sort} onChange={(event) => onSortChange(event.target.value as TodoSortField)}>
            <option value="createdAt">Created</option>
            <option value="updatedAt">Updated</option>
            <option value="title">Title</option>
          </select>
        </label>

        <label className="grid gap-2">
          <span className="text-sm text-[var(--text-muted)]">Order</span>
          <select className="field" value={order} onChange={(event) => onOrderChange(event.target.value as TodoSortOrder)}>
            <option value="desc">Newest first</option>
            <option value="asc">Oldest first</option>
          </select>
        </label>

        <button
          className="btn btn-ghost text-[var(--danger)]"
          type="button"
          onClick={() => void onClearCompleted()}
          disabled={!canClearCompleted}
        >
          Clear completed
        </button>
      </div>
    </section>
  )
}