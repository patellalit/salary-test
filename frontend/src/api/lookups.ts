import type { ApiErrors } from './types'
import { apiBaseUrl, parseJsonResponse } from './config'
import { apiFetch } from './http'

export type LookupRow = {
  id: number
  name: string
  created_at: string
  updated_at: string
}

export async function fetchDepartments(): Promise<{ data: LookupRow[] }> {
  const res = await apiFetch(`${apiBaseUrl()}/api/v1/departments`, { headers: { Accept: 'application/json' } })
  if (res.status === 401) throw new Error('Unauthorized')
  if (!res.ok) throw new Error(`Failed to load departments (${res.status})`)
  return parseJsonResponse<{ data: LookupRow[] }>(res)
}

export async function fetchEmploymentTypes(): Promise<{ data: LookupRow[] }> {
  const res = await apiFetch(`${apiBaseUrl()}/api/v1/employment_types`, { headers: { Accept: 'application/json' } })
  if (res.status === 401) throw new Error('Unauthorized')
  if (!res.ok) throw new Error(`Failed to load employment types (${res.status})`)
  return parseJsonResponse<{ data: LookupRow[] }>(res)
}

export async function createDepartment(name: string): Promise<{ data: LookupRow } | { errors: ApiErrors }> {
  const res = await apiFetch(`${apiBaseUrl()}/api/v1/departments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ name }),
  })
  if (res.status === 401) throw new Error('Unauthorized')
  const body = await parseJsonResponse<{ data?: LookupRow; errors?: ApiErrors }>(res)
  if (res.status === 422 && body.errors) return { errors: body.errors }
  if (!res.ok) throw new Error(`Create failed (${res.status})`)
  return { data: body.data! }
}

export async function updateDepartment(id: number, name: string): Promise<{ data: LookupRow } | { errors: ApiErrors }> {
  const res = await apiFetch(`${apiBaseUrl()}/api/v1/departments/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ name }),
  })
  if (res.status === 401) throw new Error('Unauthorized')
  const body = await parseJsonResponse<{ data?: LookupRow; errors?: ApiErrors }>(res)
  if (res.status === 422 && body.errors) return { errors: body.errors }
  if (!res.ok) throw new Error(`Update failed (${res.status})`)
  return { data: body.data! }
}

export async function deleteDepartment(id: number): Promise<void> {
  const res = await apiFetch(`${apiBaseUrl()}/api/v1/departments/${id}`, { method: 'DELETE' })
  if (res.status === 401) throw new Error('Unauthorized')
  if (!res.ok && res.status !== 204) throw new Error(`Delete failed (${res.status})`)
}

export async function createEmploymentType(name: string): Promise<{ data: LookupRow } | { errors: ApiErrors }> {
  const res = await apiFetch(`${apiBaseUrl()}/api/v1/employment_types`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ name }),
  })
  if (res.status === 401) throw new Error('Unauthorized')
  const body = await parseJsonResponse<{ data?: LookupRow; errors?: ApiErrors }>(res)
  if (res.status === 422 && body.errors) return { errors: body.errors }
  if (!res.ok) throw new Error(`Create failed (${res.status})`)
  return { data: body.data! }
}

export async function updateEmploymentType(id: number, name: string): Promise<{ data: LookupRow } | { errors: ApiErrors }> {
  const res = await apiFetch(`${apiBaseUrl()}/api/v1/employment_types/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ name }),
  })
  if (res.status === 401) throw new Error('Unauthorized')
  const body = await parseJsonResponse<{ data?: LookupRow; errors?: ApiErrors }>(res)
  if (res.status === 422 && body.errors) return { errors: body.errors }
  if (!res.ok) throw new Error(`Update failed (${res.status})`)
  return { data: body.data! }
}

export async function deleteEmploymentType(id: number): Promise<void> {
  const res = await apiFetch(`${apiBaseUrl()}/api/v1/employment_types/${id}`, { method: 'DELETE' })
  if (res.status === 401) throw new Error('Unauthorized')
  if (!res.ok && res.status !== 204) throw new Error(`Delete failed (${res.status})`)
}
