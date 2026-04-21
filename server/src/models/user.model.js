const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PASSWORD_MIN_LENGTH = 8
const PASSWORD_MAX_LENGTH = 72
const NAME_MAX_LENGTH = 120

export function validateUserEmail(value) {
  if (typeof value !== 'string') {
    throw new TypeError('Email must be a string.')
  }

  const email = value.trim().toLowerCase()

  if (!email) {
    throw new TypeError('Email is required.')
  }

  if (!EMAIL_PATTERN.test(email)) {
    throw new TypeError('Email must be a valid address.')
  }

  return email
}

export function validateUserPassword(value) {
  if (typeof value !== 'string') {
    throw new TypeError('Password must be a string.')
  }

  if (value.length < PASSWORD_MIN_LENGTH) {
    throw new TypeError(`Password must be at least ${PASSWORD_MIN_LENGTH} characters.`)
  }

  if (value.length > PASSWORD_MAX_LENGTH) {
    throw new TypeError(`Password must be ${PASSWORD_MAX_LENGTH} characters or fewer.`)
  }

  return value
}

export function validateDisplayName(value) {
  if (value === undefined || value === null) {
    return null
  }

  if (typeof value !== 'string') {
    throw new TypeError('Display name must be a string.')
  }

  const name = value.trim()

  if (!name) {
    return null
  }

  if (name.length > NAME_MAX_LENGTH) {
    throw new TypeError(`Display name must be ${NAME_MAX_LENGTH} characters or fewer.`)
  }

  return name
}
