import { Button, Paper, Stack, Typography } from '@mui/material'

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
    <Paper sx={{ minHeight: 280, borderRadius: '28px', p: 3 }}>
      <Stack
        spacing={1.5}
        sx={{
          height: '100%',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
        }}
      >
        <Typography variant="overline" sx={{ letterSpacing: '0.2em', color: 'text.secondary' }}>
          No visible tasks
        </Typography>
        <Typography variant="h3" sx={{ fontSize: '1.7rem' }}>
          {message}
        </Typography>
        <Button variant="outlined" type="button" onClick={onResetView}>
          Reset filters
        </Button>
      </Stack>
    </Paper>
  )
}