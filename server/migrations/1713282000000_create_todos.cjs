exports.shorthands = undefined

exports.up = (pgm) => {
  pgm.createTable('todos', {
    id: {
      type: 'uuid',
      primaryKey: true,
    },
    title: {
      type: 'text',
      notNull: true,
    },
    completed: {
      type: 'boolean',
      notNull: true,
      default: false,
    },
    created_at: {
      type: 'timestamptz',
      notNull: true,
      default: pgm.func('current_timestamp'),
    },
    updated_at: {
      type: 'timestamptz',
      notNull: true,
      default: pgm.func('current_timestamp'),
    },
  })

  pgm.createIndex('todos', 'completed', { name: 'idx_todos_completed' })
  pgm.createIndex('todos', 'updated_at', { name: 'idx_todos_updated_at' })
  pgm.createIndex('todos', 'title', { name: 'idx_todos_title' })
}

exports.down = (pgm) => {
  pgm.dropTable('todos')
}