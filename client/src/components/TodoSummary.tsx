import type { TodoStats } from '../types/todo'
import { Box, Paper, Typography } from '@mui/material'

interface TodoSummaryProps {
  stats: TodoStats
  isRefreshing: boolean
}

export function TodoSummary({ stats, isRefreshing }: TodoSummaryProps) {
  return (
    <Box
      component="section"
      aria-label="Todo summary"
      sx={{ display: 'grid', gap: 1.75, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}
    >
      <Paper sx={{ minHeight: 112, p: 2.25, borderRadius: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <Typography variant="overline" sx={{ letterSpacing: '0.16em' }}>Total</Typography>
        <Typography variant="h3" sx={{ fontSize: 'clamp(2rem,4vw,3rem)', lineHeight: 0.95 }}>{stats.total}</Typography>
      </Paper>
      <Paper sx={{ minHeight: 112, p: 2.25, borderRadius: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <Typography variant="overline" sx={{ letterSpacing: '0.16em' }}>Active</Typography>
        <Typography variant="h3" sx={{ fontSize: 'clamp(2rem,4vw,3rem)', lineHeight: 0.95 }}>{stats.active}</Typography>
      </Paper>
      <Paper sx={{ minHeight: 112, p: 2.25, borderRadius: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <Typography variant="overline" sx={{ letterSpacing: '0.16em' }}>Completed</Typography>
        <Typography variant="h3" sx={{ fontSize: 'clamp(2rem,4vw,3rem)', lineHeight: 0.95 }}>{stats.completed}</Typography>
      </Paper>
      <Paper sx={{ minHeight: 112, p: 2.25, borderRadius: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <Typography variant="overline" sx={{ letterSpacing: '0.16em' }}>Sync</Typography>
        <Typography variant="h3" sx={{ fontSize: 'clamp(1.6rem,3vw,2.2rem)', lineHeight: 0.95 }}>
          {isRefreshing ? 'Refreshing' : 'Live'}
        </Typography>
      </Paper>
    </Box>
  )
}