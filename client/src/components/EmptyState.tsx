interface EmptyStateProps {
  hasSearch: boolean
  hasCompleted: boolean
  onResetView: () => void
}

export function EmptyState({ hasSearch, hasCompleted, onResetView }: EmptyStateProps) {
  const message = hasSearch
    ? 'Nothing matched the current search or filter.'
    : hasCompleted
      ? 'Completed work is cleared. Add something new to keep the list moving.'
      : 'Your list is clear. Add the next task to get started.'

  return (
    <div className="panel grid min-h-[280px] place-items-center p-6 text-center">
      <p className="eyebrow">No visible tasks</p>
      <h3>{message}</h3>
      <button className="btn btn-ghost" type="button" onClick={onResetView}>
        Reset filters
      </button>
    </div>
  )
}