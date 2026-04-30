import type { CountryStats, JoinsTimeseriesData, TitleStats } from './types'
import { apiBaseUrl, parseJsonResponse } from './config'
import { apiFetch } from './http'

export async function fetchCountryStats(country: string): Promise<{ data: CountryStats }> {
  const code = encodeURIComponent(country.trim().toUpperCase())
  const res = await apiFetch(`${apiBaseUrl()}/api/v1/stats/by_country/${code}`, {
    headers: { Accept: 'application/json' },
  })
  if (res.status === 401) throw new Error('Unauthorized')
  if (!res.ok) throw new Error(`Stats request failed (${res.status})`)
  return parseJsonResponse<{ data: CountryStats }>(res)
}

export async function fetchTitleStats(country: string, jobTitle: string): Promise<{ data: TitleStats }> {
  const u = new URL(`${apiBaseUrl()}/api/v1/stats/by_title`)
  u.searchParams.set('country', country.trim().toUpperCase())
  u.searchParams.set('job_title', jobTitle.trim())
  const res = await apiFetch(u.toString(), { headers: { Accept: 'application/json' } })
  if (res.status === 401) throw new Error('Unauthorized')
  if (!res.ok) throw new Error(`Title stats failed (${res.status})`)
  return parseJsonResponse<{ data: TitleStats }>(res)
}

export type JoinsTimeseriesQuery = {
  startDate: string
  endDate: string
  country?: string
  departmentId?: string
  employmentTypeId?: string
}

export async function fetchJoinsTimeseries(q: JoinsTimeseriesQuery): Promise<{ data: JoinsTimeseriesData }> {
  const u = new URL(`${apiBaseUrl()}/api/v1/stats/joins_timeseries`)
  u.searchParams.set('start_date', q.startDate)
  u.searchParams.set('end_date', q.endDate)
  const c = q.country?.trim()
  if (c) u.searchParams.set('country', c.toUpperCase())
  const d = q.departmentId?.trim()
  if (d) u.searchParams.set('department_id', d)
  const e = q.employmentTypeId?.trim()
  if (e) u.searchParams.set('employment_type_id', e)
  const res = await apiFetch(u.toString(), { headers: { Accept: 'application/json' } })
  if (res.status === 401) throw new Error('Unauthorized')
  if (!res.ok) throw new Error(`Joins timeline failed (${res.status})`)
  return parseJsonResponse<{ data: JoinsTimeseriesData }>(res)
}
