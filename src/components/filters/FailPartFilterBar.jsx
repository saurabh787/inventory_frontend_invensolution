import { useEffect, useState } from 'react'
import { Box, Button, IconButton, InputAdornment, Stack, TextField, Typography } from '@mui/material'
import { getFilterCities, getFilterClaimTypes } from '../../services/api'
import MultiSelectFilter from './MultiSelectFilter'

function FailPartFilterBar({ filters, onChange, onSearchChange, onDatePreset }) {
  const [cityOptions, setCityOptions] = useState([])
  const [claimOptions, setClaimOptions] = useState([])

  useEffect(() => {
    let active = true
    getFilterCities()
      .then((items) => {
        if (active) setCityOptions(items || [])
      })
      .catch(() => {})

    getFilterClaimTypes()
      .then((items) => {
        if (active) setClaimOptions(items || [])
      })
      .catch(() => {})

    return () => {
      active = false
    }
  }, [])

  const handleFieldChange = (field) => (eventOrValue) => {
    const nextValue = eventOrValue?.target ? eventOrValue.target.value : eventOrValue

    if (field === 'search') {
      onSearchChange(nextValue)
      return
    }

    onChange(field, nextValue)
  }

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: '1fr',
          md: 'repeat(2, minmax(0, 1fr))',
          xl: 'repeat(12, minmax(0, 1fr))',
        },
        gap: 2,
        alignItems: 'start',
      }}
    >
      <TextField
        label="Search"
        value={filters.search}
        onChange={handleFieldChange('search')}
        placeholder="JC number, vehicle number, or part number"
        variant="outlined"
        size="small"
        fullWidth
        InputProps={{
          endAdornment: filters.search ? (
            <InputAdornment position="end">
              <IconButton aria-label="clear search" edge="end" onClick={() => onSearchChange('')} size="small">
                <Typography component="span" variant="body2" sx={{ lineHeight: 1 }}>
                  ×
                </Typography>
              </IconButton>
            </InputAdornment>
          ) : null,
        }}
        sx={{ gridColumn: { xs: 'auto', md: '1 / span 2', xl: '1 / span 4' } }}
      />

      <Box sx={{ gridColumn: { xs: 'auto', xl: '5 / span 2' } }}>
        <MultiSelectFilter label="Cities" options={cityOptions} value={filters.cities || []} onChange={handleFieldChange('cities')} placeholder="All cities" />
      </Box>

      <Box sx={{ gridColumn: { xs: 'auto', xl: '7 / span 2' } }}>
        <MultiSelectFilter label="Claim Types" options={claimOptions} value={filters.claimTypes || []} onChange={handleFieldChange('claimTypes')} placeholder="All claim types" />
      </Box>

      <TextField
        label="Start Date"
        type="date"
        value={filters.startDate}
        onChange={handleFieldChange('startDate')}
        InputLabelProps={{ shrink: true }}
        variant="outlined"
        size="small"
        fullWidth
        sx={{ gridColumn: { xs: 'auto', xl: '9 / span 1' } }}
      />
      <TextField
        label="End Date"
        type="date"
        value={filters.endDate}
        onChange={handleFieldChange('endDate')}
        InputLabelProps={{ shrink: true }}
        variant="outlined"
        size="small"
        fullWidth
        sx={{ gridColumn: { xs: 'auto', xl: '10 / span 1' } }}
      />
      <TextField
        label="Tag"
        value={filters.tag}
        onChange={handleFieldChange('tag')}
        placeholder="Open, Closed, etc."
        variant="outlined"
        size="small"
        fullWidth
        sx={{ gridColumn: { xs: 'auto', xl: '11 / span 2' } }}
      />

      <Box sx={{ gridColumn: '1 / -1' }}>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <Button size="small" variant="outlined" onClick={() => onDatePreset('today')}>
            Today
          </Button>
          <Button size="small" variant="outlined" onClick={() => onDatePreset('yesterday')}>
            Yesterday
          </Button>
          <Button size="small" variant="outlined" onClick={() => onDatePreset('last7Days')}>
            Last 7 Days
          </Button>
          <Button size="small" variant="outlined" onClick={() => onDatePreset('last30Days')}>
            Last 30 Days
          </Button>
          <Button size="small" variant="outlined" onClick={() => onDatePreset('thisMonth')}>
            This Month
          </Button>
          <Button size="small" variant="outlined" onClick={() => onDatePreset('lastMonth')}>
            Last Month
          </Button>
          <Button size="small" variant="text" onClick={() => onDatePreset('clear')}>
            Clear date filter
          </Button>
        </Stack>
      </Box>
    </Box>
  )
}

export default FailPartFilterBar