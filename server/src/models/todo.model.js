export const TITLE_MAX_LENGTH = 200
export const TODO_FILTERS = ['all', 'active', 'completed']
export const TODO_SORT_FIELDS = ['createdAt', 'updatedAt', 'title']
export const TODO_SORT_ORDERS = ['asc', 'desc']

export function validateTodoTitle(value) {
  if (typeof value !== 'string') {
    throw new TypeError('Todo title must be a string.')
  }

  const title = value.trim()

  if (!title) {
    throw new TypeError('Todo title is required.')
  }

  if (title.length > TITLE_MAX_LENGTH) {
    throw new TypeError(`Todo title must be ${TITLE_MAX_LENGTH} characters or fewer.`)
  }

  return title
}

export function validateTodoCompleted(value) {
  if (typeof value !== 'boolean') {
    throw new TypeError('Todo completed must be a boolean.')
  }

  return value
}
