import { AppBar, Box, Button, CssBaseline, Toolbar, Typography } from '@mui/material'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import { Link as RouterLink, Navigate, Route, Routes } from 'react-router-dom'
import { EmployeesPage } from './pages/EmployeesPage'
import { InsightsPage } from './pages/InsightsPage'

const theme = createTheme({
  palette: { mode: 'light' },
})

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppBar position="static" color="default" elevation={1}>
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            HR Salary tool
          </Typography>
          <Button component={RouterLink} to="/" color="inherit">
            Employees
          </Button>
          <Button component={RouterLink} to="/insights" color="inherit">
            Insights
          </Button>
        </Toolbar>
      </AppBar>
      <Box>
        <Routes>
          <Route path="/" element={<EmployeesPage />} />
          <Route path="/insights" element={<InsightsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Box>
    </ThemeProvider>
  )
}
