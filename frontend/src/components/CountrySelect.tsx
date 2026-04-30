import { Autocomplete, TextField } from '@mui/material'
import type { TextFieldProps } from '@mui/material'
import { getCountryOptions, type CountryOption } from '../lib/isoCountries'

const OPTIONS = getCountryOptions()

type Props = {
  label: string
  value: string
  onChange: (iso2: string) => void
} & Pick<TextFieldProps, 'required' | 'fullWidth' | 'size' | 'sx'>

export function CountrySelect({ label, value, onChange, required, fullWidth, size, sx }: Props) {
  const selected: CountryOption | null = OPTIONS.find((o) => o.code === value) ?? null
  return (
    <Autocomplete
      options={OPTIONS}
      getOptionLabel={(o) => o.label}
      isOptionEqualToValue={(a, b) => a.code === b.code}
      value={selected}
      onChange={(_, v) => onChange(v?.code ?? '')}
      renderInput={(params) => <TextField {...params} label={label} required={required} fullWidth={fullWidth} size={size} sx={sx} />}
    />
  )
}
