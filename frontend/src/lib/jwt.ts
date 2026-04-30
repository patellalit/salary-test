import { getAccessToken } from '../auth/storage'

/** Read JWT payload (client-side only; not verified). */
export function getJwtPayload(): Record<string, unknown> | null {
  const t = getAccessToken()
  if (!t) return null
  try {
    const body = t.split('.')[1]
    const json = atob(body.replace(/-/g, '+').replace(/_/g, '/'))
    return JSON.parse(json) as Record<string, unknown>
  } catch {
    return null
  }
}

export function getRoleFromAccessToken(): string | null {
  const p = getJwtPayload()
  const r = p?.role
  return typeof r === 'string' ? r : null
}

export function isHrAdmin(): boolean {
  return getRoleFromAccessToken() === 'hr_admin'
}
