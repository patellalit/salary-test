import type { ApiErrors, Employee, EmployeesListResponse } from './types'
import { apiBaseUrl, parseJsonResponse } from './config'

export type EmployeePayload = {
  full_name: string
  job_title: string
  country: string
  email: string
  salary_cents: number
  department?: string
  employment_type?: string
  joined_on?: string
}

export async function fetchEmployees(page: number, perPage: number): Promise<EmployeesListResponse> {
  const u = new URL(`${apiBaseUrl()}/api/v1/employees`)
  u.searchParams.set('page', String(page))
  u.searchParams.set('per_page', String(perPage))
  const res = await fetch(u.toString())
  if (!res.ok) throw new Error(`Failed to load employees (${res.status})`)
  return parseJsonResponse<EmployeesListResponse>(res)
}

export async function createEmployee(
  payload: EmployeePayload,
): Promise<{ data: Employee } | { errors: ApiErrors }> {
  const res = await fetch(`${apiBaseUrl()}/api/v1/employees`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  })
  const body = await parseJsonResponse<{ data?: Employee; errors?: ApiErrors }>(res)
  if (res.status === 422 && body.errors) return { errors: body.errors }
  if (!res.ok) throw new Error(`Create failed (${res.status})`)
  return { data: body.data! }
}

export async function updateEmployee(
  id: number,
  payload: Partial<EmployeePayload>,
): Promise<{ data: Employee } | { errors: ApiErrors }> {
  const res = await fetch(`${apiBaseUrl()}/api/v1/employees/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  })
  const body = await parseJsonResponse<{ data?: Employee; errors?: ApiErrors }>(res)
  if (res.status === 422 && body.errors) return { errors: body.errors }
  if (!res.ok) throw new Error(`Update failed (${res.status})`)
  return { data: body.data! }
}

export async function deleteEmployee(id: number): Promise<void> {
  const res = await fetch(`${apiBaseUrl()}/api/v1/employees/${id}`, { method: 'DELETE' })
  if (!res.ok && res.status !== 204) throw new Error(`Delete failed (${res.status})`)
}
