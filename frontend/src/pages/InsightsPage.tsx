import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Chip,
  Divider,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { alpha, useTheme } from '@mui/material/styles'
import { DatePicker } from '@mui/x-date-pickers'
import dayjs, { type Dayjs } from 'dayjs'
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useNavigate } from 'react-router-dom'
import { fetchCountryStats, fetchJoinsTimeseries, fetchTitleStats } from '../api/stats'
import { fetchDepartments, fetchEmploymentTypes, type LookupRow } from '../api/lookups'
import type { CountryStats, JoinsTimeseriesData, TitleStats } from '../api/types'
import { clearAuth } from '../auth/storage'
import { CountrySelect } from '../components/CountrySelect'
import { LookupSelect } from '../components/LookupSelect'
import { formatUsdFromCents } from '../lib/money'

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
  const theme = useTheme()
  const navigate = useNavigate()
  const handleAuthError = useCallback(() => {
    clearAuth()
    navigate('/login', { replace: true })
  }, [navigate])

  const [country, setCountry] = useState('US')
  const [jobTitle, setJobTitle] = useState('Software Engineer')
  const [countryStats, setCountryStats] = useState<CountryStats | null>(null)
  const [titleStats, setTitleStats] = useState<TitleStats | null>(null)
  const [error, setError] = useState<string | null>(null)

  const [reportStart, setReportStart] = useState<Dayjs | null>(() => dayjs().subtract(24, 'month').startOf('month'))
  const [reportEnd, setReportEnd] = useState<Dayjs | null>(() => dayjs().endOf('month'))
  const [reportCountry, setReportCountry] = useState('')
  const [reportDeptId, setReportDeptId] = useState('')
  const [reportEtId, setReportEtId] = useState('')
  const [deptRows, setDeptRows] = useState<LookupRow[]>([])
  const [etRows, setEtRows] = useState<LookupRow[]>([])
  const [timeline, setTimeline] = useState<JoinsTimeseriesData | null>(null)
  const [timelineLoading, setTimelineLoading] = useState(false)
  const [timelineError, setTimelineError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const [d, e] = await Promise.all([fetchDepartments(), fetchEmploymentTypes()])
        if (cancelled) return
        setDeptRows(d.data)
        setEtRows(e.data)
      } catch (e) {
        if (!cancelled && e instanceof Error && e.message === 'Unauthorized') handleAuthError()
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [handleAuthError])

  const loadTimeline = useCallback(async () => {
    if (!reportStart || !reportEnd) {
      setTimelineError('Pick a valid date range')
      return
    }
    const startIso = reportStart.format('YYYY-MM-DD')
    const endIso = reportEnd.format('YYYY-MM-DD')
    if (reportEnd.isBefore(reportStart, 'day')) {
      setTimelineError('End date must be on or after start date')
      return
    }

    setTimelineError(null)
    setTimelineLoading(true)
    try {
      const res = await fetchJoinsTimeseries({
        startDate: startIso,
        endDate: endIso,
        country: reportCountry.trim() || undefined,
        departmentId: reportDeptId.trim() || undefined,
        employmentTypeId: reportEtId.trim() || undefined,
      })
      setTimeline(res.data)
    } catch (e) {
      if (e instanceof Error && e.message === 'Unauthorized') {
        handleAuthError()
        return
      }
      setTimeline(null)
      setTimelineError(e instanceof Error ? e.message : 'Failed to load timeline')
    } finally {
      setTimelineLoading(false)
    }
  }, [
    reportStart,
    reportEnd,
    reportCountry,
    reportDeptId,
    reportEtId,
    handleAuthError,
  ])

  useEffect(() => {
    void loadTimeline()
  }, [loadTimeline])

  const chartRows = useMemo(() => {
    if (!timeline?.points.length) return []
    return timeline.points.map((p) => ({
      ...p,
      monthLabel: dayjs(`${p.period}-01`).format('MMM yyyy'),
      avgSalaryUsd: p.avg_salary_cents != null ? p.avg_salary_cents / 100 : null,
    }))
  }, [timeline])

  const totalHiresInRange = useMemo(
    () => chartRows.reduce((acc, r) => acc + r.hires, 0),
    [chartRows],
  )

  async function loadCountry() {
    setError(null)
    try {
      const res = await fetchCountryStats(country)
      setCountryStats(res.data)
    } catch (e) {
      if (e instanceof Error && e.message === 'Unauthorized') {
        handleAuthError()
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
        handleAuthError()
        return
      }
      setError(e instanceof Error ? e.message : 'Failed')
    }
  }

  const barFill = alpha(theme.palette.primary.main, 0.65)
  const lineColor = theme.palette.secondary.main

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="subtitle2" gutterBottom>
          Analytics
        </Typography>
        <Typography variant="h5">Salary insights</Typography>
        <Typography variant="body2" color="text.secondary">
          Hiring history and pay mix by month, plus on-demand snapshots by country and role.
        </Typography>
      </Box>

      {error ? (
        <Alert severity="error">
          {error}
        </Alert>
      ) : null}

      <PaperCard>
        <Typography variant="h6" sx={{ mb: 0.5 }}>
          Report dashboard
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Monthly hires (by join date) and average salary for those hires. Filters apply to the charts only.
        </Typography>

        <Stack spacing={2} sx={{ mb: 2, flexDirection: { xs: 'column', md: 'row' }, flexWrap: 'wrap', alignItems: { md: 'flex-start' } }}>
          <DatePicker
            label="From"
            value={reportStart}
            onChange={setReportStart}
            maxDate={dayjs()}
            slotProps={{ textField: { size: 'small', sx: { minWidth: 160 } } }}
          />
          <DatePicker
            label="To"
            value={reportEnd}
            onChange={setReportEnd}
            maxDate={dayjs()}
            slotProps={{ textField: { size: 'small', sx: { minWidth: 160 } } }}
          />
          <Box sx={{ minWidth: 240, flex: '1 1 200px' }}>
            <CountrySelect label="Country (optional)" value={reportCountry} onChange={setReportCountry} fullWidth size="small" />
          </Box>
          <Box sx={{ minWidth: 200, flex: '1 1 180px' }}>
            <LookupSelect
              label="Department (optional)"
              value={reportDeptId}
              onChange={setReportDeptId}
              options={deptRows}
              fullWidth
            />
          </Box>
          <Box sx={{ minWidth: 200, flex: '1 1 180px' }}>
            <LookupSelect
              label="Employment type (optional)"
              value={reportEtId}
              onChange={setReportEtId}
              options={etRows}
              fullWidth
            />
          </Box>
          <Button variant="contained" onClick={() => void loadTimeline()} disabled={timelineLoading} sx={{ alignSelf: { md: 'center' } }}>
            Refresh report
          </Button>
        </Stack>

        {timelineError ? <Alert severity="warning" sx={{ mb: 2 }}>{timelineError}</Alert> : null}

        {timeline && !timelineError ? (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
            <Chip size="small" variant="outlined" label={`${totalHiresInRange} hires in range`} />
            <Chip size="small" variant="outlined" label={`${timeline.start_on} → ${timeline.end_on}`} />
          </Box>
        ) : null}

        <Box sx={{ width: '100%', height: 340, minHeight: 280 }}>
          {timelineLoading ? (
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
              <Typography color="text.secondary">Loading chart…</Typography>
            </Box>
          ) : chartRows.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartRows} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={alpha(theme.palette.divider, 0.9)} />
                <XAxis dataKey="monthLabel" tick={{ fontSize: 11 }} interval="preserveStartEnd" />
                <YAxis
                  yAxisId="l"
                  allowDecimals={false}
                  tick={{ fontSize: 11 }}
                  label={{ value: 'Hires', angle: -90, position: 'insideLeft', style: { fontSize: 11 } }}
                />
                <YAxis
                  yAxisId="r"
                  orientation="right"
                  tick={{ fontSize: 11 }}
                  tickFormatter={(v: number) => `$${Math.round(v / 1000)}k`}
                  label={{ value: 'Avg salary', angle: 90, position: 'insideRight', style: { fontSize: 11 } }}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null
                    const row = payload[0].payload as {
                      monthLabel: string
                      hires: number
                      avg_salary_cents: number | null
                    }
                    return (
                      <Box
                        sx={{
                          bgcolor: 'background.paper',
                          border: (t) => `1px solid ${t.palette.divider}`,
                          borderRadius: 1,
                          px: 1.5,
                          py: 1,
                          boxShadow: 2,
                        }}
                      >
                        <Typography variant="caption" sx={{ fontWeight: 600 }}>
                          {row.monthLabel}
                        </Typography>
                        <Typography variant="body2">Hires: {row.hires}</Typography>
                        <Typography variant="body2">
                          Avg salary:{' '}
                          {row.avg_salary_cents != null ? formatUsdFromCents(row.avg_salary_cents) : '—'}
                        </Typography>
                      </Box>
                    )
                  }}
                />
                <Legend />
                <Bar yAxisId="l" dataKey="hires" name="Hires" fill={barFill} radius={[4, 4, 0, 0]} />
                <Line
                  yAxisId="r"
                  type="monotone"
                  dataKey="avgSalaryUsd"
                  name="Avg salary (USD)"
                  stroke={lineColor}
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  connectNulls
                />
              </ComposedChart>
            </ResponsiveContainer>
          ) : (
            !timelineLoading && (
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                <Typography color="text.secondary">
                  No data for this range. Try widening dates or clearing filters (employees need a join date).
                </Typography>
              </Box>
            )
          )}
        </Box>
      </PaperCard>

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
