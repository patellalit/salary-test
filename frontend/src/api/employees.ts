import type { ApiErrors, Employee, EmployeeFilters, EmployeesListResponse } from './types'
import { apiBaseUrl, parseJsonResponse } from './config'
import { apiFetch } from './http'

export type EmployeePayload = {
  full_name: string
  job_title: string
  country: string
  email: string
  salary_cents: number
  department_id?: number
  employment_type_id?: number
  joined_on?: string
}

function appendFilters(u: URL, filters: EmployeeFilters) {
  const entries: [string, string][] = [
    ['country', filters.country ?? ''],
    ['job_title', filters.job_title ?? ''],
    ['department_id', filters.department_id ?? ''],
    ['employment_type_id', filters.employment_type_id ?? ''],
    ['salary_cents_gte', filters.salary_cents_gte ?? ''],
    ['salary_cents_lte', filters.salary_cents_lte ?? ''],
    ['joined_on_after', filters.joined_on_after ?? ''],
    ['joined_on_before', filters.joined_on_before ?? ''],
  ]
  for (const [k, v] of entries) {
    if (v.trim()) u.searchParams.set(k, v.trim())
  }
}

export async function fetchEmployees(
  page: number,
  perPage: number,
  filters: EmployeeFilters = {},
): Promise<EmployeesListResponse> {
  const u = new URL(`${apiBaseUrl()}/api/v1/employees`)
  u.searchParams.set('page', String(page))
  u.searchParams.set('per_page', String(perPage))
  appendFilters(u, filters)
  const res = await apiFetch(u.toString(), { headers: { Accept: 'application/json' } })
  if (res.status === 401) throw new Error('Unauthorized')
  if (!res.ok) throw new Error(`Failed to load employees (${res.status})`)
  return parseJsonResponse<EmployeesListResponse>(res)
}

/** Download CSV using current filters (GET export). */
export async function downloadEmployeesCsv(filters: EmployeeFilters = {}): Promise<void> {
  const u = new URL(`${apiBaseUrl()}/api/v1/employees/export`)
  appendFilters(u, filters)
  const res = await apiFetch(u.toString())
  if (res.status === 401) throw new Error('Unauthorized')
  if (!res.ok) throw new Error(`Export failed (${res.status})`)
  const blob = await res.blob()
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'employees.csv'
  a.click()
  URL.revokeObjectURL(url)
}

export async function createEmployee(
  payload: EmployeePayload,
): Promise<{ data: Employee } | { errors: ApiErrors }> {
  const res = await apiFetch(`${apiBaseUrl()}/api/v1/employees`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  })
  if (res.status === 401) throw new Error('Unauthorized')
  const body = await parseJsonResponse<{ data?: Employee; errors?: ApiErrors }>(res)
  if (res.status === 422 && body.errors) return { errors: body.errors }
  if (!res.ok) throw new Error(`Create failed (${res.status})`)
  return { data: body.data! }
}

export async function updateEmployee(
  id: number,
  payload: Partial<EmployeePayload>,
): Promise<{ data: Employee } | { errors: ApiErrors }> {
  const res = await apiFetch(`${apiBaseUrl()}/api/v1/employees/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  })
  if (res.status === 401) throw new Error('Unauthorized')
  const body = await parseJsonResponse<{ data?: Employee; errors?: ApiErrors }>(res)
  if (res.status === 422 && body.errors) return { errors: body.errors }
  if (!res.ok) throw new Error(`Update failed (${res.status})`)
  return { data: body.data! }
}

export async function deleteEmployee(id: number): Promise<void> {
  const res = await apiFetch(`${apiBaseUrl()}/api/v1/employees/${id}`, { method: 'DELETE' })
  if (res.status === 401) throw new Error('Unauthorized')
  if (!res.ok && res.status !== 204) throw new Error(`Delete failed (${res.status})`)
}
