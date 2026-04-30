export type Employee = {
  id: number
  full_name: string
  job_title: string
  country: string
  salary_cents: number
  email: string
  department: string | null
  employment_type: string | null
  joined_on: string | null
}

export type EmployeesListResponse = {
  data: Employee[]
  meta: { page: number; per_page: number; total_count: number }
}

export type CountryStats = {
  country: string
  count: number
  min_salary_cents: number | null
  max_salary_cents: number | null
  avg_salary_cents: number | null
  spread_cents?: number | null
  p50_salary_cents?: number | null
  p75_salary_cents?: number | null
  p90_salary_cents?: number | null
}

export type TitleStats = {
  country: string
  job_title: string
  count: number
  avg_salary_cents: number | null
  min_salary_cents: number | null
  max_salary_cents: number | null
}

export type ApiErrors = Record<string, string[]>

export type EmployeeFilters = {
  country?: string
  job_title?: string
  department?: string
  employment_type?: string
  salary_cents_gte?: string
  salary_cents_lte?: string
  joined_on_after?: string
  joined_on_before?: string
}
