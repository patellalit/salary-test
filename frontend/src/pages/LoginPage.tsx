import { Alert, Box, Button, Paper, Stack, TextField, Typography } from '@mui/material'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiBaseUrl } from '../api/config'
import { setToken } from '../auth/storage'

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
    const body = (await res.json()) as { data?: { token: string }; errors?: { base?: string[] } }
    if (!res.ok) {
      setError(body.errors?.base?.join(', ') ?? 'Login failed')
      return
    }
    if (!body.data?.token) {
      setError('No token in response')
      return
    }
    setToken(body.data.token)
    navigate('/', { replace: true })
  }

  return (
    <Box sx={{ maxWidth: 400, mx: 'auto', mt: 8 }}>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom>
          HR sign in
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Demo: hr@example.com / password (see README after db:seed)
        </Typography>
        {error ? (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        ) : null}
        <Stack spacing={2}>
          <TextField label="Email" value={email} onChange={(e) => setEmail(e.target.value)} fullWidth autoComplete="username" />
          <TextField
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            fullWidth
            autoComplete="current-password"
          />
          <Button variant="contained" onClick={() => void submit()}>
            Sign in
          </Button>
        </Stack>
      </Paper>
    </Box>
  )
}
