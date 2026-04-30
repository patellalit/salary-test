import { AppBar, Button, Container, CssBaseline, Toolbar, Typography } from '@mui/material'
import { ThemeProvider, alpha } from '@mui/material/styles'
import { Link as RouterLink, Navigate, Route, Routes, useNavigate, useLocation } from 'react-router-dom'
import { clearAuth } from './auth/storage'
import { EmployeesPage } from './pages/EmployeesPage'
import { InsightsPage } from './pages/InsightsPage'
import { LookupsPage } from './pages/LookupsPage'
import { LoginPage } from './pages/LoginPage'
import { AdminRoute } from './routes/AdminRoute'
import { ProtectedRoute } from './routes/ProtectedRoute'
import { appTheme } from './theme'
import { isHrAdmin } from './lib/jwt'

function NavButton({ to, label }: { to: string; label: string }) {
  const { pathname } = useLocation()
  const active = pathname === to || (to !== '/' && pathname.startsWith(to))
  return (
    <Button
      component={RouterLink}
      to={to}
      color="inherit"
      sx={{
        fontWeight: active ? 700 : 500,
        borderRadius: 2,
        px: 2,
        py: 0.75,
        bgcolor: active ? alpha('#ffffff', 0.12) : 'transparent',
      }}
    >
      {label}
    </Button>
  )
}

function AppShell({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate()
  const showLookups = isHrAdmin()

  function logout() {
    clearAuth()
    navigate('/login', { replace: true })
  }

  return (
    <>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          backdropFilter: 'blur(12px)',
          background: `linear-gradient(135deg, ${appTheme.palette.primary.dark} 0%, ${appTheme.palette.primary.main} 55%, ${alpha(appTheme.palette.secondary.main, 0.85)} 100%)`,
          borderBottom: `1px solid ${alpha('#fff', 0.12)}`,
        }}
      >
        <Toolbar sx={{ maxWidth: 1280, width: '100%', mx: 'auto', px: { xs: 1, sm: 2 } }}>
          <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 700, letterSpacing: '-0.02em' }}>
            HR Salary
          </Typography>
          <NavButton to="/" label="Employees" />
          <NavButton to="/insights" label="Insights" />
          {showLookups ? <NavButton to="/lookups" label="Lists" /> : null}
          <Button
            variant="contained"
            color="secondary"
            onClick={logout}
            sx={{
              ml: 1,
              boxShadow: 'none',
              bgcolor: alpha('#ffffff', 0.95),
              color: appTheme.palette.primary.dark,
              '&:hover': { bgcolor: '#fff' },
            }}
          >
            Sign out
          </Button>
        </Toolbar>
      </AppBar>
      <Container maxWidth="lg" sx={{ py: { xs: 2, md: 3 }, px: { xs: 1.5, sm: 2 } }}>
        {children}
      </Container>
    </>
  )
}

export default function App() {
  return (
    <ThemeProvider theme={appTheme}>
      <CssBaseline />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AppShell>
                <EmployeesPage />
              </AppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/insights"
          element={
            <ProtectedRoute>
              <AppShell>
                <InsightsPage />
              </AppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/lookups"
          element={
            <ProtectedRoute>
              <AdminRoute>
                <AppShell>
                  <LookupsPage />
                </AppShell>
              </AdminRoute>
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ThemeProvider>
  )
}
