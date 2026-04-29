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
import { createEmployee, deleteEmployee, fetchEmployees, updateEmployee, type EmployeePayload } from '../api/employees'
import type { Employee } from '../api/types'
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

export function EmployeesPage() {
  const [rows, setRows] = useState<Employee[]>([])
  const [page, setPage] = useState(0)
  const [perPage, setPerPage] = useState(25)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Employee | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetchEmployees(page + 1, perPage)
      setRows(res.data)
      setTotal(res.meta.total_count)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load')
    } finally {
      setLoading(false)
    }
  }, [page, perPage])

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
      setError(e instanceof Error ? e.message : 'Save failed')
    }
  }

  async function onDelete(row: Employee) {
    if (!window.confirm(`Delete ${row.full_name}?`)) return
    try {
      await deleteEmployee(row.id)
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Delete failed')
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
