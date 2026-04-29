import type { CountryStats, TitleStats } from './types'
import { apiBaseUrl, parseJsonResponse } from './config'

export async function fetchCountryStats(country: string): Promise<{ data: CountryStats }> {
  const code = encodeURIComponent(country.trim().toUpperCase())
  const res = await fetch(`${apiBaseUrl()}/api/v1/stats/by_country/${code}`)
  if (!res.ok) throw new Error(`Stats request failed (${res.status})`)
  return parseJsonResponse<{ data: CountryStats }>(res)
}

export async function fetchTitleStats(country: string, jobTitle: string): Promise<{ data: TitleStats }> {
  const u = new URL(`${apiBaseUrl()}/api/v1/stats/by_title`)
  u.searchParams.set('country', country.trim().toUpperCase())
  u.searchParams.set('job_title', jobTitle.trim())
  const res = await fetch(u.toString())
  if (!res.ok) throw new Error(`Title stats failed (${res.status})`)
  return parseJsonResponse<{ data: TitleStats }>(res)
}
