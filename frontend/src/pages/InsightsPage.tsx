import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Divider,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { alpha } from '@mui/material/styles'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { clearAuth } from '../auth/storage'
import { fetchCountryStats, fetchTitleStats } from '../api/stats'
import type { CountryStats, TitleStats } from '../api/types'
import { formatUsdFromCents } from '../lib/money'
import { CountrySelect } from '../components/CountrySelect'

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, py: 0.75 }}>
      <Typography variant="body2" color="text.secondary" component="span">
        {label}
      </Typography>
      <Typography variant="body2" component="span" sx={{ fontWeight: 600, textAlign: 'right' }}>
        {value}
      </Typography>
    </Box>
  )
}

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
        clearAuth()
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
        clearAuth()
        navigate('/login', { replace: true })
        return
      }
      setError(e instanceof Error ? e.message : 'Failed')
    }
  }

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="subtitle2" gutterBottom>
          Analytics
        </Typography>
        <Typography variant="h5">Salary insights</Typography>
        <Typography variant="body2" color="text.secondary">
          Aggregate pay by country with percentiles, and averages by role.
        </Typography>
      </Box>

      {error ? (
        <Alert severity="error">
          {error}
        </Alert>
      ) : null}

      <PaperCard>
        <Stack spacing={2} sx={{ mb: 1, flexDirection: { xs: 'column', sm: 'row' }, flexWrap: 'wrap', alignItems: { sm: 'flex-end' } }}>
          <Box sx={{ minWidth: 280, flex: '1 1 260px' }}>
            <CountrySelect label="Country" value={country} onChange={setCountry} fullWidth />
          </Box>
          <Button variant="contained" onClick={() => void loadCountry()}>
            Load country stats
          </Button>
          <TextField label="Job title" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} sx={{ minWidth: 260, flex: 1 }} />
          <Button variant="outlined" color="secondary" onClick={() => void loadTitle()}>
            Average by title
          </Button>
        </Stack>
      </PaperCard>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2.5 }}>
        <InsightCard
          title="By country"
          subtitle={countryStats ? `${countryStats.country} · ${countryStats.count} people` : 'Load to see aggregates'}
        >
          {countryStats ? (
            <>
              <StatRow label="Min" value={countryStats.min_salary_cents != null ? formatUsdFromCents(countryStats.min_salary_cents) : '—'} />
              <StatRow label="Max" value={countryStats.max_salary_cents != null ? formatUsdFromCents(countryStats.max_salary_cents) : '—'} />
              <StatRow label="Average" value={countryStats.avg_salary_cents != null ? formatUsdFromCents(countryStats.avg_salary_cents) : '—'} />
              <Divider sx={{ my: 1 }} />
              <Typography variant="subtitle2" sx={{ mb: 1 }}>
                Percentiles
              </Typography>
              <StatRow label="p50" value={countryStats.p50_salary_cents != null ? formatUsdFromCents(countryStats.p50_salary_cents) : '—'} />
              <StatRow label="p75" value={countryStats.p75_salary_cents != null ? formatUsdFromCents(countryStats.p75_salary_cents) : '—'} />
              <StatRow label="p90" value={countryStats.p90_salary_cents != null ? formatUsdFromCents(countryStats.p90_salary_cents) : '—'} />
              {countryStats.spread_cents != null ? (
                <>
                  <Divider sx={{ my: 1 }} />
                  <StatRow label="Spread" value={formatUsdFromCents(countryStats.spread_cents)} />
                </>
              ) : null}
            </>
          ) : (
            <Typography color="text.secondary" variant="body2">
              Run a query to populate this card.
            </Typography>
          )}
        </InsightCard>

        <InsightCard
          title="By title in country"
          subtitle={
            titleStats ? `${titleStats.job_title} · ${titleStats.country}` : 'Match titles within the selected country'
          }
        >
          {titleStats ? (
            <>
              <StatRow label="Matching" value={String(titleStats.count)} />
              <StatRow
                label="Average"
                value={titleStats.avg_salary_cents != null ? formatUsdFromCents(titleStats.avg_salary_cents) : '—'}
              />
              <StatRow
                label="Range"
                value={
                  titleStats.min_salary_cents != null && titleStats.max_salary_cents != null
                    ? `${formatUsdFromCents(titleStats.min_salary_cents)} – ${formatUsdFromCents(titleStats.max_salary_cents)}`
                    : '—'
                }
              />
            </>
          ) : (
            <Typography color="text.secondary" variant="body2">
              Load average by title once country and role are set.
            </Typography>
          )}
        </InsightCard>
      </Box>
    </Stack>
  )
}

function PaperCard({ children }: { children: React.ReactNode }) {
  return (
    <Box
      sx={{
        p: 2.5,
        borderRadius: 2,
        border: (t) => `1px solid ${t.palette.divider}`,
        bgcolor: 'background.paper',
        boxShadow: (t) => `0 4px 24px ${alpha(t.palette.common.black, 0.04)}`,
      }}
    >
      {children}
    </Box>
  )
}

function InsightCard({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: React.ReactNode
}) {
  return (
    <Box sx={{ flex: '1 1 340px', minWidth: 300, maxWidth: 520 }}>
      <Card
        elevation={0}
        sx={{
          height: '100%',
          borderRadius: 2,
          border: (t) => `1px solid ${t.palette.divider}`,
          boxShadow: (t) => `0 8px 32px ${alpha(t.palette.common.black, 0.06)}`,
        }}
      >
        <CardHeader title={title} subheader={subtitle} titleTypographyProps={{ variant: 'h6' }} />
        <CardContent sx={{ pt: 0 }}>{children}</CardContent>
      </Card>
    </Box>
  )
}
