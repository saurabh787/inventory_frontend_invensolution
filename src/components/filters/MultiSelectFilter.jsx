import { Autocomplete, Checkbox, Chip, TextField } from '@mui/material'

function MultiSelectFilter({ label, options, value, onChange, placeholder = 'All' }) {
  const selectedValues = Array.isArray(value) ? value : []

  return (
    <Autocomplete
      multiple
      disableCloseOnSelect
      options={options}
      value={selectedValues}
      onChange={(_, nextValue) => onChange(nextValue)}
      size="small"
      limitTags={2}
      fullWidth
      sx={{
        '& .MuiOutlinedInput-root': {
          minHeight: 52,
          alignItems: 'flex-start',
          borderRadius: 3,
          backgroundColor: 'rgba(255, 255, 255, 0.82)',
        },
        '& .MuiAutocomplete-inputRoot': {
          paddingTop: '10px',
          paddingBottom: '8px',
        },
      }}
      renderOption={(props, option, { selected }) => (
        <li {...props} key={option}>
          <Checkbox checked={selected} sx={{ mr: 1 }} />
          {option}
        </li>
      )}
      renderTags={(tagValue, getTagProps) =>
        tagValue.map((option, index) => <Chip {...getTagProps({ index })} key={option} label={option} size="small" variant="outlined" sx={{ borderRadius: 2 }} />)
      }
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          placeholder={selectedValues.length ? '' : placeholder}
          variant="outlined"
          InputLabelProps={{ ...params.InputLabelProps, shrink: true }}
        />
      )}
    />
  )
}

export default MultiSelectFilter