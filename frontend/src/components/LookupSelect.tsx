import { Autocomplete, TextField } from '@mui/material'
import type { LookupRow } from '../api/lookups'

type Props = {
  label: string
  /** Selected id as string, or '' for none */
  value: string
  onChange: (id: string) => void
  options: LookupRow[]
  required?: boolean
  fullWidth?: boolean
}

export function LookupSelect({ label, value, onChange, options, required, fullWidth }: Props) {
  const selected = options.find((o) => String(o.id) === value) ?? null
  return (
    <Autocomplete
      options={options}
      getOptionLabel={(o) => o.name}
      isOptionEqualToValue={(a, b) => a.id === b.id}
      value={selected}
      onChange={(_, v) => onChange(v ? String(v.id) : '')}
      renderInput={(params) => <TextField {...params} label={label} required={required} fullWidth={fullWidth} />}
    />
  )
}
