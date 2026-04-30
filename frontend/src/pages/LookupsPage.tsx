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
  TableRow,
  TextField,
  Typography,
} from '@mui/material'
import { alpha } from '@mui/material/styles'
import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  createDepartment,
  createEmploymentType,
  deleteDepartment,
  deleteEmploymentType,
  fetchDepartments,
  fetchEmploymentTypes,
  updateDepartment,
  updateEmploymentType,
  type LookupRow,
} from '../api/lookups'
import { clearAuth } from '../auth/storage'

function LookupSection({
  title,
  rows,
  loading,
  error,
  onAdd,
  onEdit,
  onDelete,
}: {
  title: string
  rows: LookupRow[]
  loading: boolean
  error: string | null
  onAdd: () => void
  onEdit: (row: LookupRow) => void
  onDelete: (row: LookupRow) => void
}) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        borderRadius: 2,
        border: (t) => `1px solid ${t.palette.divider}`,
        boxShadow: (t) => `0 4px 24px ${alpha(t.palette.common.black, 0.05)}`,
      }}
    >
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6">{title}</Typography>
        <Button variant="contained" size="small" onClick={onAdd}>
          Add
        </Button>
      </Stack>
      {error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : null}
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={2}>
                  <Typography color="text.secondary">Loading…</Typography>
                </TableCell>
              </TableRow>
            ) : null}
            {!loading &&
              rows.map((r) => (
                <TableRow key={r.id} hover>
                  <TableCell>{r.name}</TableCell>
                  <TableCell align="right">
                    <Button size="small" onClick={() => onEdit(r)}>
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
      </TableContainer>
    </Paper>
  )
}

export function LookupsPage() {
  const navigate = useNavigate()
  const [depts, setDepts] = useState<LookupRow[]>([])
  const [types, setTypes] = useState<LookupRow[]>([])
  const [loading, setLoading] = useState(true)
  const [errDept, setErrDept] = useState<string | null>(null)
  const [errType, setErrType] = useState<string | null>(null)

  const [dialog, setDialog] = useState<{ kind: 'dept' | 'type'; mode: 'create' | 'edit'; row: LookupRow | null } | null>(
    null,
  )
  const [name, setName] = useState('')
  const [dialogErr, setDialogErr] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setErrDept(null)
    setErrType(null)
    try {
      const [d, t] = await Promise.all([fetchDepartments(), fetchEmploymentTypes()])
      setDepts(d.data)
      setTypes(t.data)
    } catch (e) {
      if (e instanceof Error && e.message === 'Unauthorized') {
        clearAuth()
        navigate('/login', { replace: true })
        return
      }
      const msg = e instanceof Error ? e.message : 'Failed to load'
      setErrDept(msg)
      setErrType(msg)
    } finally {
      setLoading(false)
    }
  }, [navigate])

  useEffect(() => {
    void load()
  }, [load])

  function openCreate(kind: 'dept' | 'type') {
    setDialog({ kind, mode: 'create', row: null })
    setName('')
    setDialogErr(null)
  }

  function openEdit(kind: 'dept' | 'type', row: LookupRow) {
    setDialog({ kind, mode: 'edit', row })
    setName(row.name)
    setDialogErr(null)
  }

  async function saveDialog() {
    if (!dialog) return
    const n = name.trim()
    if (!n) {
      setDialogErr('Name is required')
      return
    }
    setDialogErr(null)
    try {
      if (dialog.kind === 'dept') {
        if (dialog.mode === 'create') {
          const res = await createDepartment(n)
          if ('errors' in res) {
            setDialogErr(Object.entries(res.errors).flatMap(([, v]) => v).join(', '))
            return
          }
        } else if (dialog.row) {
          const res = await updateDepartment(dialog.row.id, n)
          if ('errors' in res) {
            setDialogErr(Object.entries(res.errors).flatMap(([, v]) => v).join(', '))
            return
          }
        }
      } else if (dialog.kind === 'type') {
        if (dialog.mode === 'create') {
          const res = await createEmploymentType(n)
          if ('errors' in res) {
            setDialogErr(Object.entries(res.errors).flatMap(([, v]) => v).join(', '))
            return
          }
        } else if (dialog.row) {
          const res = await updateEmploymentType(dialog.row.id, n)
          if ('errors' in res) {
            setDialogErr(Object.entries(res.errors).flatMap(([, v]) => v).join(', '))
            return
          }
        }
      }
      setDialog(null)
      await load()
    } catch (e) {
      setDialogErr(e instanceof Error ? e.message : 'Save failed')
    }
  }

  async function onDelete(kind: 'dept' | 'type', row: LookupRow) {
    if (!window.confirm(`Delete “${row.name}”?`)) return
    try {
      if (kind === 'dept') await deleteDepartment(row.id)
      else await deleteEmploymentType(row.id)
      await load()
    } catch (e) {
      if (kind === 'dept') setErrDept(e instanceof Error ? e.message : 'Delete failed')
      else setErrType(e instanceof Error ? e.message : 'Delete failed')
    }
  }

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="subtitle2" gutterBottom>
          Administration
        </Typography>
        <Typography variant="h5">Departments & employment types</Typography>
        <Typography variant="body2" color="text.secondary">
          Manage values used in employee records and filters. You cannot delete a value that is still assigned to employees.
        </Typography>
      </Box>

      <LookupSection
        title="Departments"
        rows={depts}
        loading={loading}
        error={errDept}
        onAdd={() => openCreate('dept')}
        onEdit={(r) => openEdit('dept', r)}
        onDelete={(r) => void onDelete('dept', r)}
      />

      <LookupSection
        title="Employment types"
        rows={types}
        loading={loading}
        error={errType}
        onAdd={() => openCreate('type')}
        onEdit={(r) => openEdit('type', r)}
        onDelete={(r) => void onDelete('type', r)}
      />

      <Dialog open={!!dialog} onClose={() => setDialog(null)} fullWidth maxWidth="xs">
        <DialogTitle>
          {dialog?.kind === 'dept' ? 'Department' : 'Employment type'} — {dialog?.mode === 'create' ? 'New' : 'Edit'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            {dialogErr ? <Alert severity="error">{dialogErr}</Alert> : null}
            <TextField label="Name" value={name} onChange={(e) => setName(e.target.value)} fullWidth autoFocus />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialog(null)}>Cancel</Button>
          <Button variant="contained" onClick={() => void saveDialog()}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  )
}
