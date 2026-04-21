import { useState } from 'react'
import type { SyntheticEvent } from 'react'
import { Box, Button, Card, CardContent, Checkbox, Stack, TextField, Typography } from '@mui/material'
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
    <Card
      component="li"
      variant="outlined"
      sx={{
        borderRadius: '24px',
        bgcolor: 'rgba(255, 255, 255, 0.72)',
        opacity: todo.completed ? 0.7 : 1,
      }}
    >
      <CardContent sx={{ display: 'grid', gridTemplateColumns: 'auto minmax(0, 1fr)', gap: 1.75 }}>
        <Checkbox
          checked={todo.completed}
          disabled={isPending}
          aria-label={`Mark ${todo.title} as ${todo.completed ? 'active' : 'completed'}`}
          onChange={(event) => {
            void onToggle(todo.id, event.target.checked)
          }}
          sx={{ alignSelf: 'start' }}
        />

        <Stack spacing={1.75}>
        {isEditing ? (
          <Box component="form" sx={{ display: 'grid', gap: 1.5 }} onSubmit={handleSubmit}>
            <TextField
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              aria-label="Edit todo title"
              placeholder="Rename task"
              slotProps={{ htmlInput: { maxLength: 200 } }}
              autoFocus
              disabled={isPending}
              fullWidth
            />
            <Stack direction="row" spacing={1.25} useFlexGap sx={{ flexWrap: 'wrap' }}>
              <Button variant="contained" type="submit" disabled={isPending}>
                Save
              </Button>
              <Button variant="outlined" type="button" onClick={handleCancel}>
                Cancel
              </Button>
            </Stack>
          </Box>
        ) : (
          <>
            <Stack spacing={1}>
              <Typography
                variant="h3"
                sx={{
                  fontFamily: 'Manrope, Segoe UI, sans-serif',
                  fontSize: '1.1rem',
                  fontWeight: 800,
                  textDecoration: todo.completed ? 'line-through' : 'none',
                }}
              >
                {todo.title}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Updated {formatDate(todo.updatedAt)}
              </Typography>
            </Stack>
            <Stack direction="row" spacing={1.25} useFlexGap sx={{ flexWrap: 'wrap' }}>
              <Button variant="outlined" type="button" onClick={() => setIsEditing(true)}>
                Edit
              </Button>
              <Button
                variant="outlined"
                color="error"
                type="button"
                onClick={() => {
                  void onDelete(todo.id)
                }}
                disabled={isPending}
              >
                Delete
              </Button>
            </Stack>
          </>
        )}
        </Stack>
      </CardContent>
    </Card>
  )
}