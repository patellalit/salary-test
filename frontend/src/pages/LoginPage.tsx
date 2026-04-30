import { Alert, Box, Button, Container, Divider, Paper, Stack, TextField, Typography } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiBaseUrl } from '../api/config'
import { setTokens } from '../auth/storage'

export function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('hr@example.com')
  const [password, setPassword] = useState('password')
  const [error, setError] = useState<string | null>(null)

  async function submit() {
    setError(null)
    const res = await fetch(`${apiBaseUrl()}/api/v1/session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    let body: {
      data?: { access_token: string; refresh_token: string }
      errors?: { base?: string[] }
    }
    try {
      body = await res.json()
    } catch {
      setError('Unexpected response')
      return
    }
    if (!res.ok) {
      if (res.status === 429) {
        setError('Too many attempts. Wait a minute and try again.')
        return
      }
      setError(body.errors?.base?.join(', ') ?? 'Login failed')
      return
    }
    const d = body.data
    if (!d?.access_token || !d?.refresh_token) {
      setError('Invalid token response')
      return
    }
    setTokens(d.access_token, d.refresh_token)
    navigate('/', { replace: true })
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        px: 2,
        py: 4,
        background: (t) =>
          `radial-gradient(1200px circle at 10% 0%, ${alpha(t.palette.primary.light, 0.18)} 0%, transparent 50%), linear-gradient(180deg, ${t.palette.grey[50]} 0%, ${alpha(t.palette.primary.main, 0.06)} 100%)`,
      }}
    >
      <Container maxWidth="xs">
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, sm: 4 },
            borderRadius: 3,
            border: (t) => `1px solid ${t.palette.divider}`,
            boxShadow: (t) => `0 24px 48px ${alpha(t.palette.common.black, 0.06)}`,
          }}
        >
          <Typography variant="h5" sx={{ mb: 0.5, fontWeight: 700 }}>
            HR Salary
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Sign in with a seeded HR account (<code style={{ fontSize: '0.85em' }}>db:seed</code>)
          </Typography>
          <Divider sx={{ mb: 2 }} />
          {error ? (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          ) : null}
          <Stack spacing={2}>
            <TextField
              label="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              fullWidth
              autoComplete="username"
            />
            <TextField
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              fullWidth
              autoComplete="current-password"
            />
            <Button variant="contained" size="large" onClick={() => void submit()}>
              Continue
            </Button>
          </Stack>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>
            Demo passwords are in docs/development-setup.md — change before any real deploy.
          </Typography>
        </Paper>
      </Container>
    </Box>
  )
}
