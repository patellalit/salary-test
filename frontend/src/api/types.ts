export type Employee = {
  id: number
  full_name: string
  job_title: string
  country: string
  salary_cents: number
  email: string
  department: string | null
  department_id: number | null
  employment_type: string | null
  employment_type_id: number | null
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

export type JoinsTimeseriesPoint = {
  period: string
  hires: number
  avg_salary_cents: number | null
}

export type JoinsTimeseriesData = {
  granularity: string
  start_on: string
  end_on: string
  filters_applied: {
    country: string | null
    department_id: number | null
    employment_type_id: number | null
  }
  points: JoinsTimeseriesPoint[]
}

export type ApiErrors = Record<string, string[]>

export type EmployeeFilters = {
  country?: string
  job_title?: string
  department_id?: string
  employment_type_id?: string
  salary_cents_gte?: string
  salary_cents_lte?: string
  joined_on_after?: string
  joined_on_before?: string
}
