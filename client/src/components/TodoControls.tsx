import type { TodoFilterStatus, TodoSortField, TodoSortOrder } from '../types/todo'
import {
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material'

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
    <Paper component="section" sx={{ borderRadius: '28px', p: 3 }}>
      <Stack spacing={2.5}>
        <ToggleButtonGroup
          exclusive
          value={status}
          aria-label="Filter todos by status"
          onChange={(_event, value: TodoFilterStatus | null) => {
            if (value) {
              onStatusChange(value)
            }
          }}
          sx={{ flexWrap: 'wrap', gap: 1 }}
        >
        {filters.map((filter) => (
          <ToggleButton
            key={filter.value}
            value={filter.value}
            aria-label={filter.label}
          >
            {filter.label}
          </ToggleButton>
        ))}
        </ToggleButtonGroup>

        <TextField
          label="Search todos"
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search by title"
          fullWidth
        />

        <Box
          sx={{
            display: 'grid',
            gap: 2,
            alignItems: 'end',
            gridTemplateColumns: { xs: '1fr', md: '1fr 1fr auto' },
          }}
        >
          <FormControl fullWidth>
            <InputLabel id="todo-sort-label">Sort</InputLabel>
            <Select
              labelId="todo-sort-label"
              label="Sort"
              value={sort}
              onChange={(event) => onSortChange(event.target.value as TodoSortField)}
            >
              <MenuItem value="createdAt">Created</MenuItem>
              <MenuItem value="updatedAt">Updated</MenuItem>
              <MenuItem value="title">Title</MenuItem>
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <InputLabel id="todo-order-label">Order</InputLabel>
            <Select
              labelId="todo-order-label"
              label="Order"
              value={order}
              onChange={(event) => onOrderChange(event.target.value as TodoSortOrder)}
            >
              <MenuItem value="desc">Newest first</MenuItem>
              <MenuItem value="asc">Oldest first</MenuItem>
            </Select>
          </FormControl>

          <Button
            variant="outlined"
            color="error"
            type="button"
            onClick={() => {
              void onClearCompleted()
            }}
            disabled={!canClearCompleted}
          >
            Clear completed
          </Button>
        </Box>
      </Stack>
    </Paper>
  )
}