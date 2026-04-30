import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { clearToken } from '../auth/storage'
import { fetchCountryStats, fetchTitleStats } from '../api/stats'
import type { CountryStats, TitleStats } from '../api/types'
import { formatUsdFromCents } from '../lib/money'

export function InsightsPage() {
  const navigate = useNavigate()
  const [country, setCountry] = useState('US')
  const [jobTitle, setJobTitle] = useState('Software Engineer')
  const [countryStats, setCountryStats] = useState<CountryStats | null>(null)
  const [titleStats, setTitleStats] = useState<TitleStats | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function loadCountry() {
    setError(null)
    try {
      const res = await fetchCountryStats(country)
      setCountryStats(res.data)
    } catch (e) {
      if (e instanceof Error && e.message === 'Unauthorized') {
        clearToken()
        navigate('/login', { replace: true })
        return
      }
      setError(e instanceof Error ? e.message : 'Failed')
    }
  }

  async function loadTitle() {
    setError(null)
    try {
      const res = await fetchTitleStats(country, jobTitle)
      setTitleStats(res.data)
    } catch (e) {
      if (e instanceof Error && e.message === 'Unauthorized') {
        clearToken()
        navigate('/login', { replace: true })
        return
      }
      setError(e instanceof Error ? e.message : 'Failed')
    }
  }

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h5" sx={{ mb: 2 }}>
        Salary insights
      </Typography>

      {error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : null}

      <Stack spacing={2} sx={{ mb: 3, flexDirection: { xs: 'column', sm: 'row' }, flexWrap: 'wrap' }}>
        <TextField
          label="Country (ISO-2)"
          value={country}
          onChange={(e) => setCountry(e.target.value.toUpperCase())}
          slotProps={{ htmlInput: { maxLength: 2 } }}
        />
        <Button variant="outlined" onClick={() => void loadCountry()}>
          Load country stats
        </Button>
        <TextField label="Job title" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} sx={{ minWidth: 240 }} />
        <Button variant="contained" onClick={() => void loadTitle()}>
          Avg by title in country
        </Button>
      </Stack>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
        <Box sx={{ flex: '1 1 320px', minWidth: 280 }}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                By country
              </Typography>
              {countryStats ? (
                <Stack spacing={1}>
                  <Typography>Country: {countryStats.country}</Typography>
                  <Typography>Headcount: {countryStats.count}</Typography>
                  <Typography>
                    Min:{' '}
                    {countryStats.min_salary_cents != null ? formatUsdFromCents(countryStats.min_salary_cents) : '—'}
                  </Typography>
                  <Typography>
                    Max:{' '}
                    {countryStats.max_salary_cents != null ? formatUsdFromCents(countryStats.max_salary_cents) : '—'}
                  </Typography>
                  <Typography>
                    Average:{' '}
                    {countryStats.avg_salary_cents != null ? formatUsdFromCents(countryStats.avg_salary_cents) : '—'}
                  </Typography>
                  <Typography>
                    p50:{' '}
                    {countryStats.p50_salary_cents != null ? formatUsdFromCents(countryStats.p50_salary_cents) : '—'}
                  </Typography>
                  <Typography>
                    p75:{' '}
                    {countryStats.p75_salary_cents != null ? formatUsdFromCents(countryStats.p75_salary_cents) : '—'}
                  </Typography>
                  <Typography>
                    p90:{' '}
                    {countryStats.p90_salary_cents != null ? formatUsdFromCents(countryStats.p90_salary_cents) : '—'}
                  </Typography>
                  {countryStats.spread_cents != null ? (
                    <Typography>Spread (max − min): {formatUsdFromCents(countryStats.spread_cents)}</Typography>
                  ) : null}
                </Stack>
              ) : (
                <Typography color="text.secondary">Load country stats to see aggregates.</Typography>
              )}
            </CardContent>
          </Card>
        </Box>
        <Box sx={{ flex: '1 1 320px', minWidth: 280 }}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                By job title in country
              </Typography>
              {titleStats ? (
                <Stack spacing={1}>
                  <Typography>
                    {titleStats.job_title} · {titleStats.country}
                  </Typography>
                  <Typography>Matching employees: {titleStats.count}</Typography>
                  <Typography>
                    Average:{' '}
                    {titleStats.avg_salary_cents != null ? formatUsdFromCents(titleStats.avg_salary_cents) : '—'}
                  </Typography>
                  <Typography>
                    Range:{' '}
                    {titleStats.min_salary_cents != null && titleStats.max_salary_cents != null
                      ? `${formatUsdFromCents(titleStats.min_salary_cents)} – ${formatUsdFromCents(titleStats.max_salary_cents)}`
                      : '—'}
                  </Typography>
                </Stack>
              ) : (
                <Typography color="text.secondary">Load title stats for this country and title.</Typography>
              )}
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Box>
  )
}
