export function apiBaseUrl(): string {
  const v = import.meta.env.VITE_API_BASE_URL
  if (typeof v === 'string' && v.length > 0) return v.replace(/\/$/, '')
  return 'http://localhost:3000'
}

export async function parseJsonResponse<T>(res: Response): Promise<T> {
  const text = await res.text()
  if (!text) {
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return undefined as T
  }
  return JSON.parse(text) as T
}
