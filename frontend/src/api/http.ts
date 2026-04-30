import { apiBaseUrl } from './config'
import { getAccessToken, getRefreshToken, setTokens } from '../auth/storage'

async function authorizedFetch(input: string, init: RequestInit): Promise<Response> {
  const headers = new Headers(init.headers)
  const access = getAccessToken()
  if (access) headers.set('Authorization', `Bearer ${access}`)
  return fetch(input, { ...init, headers })
}

let refreshInFlight: Promise<boolean> | null = null

function refreshTokens(): Promise<boolean> {
  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      const rt = getRefreshToken()
      if (!rt) return false
      const res = await fetch(`${apiBaseUrl()}/api/v1/session/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ refresh_token: rt }),
      })
      if (res.status === 429) return false
      if (!res.ok) return false
      const parsed = (await res.json()) as {
        data?: { access_token: string; refresh_token: string }
      }
      const d = parsed.data
      if (!d?.access_token || !d?.refresh_token) return false
      setTokens(d.access_token, d.refresh_token)
      return true
    })().finally(() => {
      refreshInFlight = null
    })
  }
  return refreshInFlight
}

/** Adds Bearer access token and retries once after refresh on 401. */
export async function apiFetch(input: string, init: RequestInit = {}): Promise<Response> {
  let res = await authorizedFetch(input, init)
  if (res.status !== 401) return res
  if (!(await refreshTokens())) return res
  return authorizedFetch(input, init)
}
