import type { TodoStats } from '../types/todo'

interface TodoSummaryProps {
  stats: TodoStats
  isRefreshing: boolean
}

export function TodoSummary({ stats, isRefreshing }: TodoSummaryProps) {
  return (
    <section className="grid gap-3.5 md:grid-cols-2" aria-label="Todo summary">
      <article className="summary-card">
        <span className="text-[0.82rem] uppercase tracking-[0.16em]">Total</span>
        <strong className="font-[var(--heading)] text-[clamp(2rem,4vw,3rem)] leading-[0.95] text-[var(--text-h)]">{stats.total}</strong>
      </article>
      <article className="summary-card">
        <span className="text-[0.82rem] uppercase tracking-[0.16em]">Active</span>
        <strong className="font-[var(--heading)] text-[clamp(2rem,4vw,3rem)] leading-[0.95] text-[var(--text-h)]">{stats.active}</strong>
      </article>
      <article className="summary-card">
        <span className="text-[0.82rem] uppercase tracking-[0.16em]">Completed</span>
        <strong className="font-[var(--heading)] text-[clamp(2rem,4vw,3rem)] leading-[0.95] text-[var(--text-h)]">{stats.completed}</strong>
      </article>
      <article className="summary-card">
        <span className="text-[0.82rem] uppercase tracking-[0.16em]">Sync</span>
        <strong className="font-[var(--heading)] text-[clamp(1.6rem,3vw,2.2rem)] leading-[0.95] text-[var(--text-h)]">
          {isRefreshing ? 'Refreshing' : 'Live'}
        </strong>
      </article>
    </section>
  )
}