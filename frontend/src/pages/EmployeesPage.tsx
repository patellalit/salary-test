import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
} from '@mui/material'
import { alpha } from '@mui/material/styles'
import { DatePicker } from '@mui/x-date-pickers'
import dayjs, { type Dayjs } from 'dayjs'
import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CountrySelect } from '../components/CountrySelect'
import { LookupSelect } from '../components/LookupSelect'
import {
  createEmployee,
  deleteEmployee,
  downloadEmployeesCsv,
  fetchEmployees,
  updateEmployee,
  type EmployeePayload,
} from '../api/employees'
import { fetchDepartments, fetchEmploymentTypes, type LookupRow } from '../api/lookups'
import type { Employee, EmployeeFilters } from '../api/types'
import { dollarsInputToCents, formatUsdFromCents } from '../lib/money'
import { isHrAdmin } from '../lib/jwt'
import { clearAuth } from '../auth/storage'

const emptyForm = {
  full_name: '',
  job_title: '',
  country: 'US',
  email: '',
  salary_dollars: '',
  department_id: '',
  employment_type_id: '',
  joined_on: null as Dayjs | null,
}

const emptyFilterDraft = {
  country: '',
  job_title: '',
  department_id: '',
  employment_type_id: '',
  salary_min_dollars: '',
  salary_max_dollars: '',
  joined_on_after: null as Dayjs | null,
  joined_on_before: null as Dayjs | null,
}

function draftToAppliedFilters(draft: typeof emptyFilterDraft): EmployeeFilters {
  const f: EmployeeFilters = {}
  const c = draft.country.trim().toUpperCase()
  if (c) f.country = c
  if (draft.job_title.trim()) f.job_title = draft.job_title.trim()
  if (draft.department_id.trim()) f.department_id = draft.department_id.trim()
  if (draft.employment_type_id.trim()) f.employment_type_id = draft.employment_type_id.trim()
  const minC = dollarsInputToCents(draft.salary_min_dollars)
  if (!Number.isNaN(minC) && minC > 0) f.salary_cents_gte = String(minC)
  const maxC = dollarsInputToCents(draft.salary_max_dollars)
  if (!Number.isNaN(maxC) && maxC > 0) f.salary_cents_lte = String(maxC)
  if (draft.joined_on_after) f.joined_on_after = draft.joined_on_after.format('YYYY-MM-DD')
  if (draft.joined_on_before) f.joined_on_before = draft.joined_on_before.format('YYYY-MM-DD')
  return f
}

export function EmployeesPage() {
  const navigate = useNavigate()
  const admin = isHrAdmin()
  const [depts, setDepts] = useState<LookupRow[]>([])
  const [empTypes, setEmpTypes] = useState<LookupRow[]>([])

  const [rows, setRows] = useState<Employee[]>([])
  const [page, setPage] = useState(0)
  const [perPage, setPerPage] = useState(25)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Employee | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [filterDraft, setFilterDraft] = useState(emptyFilterDraft)
  const [appliedFilters, setAppliedFilters] = useState<EmployeeFilters>({})

  useEffect(() => {
    void (async () => {
      try {
        const [d, t] = await Promise.all([fetchDepartments(), fetchEmploymentTypes()])
        setDepts(d.data)
        setEmpTypes(t.data)
      } catch {
        /* filters still work without lookups */
      }
    })()
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetchEmployees(page + 1, perPage, appliedFilters)
      setRows(res.data)
      setTotal(res.meta.total_count)
    } catch (e) {
      if (e instanceof Error && e.message === 'Unauthorized') {
        clearAuth()
        navigate('/login', { replace: true })
        return
      }
      setError(e instanceof Error ? e.message : 'Failed to load')
    } finally {
      setLoading(false)
    }
  }, [page, perPage, appliedFilters, navigate])

  useEffect(() => {
    void load()
  }, [load])

  function openCreate() {
    setEditing(null)
    setForm(emptyForm)
    setFormErrors({})
    setDialogOpen(true)
  }

  function openEdit(row: Employee) {
    setEditing(row)
    setForm({
      full_name: row.full_name,
      job_title: row.job_title,
      country: row.country,
      email: row.email,
      salary_dollars: (row.salary_cents / 100).toFixed(2),
      department_id: row.department_id != null ? String(row.department_id) : '',
      employment_type_id: row.employment_type_id != null ? String(row.employment_type_id) : '',
      joined_on: row.joined_on ? dayjs(row.joined_on) : null,
    })
    setFormErrors({})
    setDialogOpen(true)
  }

  function buildPayload(): EmployeePayload | null {
    const cents = dollarsInputToCents(form.salary_dollars)
    const next: EmployeePayload = {
      full_name: form.full_name.trim(),
      job_title: form.job_title.trim(),
      country: form.country.trim().toUpperCase(),
      email: form.email.trim(),
      salary_cents: cents,
    }
    if (form.department_id.trim()) next.department_id = Number.parseInt(form.department_id, 10)
    if (form.employment_type_id.trim()) next.employment_type_id = Number.parseInt(form.employment_type_id, 10)
    if (form.joined_on) next.joined_on = form.joined_on.format('YYYY-MM-DD')

    const fe: Record<string, string> = {}
    if (!next.full_name) fe.full_name = 'Required'
    if (!next.job_title) fe.job_title = 'Required'
    if (!next.country || next.country.length !== 2) fe.country = 'Pick a country (ISO-2)'
    if (!next.email) fe.email = 'Required'
    if (Number.isNaN(cents) || cents <= 0) fe.salary_dollars = 'Enter a positive salary (USD)'

    if (Object.keys(fe).length) {
      setFormErrors(fe)
      return null
    }
    return next
  }

  async function submit() {
    const payload = buildPayload()
    if (!payload) return

    try {
      if (editing) {
        const res = await updateEmployee(editing.id, payload)
        if ('errors' in res) {
          setFormErrors(
            Object.fromEntries(Object.entries(res.errors).map(([k, v]) => [k, v.join(', ')])),
          )
          return
        }
      } else {
        const res = await createEmployee(payload)
        if ('errors' in res) {
          setFormErrors(
            Object.fromEntries(Object.entries(res.errors).map(([k, v]) => [k, v.join(', ')])),
          )
          return
        }
      }
      setDialogOpen(false)
      await load()
    } catch (e) {
      if (e instanceof Error && e.message === 'Unauthorized') {
        clearAuth()
        navigate('/login', { replace: true })
        return
      }
      setError(e instanceof Error ? e.message : 'Save failed')
    }
  }

  async function onDelete(row: Employee) {
    if (!window.confirm(`Delete ${row.full_name}?`)) return
    try {
      await deleteEmployee(row.id)
      await load()
    } catch (e) {
      if (e instanceof Error && e.message === 'Unauthorized') {
        clearAuth()
        navigate('/login', { replace: true })
        return
      }
      setError(e instanceof Error ? e.message : 'Delete failed')
    }
  }

  function applyFilters() {
    setAppliedFilters(draftToAppliedFilters(filterDraft))
    setPage(0)
  }

  function clearFilters() {
    setFilterDraft(emptyFilterDraft)
    setAppliedFilters({})
    setPage(0)
  }

  async function onExportCsv() {
    setExporting(true)
    setError(null)
    try {
      await downloadEmployeesCsv(appliedFilters)
    } catch (e) {
      if (e instanceof Error && e.message === 'Unauthorized') {
        clearAuth()
        navigate('/login', { replace: true })
        return
      }
      setError(e instanceof Error ? e.message : 'Export failed')
    } finally {
      setExporting(false)
    }
  }

  return (
    <Stack spacing={3}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: { xs: 'stretch', sm: 'flex-start' },
          flexDirection: { xs: 'column', sm: 'row' },
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="subtitle2" gutterBottom>
            Directory
          </Typography>
          <Typography variant="h5" sx={{ mb: 0.5 }}>
            Employees
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Filter and export; add or edit if you have HR admin access.
          </Typography>
        </Box>
        {admin ? (
          <Button variant="contained" size="large" onClick={openCreate} sx={{ alignSelf: { xs: 'stretch', sm: 'flex-start' } }}>
            Add employee
          </Button>
        ) : null}
      </Box>

      {error ? (
        <Alert severity="error">
          {error}
        </Alert>
      ) : null}

      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          borderRadius: 2,
          border: (t) => `1px solid ${t.palette.divider}`,
          boxShadow: (t) => `0 4px 24px ${alpha(t.palette.common.black, 0.04)}`,
        }}
      >
        <Typography variant="subtitle2" gutterBottom>
          Filters
        </Typography>
        <Stack spacing={2} sx={{ flexDirection: { xs: 'column', md: 'row' }, flexWrap: 'wrap' }}>
          <Box sx={{ minWidth: 260, flex: '1 1 220px' }}>
            <CountrySelect
              label="Country"
              value={filterDraft.country}
              onChange={(code) => setFilterDraft((d) => ({ ...d, country: code }))}
              fullWidth
            />
          </Box>
          <TextField
            label="Job title contains"
            value={filterDraft.job_title}
            onChange={(e) => setFilterDraft((d) => ({ ...d, job_title: e.target.value }))}
            sx={{ minWidth: 180, flex: '1 1 180px' }}
          />
          <Box sx={{ minWidth: 220, flex: '1 1 200px' }}>
            <LookupSelect
              label="Department"
              value={filterDraft.department_id}
              onChange={(id) => setFilterDraft((d) => ({ ...d, department_id: id }))}
              options={depts}
              fullWidth
            />
          </Box>
          <Box sx={{ minWidth: 220, flex: '1 1 200px' }}>
            <LookupSelect
              label="Employment type"
              value={filterDraft.employment_type_id}
              onChange={(id) => setFilterDraft((d) => ({ ...d, employment_type_id: id }))}
              options={empTypes}
              fullWidth
            />
          </Box>
          <TextField
            label="Min salary (USD)"
            value={filterDraft.salary_min_dollars}
            onChange={(e) => setFilterDraft((d) => ({ ...d, salary_min_dollars: e.target.value }))}
            sx={{ minWidth: 140 }}
          />
          <TextField
            label="Max salary (USD)"
            value={filterDraft.salary_max_dollars}
            onChange={(e) => setFilterDraft((d) => ({ ...d, salary_max_dollars: e.target.value }))}
            sx={{ minWidth: 140 }}
          />
          <DatePicker
            label="Joined on or after"
            value={filterDraft.joined_on_after}
            onChange={(v) => setFilterDraft((d) => ({ ...d, joined_on_after: v }))}
            slotProps={{ textField: { sx: { minWidth: 170 } } }}
          />
          <DatePicker
            label="Joined on or before"
            value={filterDraft.joined_on_before}
            onChange={(v) => setFilterDraft((d) => ({ ...d, joined_on_before: v }))}
            slotProps={{ textField: { sx: { minWidth: 170 } } }}
          />
        </Stack>
        <Stack direction="row" spacing={1} sx={{ mt: 2, flexWrap: 'wrap' }}>
          <Button variant="contained" onClick={applyFilters}>
            Apply filters
          </Button>
          <Button variant="outlined" onClick={clearFilters}>
            Clear
          </Button>
          <Button variant="outlined" disabled={exporting} onClick={() => void onExportCsv()}>
            {exporting ? 'Exporting…' : 'Export CSV'}
          </Button>
        </Stack>
      </Paper>

      <Paper
        elevation={0}
        sx={{
          borderRadius: 2,
          border: (t) => `1px solid ${t.palette.divider}`,
          overflow: 'hidden',
          boxShadow: (t) => `0 4px 24px ${alpha(t.palette.common.black, 0.05)}`,
        }}
      >
        <TableContainer component={Box}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Title</TableCell>
                <TableCell>Country</TableCell>
                <TableCell>Department</TableCell>
                <TableCell>Type</TableCell>
                <TableCell align="right">Salary</TableCell>
                <TableCell>Email</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8}>
                    <Typography>Loading…</Typography>
                  </TableCell>
                </TableRow>
              ) : null}
              {!loading &&
                rows.map((r) => (
                  <TableRow key={r.id} hover>
                    <TableCell>{r.full_name}</TableCell>
                    <TableCell>{r.job_title}</TableCell>
                    <TableCell>{r.country}</TableCell>
                    <TableCell>{r.department ?? '—'}</TableCell>
                    <TableCell>{r.employment_type ?? '—'}</TableCell>
                    <TableCell align="right">{formatUsdFromCents(r.salary_cents)}</TableCell>
                    <TableCell>{r.email}</TableCell>
                    <TableCell align="right">
                      {admin ? (
                        <>
                          <Button size="small" onClick={() => openEdit(r)}>
                            Edit
                          </Button>
                          <Button size="small" color="error" onClick={() => void onDelete(r)}>
                            Delete
                          </Button>
                        </>
                      ) : (
                        <Typography variant="caption" color="text.secondary">
                          View only
                        </Typography>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
          <TablePagination
            component="div"
            count={total}
            page={page}
            onPageChange={(_, p) => setPage(p)}
            rowsPerPage={perPage}
            onRowsPerPageChange={(e) => {
              setPerPage(Number.parseInt(e.target.value, 10))
              setPage(0)
            }}
            rowsPerPageOptions={[10, 25, 50, 100]}
          />
        </TableContainer>
      </Paper>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{editing ? 'Edit employee' : 'New employee'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            {Object.keys(formErrors).length ? (
              <Alert severity="warning">
                {Object.entries(formErrors).map(([k, v]) => (
                  <div key={k}>
                    <strong>{k}</strong>: {v}
                  </div>
                ))}
              </Alert>
            ) : null}
            <TextField
              label="Full name"
              value={form.full_name}
              onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
              fullWidth
              required
            />
            <TextField
              label="Job title"
              value={form.job_title}
              onChange={(e) => setForm((f) => ({ ...f, job_title: e.target.value }))}
              fullWidth
              required
            />
            <CountrySelect label="Country" value={form.country} onChange={(code) => setForm((f) => ({ ...f, country: code }))} required fullWidth />
            <TextField
              label="Email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              fullWidth
              required
            />
            <TextField
              label="Salary (USD)"
              value={form.salary_dollars}
              onChange={(e) => setForm((f) => ({ ...f, salary_dollars: e.target.value }))}
              fullWidth
              required
            />
            <LookupSelect
              label="Department"
              value={form.department_id}
              onChange={(id) => setForm((f) => ({ ...f, department_id: id }))}
              options={depts}
              fullWidth
            />
            <LookupSelect
              label="Employment type"
              value={form.employment_type_id}
              onChange={(id) => setForm((f) => ({ ...f, employment_type_id: id }))}
              options={empTypes}
              fullWidth
            />
            <DatePicker
              label="Joined on"
              value={form.joined_on}
              onChange={(v) => setForm((f) => ({ ...f, joined_on: v }))}
              slotProps={{ textField: { fullWidth: true } }}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={() => void submit()}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  )
}
