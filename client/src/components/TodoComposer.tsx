import { useState } from 'react'
import type { SyntheticEvent } from 'react'

interface TodoComposerProps {
  isSubmitting: boolean
  canToggleAll: boolean
  allCompleted: boolean
  onCreate: (title: string) => Promise<void>
  onToggleAll: (completed: boolean) => Promise<void>
}

export function TodoComposer({
  isSubmitting,
  canToggleAll,
  allCompleted,
  onCreate,
  onToggleAll,
}: Readonly<TodoComposerProps>) {
  const [title, setTitle] = useState('')

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextTitle = title.trim()

    if (!nextTitle) {
      return
    }

    await onCreate(nextTitle)
    setTitle('')
  }

  return (
    <section className="panel grid gap-[18px] p-6">
      <div className="flex flex-col gap-2">
        <p className="eyebrow">Capture fast</p>
        <h2>Add the next thing worth finishing</h2>
      </div>

      <form className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto]" onSubmit={handleSubmit}>
        <label>
          <span className="sr-only">New todo title</span>
          <input
            className="field"
            type="text"
            name="title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Draft release notes, review PRs, call the vendor..."
            maxLength={200}
            disabled={isSubmitting}
          />
        </label>

        <div className="flex flex-wrap justify-end gap-3">
          <button className="btn btn-primary" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Adding...' : 'Add task'}
          </button>
          <button
            className="btn btn-ghost"
            type="button"
            onClick={() => onToggleAll(!allCompleted)}
            disabled={!canToggleAll || isSubmitting}
          >
            {allCompleted ? 'Mark all active' : 'Mark all done'}
          </button>
        </div>
      </form>
    </section>
  )
}