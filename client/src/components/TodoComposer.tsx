import { useState } from 'react'
import type { SyntheticEvent } from 'react'
import { Box, Button, Paper, Stack, TextField, Typography } from '@mui/material'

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
    <Paper component="section" sx={{ borderRadius: '28px', p: 3 }}>
      <Stack spacing={2.5}>
        <Box>
          <Typography variant="overline" sx={{ letterSpacing: '0.2em', color: 'text.secondary' }}>
            Capture fast
          </Typography>
          <Typography variant="h2">Add the next thing worth finishing</Typography>
        </Box>

        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) auto' },
            alignItems: 'start',
          }}
        >
          <TextField
            type="text"
            name="title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Draft release notes, review PRs, call the vendor..."
            slotProps={{ htmlInput: { maxLength: 200 } }}
            disabled={isSubmitting}
            fullWidth
            label="New todo title"
          />

          <Stack direction="row" spacing={1.5} useFlexGap sx={{ justifyContent: 'flex-end', flexWrap: 'wrap' }}>
            <Button variant="contained" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Adding...' : 'Add task'}
            </Button>
            <Button
              variant="outlined"
              type="button"
              onClick={() => {
                void onToggleAll(!allCompleted)
              }}
              disabled={!canToggleAll || isSubmitting}
            >
              {allCompleted ? 'Mark all active' : 'Mark all done'}
            </Button>
          </Stack>
        </Box>
      </Stack>
    </Paper>
  )
}