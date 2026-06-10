import { Box, TextField } from '@mui/material'
import MultiSelectFilter from '../filters/MultiSelectFilter'
import SearchBar from './SearchBar'

function TableFilters({ config, filters, filterOptions, onChange, hiddenFilterKeys = [] }) {
  const visibleFilters = config.filters.filter((filter) => !hiddenFilterKeys.includes(filter.key))

  const renderFilter = (filter) => {
    if (filter.type === 'search') {
      return (
        <SearchBar
          key={filter.key}
          label={filter.label}
          value={filters[filter.key] || ''}
          placeholder={filter.placeholder}
          onChange={(value) => onChange(filter.key, value)}
        />
      )
    }

    if (filter.type === 'multiselect') {
      return (
        <MultiSelectFilter
          key={filter.key}
          label={filter.label}
          options={filterOptions?.[filter.optionsKey] || []}
          value={filters[filter.key] || []}
          onChange={(value) => onChange(filter.key, value)}
          placeholder={filter.placeholder}
        />
      )
    }

    if (filter.type === 'number') {
      return (
        <TextField
          key={filter.key}
          label={filter.label}
          value={filters[filter.key] || ''}
          onChange={(event) => onChange(filter.key, event.target.value)}
          placeholder={filter.placeholder}
          type="number"
          variant="outlined"
          size="small"
          fullWidth
          InputLabelProps={{ shrink: true }}
        />
      )
    }

    if (filter.type === 'select') {
      return (
        <TextField
          select
          key={filter.key}
          label={filter.label}
          value={filters[filter.key] ?? ''}
          onChange={(event) => onChange(filter.key, event.target.value)}
          variant="outlined"
          size="small"
          fullWidth
          SelectProps={{ native: true }}
          InputLabelProps={{ shrink: true }}
        >
          {filter.options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </TextField>
      )
    }

    return (
      <TextField
        key={filter.key}
        label={filter.label}
        value={filters[filter.key] || ''}
        onChange={(event) => onChange(filter.key, event.target.value)}
        placeholder={filter.placeholder}
        type="date"
        variant="outlined"
        size="small"
        fullWidth
        InputLabelProps={{ shrink: true }}
      />
    )
  }

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))', xl: 'repeat(12, minmax(0, 1fr))' },
        gap: 2,
        alignItems: 'start',
      }}
    >
      {visibleFilters.map((filter) => {
        if (filter.type === 'search') {
          return <Box key={filter.key} sx={{ gridColumn: { xs: 'auto', xl: '1 / span 4' } }}>{renderFilter(filter)}</Box>
        }

        if (filter.type === 'multiselect') {
          return <Box key={filter.key} sx={{ gridColumn: { xs: 'auto', xl: 'span 2' } }}>{renderFilter(filter)}</Box>
        }

        return <Box key={filter.key} sx={{ gridColumn: { xs: 'auto', xl: 'span 1' } }}>{renderFilter(filter)}</Box>
      })}
    </Box>
  )
}

export default TableFilters