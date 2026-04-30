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
import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { clearToken } from '../auth/storage'
import {
  createEmployee,
  deleteEmployee,
  downloadEmployeesCsv,
  fetchEmployees,
  updateEmployee,
  type EmployeePayload,
} from '../api/employees'
import type { Employee, EmployeeFilters } from '../api/types'
import { dollarsInputToCents, formatUsdFromCents } from '../lib/money'

const emptyForm = {
  full_name: '',
  job_title: '',
  country: '',
  email: '',
  salary_dollars: '',
  department: '',
  employment_type: '',
  joined_on: '',
}

const emptyFilterDraft = {
  country: '',
  job_title: '',
  department: '',
  employment_type: '',
  salary_min_dollars: '',
  salary_max_dollars: '',
  joined_on_after: '',
  joined_on_before: '',
}

function draftToAppliedFilters(draft: typeof emptyFilterDraft): EmployeeFilters {
  const f: EmployeeFilters = {}
  const c = draft.country.trim().toUpperCase()
  if (c) f.country = c
  if (draft.job_title.trim()) f.job_title = draft.job_title.trim()
  if (draft.department.trim()) f.department = draft.department.trim()
  if (draft.employment_type.trim()) f.employment_type = draft.employment_type.trim()
  const minC = dollarsInputToCents(draft.salary_min_dollars)
  if (!Number.isNaN(minC) && minC > 0) f.salary_cents_gte = String(minC)
  const maxC = dollarsInputToCents(draft.salary_max_dollars)
  if (!Number.isNaN(maxC) && maxC > 0) f.salary_cents_lte = String(maxC)
  if (draft.joined_on_after.trim()) f.joined_on_after = draft.joined_on_after.trim()
  if (draft.joined_on_before.trim()) f.joined_on_before = draft.joined_on_before.trim()
  return f
}

export function EmployeesPage() {
  const navigate = useNavigate()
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

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetchEmployees(page + 1, perPage, appliedFilters)
      setRows(res.data)
      setTotal(res.meta.total_count)
    } catch (e) {
      if (e instanceof Error && e.message === 'Unauthorized') {
        clearToken()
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
      department: row.department ?? '',
      employment_type: row.employment_type ?? '',
      joined_on: row.joined_on ?? '',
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
    if (form.department.trim()) next.department = form.department.trim()
    if (form.employment_type.trim()) next.employment_type = form.employment_type.trim()
    if (form.joined_on.trim()) next.joined_on = form.joined_on.trim()

    const fe: Record<string, string> = {}
    if (!next.full_name) fe.full_name = 'Required'
    if (!next.job_title) fe.job_title = 'Required'
    if (!next.country || next.country.length !== 2) fe.country = '2-letter ISO code'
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
        clearToken()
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
        clearToken()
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
        clearToken()
        navigate('/login', { replace: true })
        return
      }
      setError(e instanceof Error ? e.message : 'Export failed')
    } finally {
      setExporting(false)
    }
  }

  return (
    <Box sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h5">Employees</Typography>
        <Button variant="contained" onClick={openCreate}>
          Add employee
        </Button>
      </Box>

      {error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : null}

      <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
        <Typography variant="subtitle1" sx={{ mb: 1 }}>
          Filters
        </Typography>
        <Stack spacing={2} sx={{ flexDirection: { xs: 'column', md: 'row' }, flexWrap: 'wrap' }}>
          <TextField
            label="Country (ISO-2)"
            value={filterDraft.country}
            onChange={(e) => setFilterDraft((d) => ({ ...d, country: e.target.value }))}
            slotProps={{ htmlInput: { maxLength: 2 } }}
            sx={{ minWidth: 120 }}
          />
          <TextField
            label="Job title contains"
            value={filterDraft.job_title}
            onChange={(e) => setFilterDraft((d) => ({ ...d, job_title: e.target.value }))}
            sx={{ minWidth: 180 }}
          />
          <TextField
            label="Department"
            value={filterDraft.department}
            onChange={(e) => setFilterDraft((d) => ({ ...d, department: e.target.value }))}
            sx={{ minWidth: 140 }}
          />
          <TextField
            label="Employment type"
            value={filterDraft.employment_type}
            onChange={(e) => setFilterDraft((d) => ({ ...d, employment_type: e.target.value }))}
            sx={{ minWidth: 140 }}
          />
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
          <TextField
            label="Joined on or after"
            type="date"
            value={filterDraft.joined_on_after}
            onChange={(e) => setFilterDraft((d) => ({ ...d, joined_on_after: e.target.value }))}
            slotProps={{ inputLabel: { shrink: true } }}
            sx={{ minWidth: 160 }}
          />
          <TextField
            label="Joined on or before"
            type="date"
            value={filterDraft.joined_on_before}
            onChange={(e) => setFilterDraft((d) => ({ ...d, joined_on_before: e.target.value }))}
            slotProps={{ inputLabel: { shrink: true } }}
            sx={{ minWidth: 160 }}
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

      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Title</TableCell>
              <TableCell>Country</TableCell>
              <TableCell align="right">Salary</TableCell>
              <TableCell>Email</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6}>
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
                  <TableCell align="right">{formatUsdFromCents(r.salary_cents)}</TableCell>
                  <TableCell>{r.email}</TableCell>
                  <TableCell align="right">
                    <Button size="small" onClick={() => openEdit(r)}>
                      Edit
                    </Button>
                    <Button size="small" color="error" onClick={() => void onDelete(r)}>
                      Delete
                    </Button>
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
            <TextField
              label="Country (ISO-2)"
              value={form.country}
              onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))}
              slotProps={{ htmlInput: { maxLength: 2 } }}
              fullWidth
              required
            />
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
            <TextField
              label="Department"
              value={form.department}
              onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
              fullWidth
            />
            <TextField
              label="Employment type"
              value={form.employment_type}
              onChange={(e) => setForm((f) => ({ ...f, employment_type: e.target.value }))}
              fullWidth
            />
            <TextField
              label="Joined on (YYYY-MM-DD)"
              value={form.joined_on}
              onChange={(e) => setForm((f) => ({ ...f, joined_on: e.target.value }))}
              fullWidth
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
    </Box>
  )
}
