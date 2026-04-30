const ACCESS = 'salary_auth_access_token'
const REFRESH = 'salary_auth_refresh_token'

export function getAccessToken(): string | null {
  return localStorage.getItem(ACCESS)
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH)
}

/** Persist access + refresh pair from POST /session or /session/refresh. */
export function setTokens(access: string, refresh: string): void {
  localStorage.setItem(ACCESS, access)
  localStorage.setItem(REFRESH, refresh)
}

export function clearAuth(): void {
  localStorage.removeItem(ACCESS)
  localStorage.removeItem(REFRESH)
}
