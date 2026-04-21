import { useState } from 'react'
import {
  Alert,
  Box,
  Button,
  InputAdornment,
  Paper,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material'

interface AuthCardProps {
  mode: 'login' | 'register'
  email: string
  password: string
  displayName: string
  isSubmitting: boolean
  error: string | null
  onModeChange: (mode: 'login' | 'register') => void
  onEmailChange: (value: string) => void
  onPasswordChange: (value: string) => void
  onDisplayNameChange: (value: string) => void
  onSubmit: () => Promise<void>
  onUseDemoCredentials: () => void
}

export function AuthCard({
  mode,
  email,
  password,
  displayName,
  isSubmitting,
  error,
  onModeChange,
  onEmailChange,
  onPasswordChange,
  onDisplayNameChange,
  onSubmit,
  onUseDemoCredentials,
}: Readonly<AuthCardProps>) {
  const [showPassword, setShowPassword] = useState(false)
  const isLogin = mode === 'login'
  let submitLabel = 'Create account'

  if (isSubmitting) {
    submitLabel = 'Please wait...'
  } else if (isLogin) {
    submitLabel = 'Sign in'
  }

  function handleSubmit(event: { preventDefault: () => void }) {
    event.preventDefault()
    void onSubmit()
  }

  return (
    <Paper
      sx={{
        p: 4,
        width: 'min(520px, 100%)',
        borderRadius: '24px',
        display: 'grid',
        gap: 2,
        backgroundColor: 'rgba(255, 249, 240, 0.9)',
      }}
    >
      <Box>
        <Typography variant="h4">Welcome back</Typography>
        <Typography color="text.secondary">Authenticate to access your private todo dashboard.</Typography>
      </Box>

      <Tabs
        value={mode}
        onChange={(_event, value: 'login' | 'register') => {
          onModeChange(value)
        }}
      >
        <Tab value="login" label="Login" />
        <Tab value="register" label="Register" />
      </Tabs>

      {error ? <Alert severity="error">{error}</Alert> : null}

      <Box component="form" onSubmit={handleSubmit} sx={{ display: 'grid', gap: 2 }}>
        {isLogin ? null : (
          <TextField
            label="Display name (optional)"
            value={displayName}
            onChange={(event) => onDisplayNameChange(event.target.value)}
            autoComplete="name"
            fullWidth
          />
        )}

        <TextField
          label="Email"
          value={email}
          onChange={(event) => onEmailChange(event.target.value)}
          autoComplete="email"
          type="email"
          fullWidth
          required
        />

        <TextField
          label="Password"
          value={password}
          onChange={(event) => onPasswordChange(event.target.value)}
          autoComplete={isLogin ? 'current-password' : 'new-password'}
          type={showPassword ? 'text' : 'password'}
          fullWidth
          required
          slotProps={{
            htmlInput: {
              minLength: 8,
            },
            input: {
              endAdornment: (
                <InputAdornment position="end">
                  <Button
                    size="small"
                    onClick={() => {
                      setShowPassword((current) => !current)
                    }}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </Button>
                </InputAdornment>
              ),
            },
          }}
        />

        <Button type="submit" size="large" variant="contained" disabled={!email || !password || isSubmitting}>
          {submitLabel}
        </Button>
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
        <Typography variant="body2" color="text.secondary">
          {isLogin ? 'Need an account?' : 'Already have an account?'}
        </Typography>
        <Button
          size="small"
          variant="text"
          onClick={() => {
            onModeChange(isLogin ? 'register' : 'login')
          }}
          disabled={isSubmitting}
        >
          {isLogin ? 'Register now' : 'Back to login'}
        </Button>
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
        <Typography color="text.secondary" variant="body2">
          Demo: demo@example.com / password123
        </Typography>
        <Button
          size="small"
          variant="outlined"
          onClick={onUseDemoCredentials}
          disabled={isSubmitting}
        >
          Use demo account
        </Button>
      </Box>
    </Paper>
  )
}
