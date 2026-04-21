exports.shorthands = undefined

const LEGACY_USER_ID = 'd8ccb2b8-19fc-4d08-8ab9-bbe9a9330ea6'

exports.up = (pgm) => {
  pgm.createTable('users', {
    id: {
      type: 'uuid',
      primaryKey: true,
    },
    email: {
      type: 'text',
      notNull: true,
      unique: true,
    },
    password_hash: {
      type: 'text',
      notNull: true,
    },
    display_name: {
      type: 'text',
      notNull: false,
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

  pgm.createTable('refresh_tokens', {
    id: {
      type: 'uuid',
      primaryKey: true,
    },
    user_id: {
      type: 'uuid',
      notNull: true,
      references: 'users(id)',
      onDelete: 'CASCADE',
    },
    token_hash: {
      type: 'text',
      notNull: true,
      unique: true,
    },
    expires_at: {
      type: 'timestamptz',
      notNull: true,
    },
    revoked_at: {
      type: 'timestamptz',
      notNull: false,
    },
    user_agent: {
      type: 'text',
      notNull: false,
    },
    ip_address: {
      type: 'text',
      notNull: false,
    },
    created_at: {
      type: 'timestamptz',
      notNull: true,
      default: pgm.func('current_timestamp'),
    },
  })

  pgm.createIndex('refresh_tokens', 'user_id', { name: 'idx_refresh_tokens_user_id' })
  pgm.createIndex('refresh_tokens', 'expires_at', { name: 'idx_refresh_tokens_expires_at' })
  pgm.createIndex('refresh_tokens', ['user_id', 'revoked_at'], {
    name: 'idx_refresh_tokens_user_id_revoked_at',
  })

  pgm.addColumns('todos', {
    user_id: {
      type: 'uuid',
      notNull: false,
    },
  })

  pgm.sql(`
    INSERT INTO users (id, email, password_hash, display_name, created_at, updated_at)
    VALUES (
      '${LEGACY_USER_ID}',
      'legacy@example.com',
      '$2b$12$2Imf8v0IwQfM4xIGY4wEeu0y7yVxjA26wQ13fGb5vgrY93fBNUAPu',
      'Legacy User',
      NOW(),
      NOW()
    )
    ON CONFLICT (email) DO NOTHING
  `)

  pgm.sql(`UPDATE todos SET user_id = '${LEGACY_USER_ID}' WHERE user_id IS NULL`)

  pgm.alterColumn('todos', 'user_id', {
    notNull: true,
  })

  pgm.addConstraint('todos', 'fk_todos_user_id', {
    foreignKeys: {
      columns: 'user_id',
      references: 'users(id)',
      onDelete: 'CASCADE',
    },
  })

  pgm.createIndex('todos', ['user_id', 'updated_at'], {
    name: 'idx_todos_user_updated_at',
  })
}

exports.down = (pgm) => {
  pgm.dropIndex('todos', ['user_id', 'updated_at'], {
    name: 'idx_todos_user_updated_at',
  })

  pgm.dropConstraint('todos', 'fk_todos_user_id')
  pgm.dropColumns('todos', ['user_id'])

  pgm.dropIndex('refresh_tokens', ['user_id', 'revoked_at'], {
    name: 'idx_refresh_tokens_user_id_revoked_at',
  })
  pgm.dropIndex('refresh_tokens', 'expires_at', { name: 'idx_refresh_tokens_expires_at' })
  pgm.dropIndex('refresh_tokens', 'user_id', { name: 'idx_refresh_tokens_user_id' })
  pgm.dropTable('refresh_tokens')
  pgm.dropTable('users')
}
