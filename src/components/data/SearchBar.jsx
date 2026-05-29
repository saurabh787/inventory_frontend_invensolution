import { IconButton, InputAdornment, TextField } from '@mui/material'

function SearchBar({ label, value, placeholder, onChange }) {
  return (
    <TextField
      label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      variant="outlined"
      size="small"
      fullWidth
      InputProps={{
        endAdornment: value ? (
          <InputAdornment position="end">
            <IconButton aria-label="clear search" edge="end" onClick={() => onChange('')} size="small">
              ×
            </IconButton>
          </InputAdornment>
        ) : null,
      }}
    />
  )
}

export default SearchBar