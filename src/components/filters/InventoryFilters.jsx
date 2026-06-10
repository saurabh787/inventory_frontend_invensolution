import React from 'react'
import { Box, TextField, MenuItem, Button, Select, FormControl, InputLabel } from '@mui/material'

export default function InventoryFilters({ config, filters, onChange }) {
  const handleReset = () => {
    Object.keys(config.defaultFilters || {}).forEach((key) => {
      onChange(key, config.defaultFilters[key])
    })
  }

  return (
    <Box 
      sx={{ 
        display: 'grid', 
        gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)', lg: 'repeat(6, 1fr)' }, 
        gap: 2,
        alignItems: 'end'
      }}
    >
      <FormControl size="small" fullWidth>
        <TextField
          size="small"
          label="Search Part / Serial"
          placeholder="Search..."
          value={filters.search || ''}
          onChange={(e) => onChange('search', e.target.value)}
        />
      </FormControl>

      <FormControl size="small" fullWidth>
        <InputLabel>Status</InputLabel>
        <Select
          label="Status"
          value={filters.status || ''}
          onChange={(e) => onChange('status', e.target.value)}
        >
          <MenuItem value="">All Statuses</MenuItem>
          <MenuItem value="AVAILABLE">Available</MenuItem>
          <MenuItem value="REMOVED_FROM_SERVICE">Removed</MenuItem>
          <MenuItem value="DISPATCHED">Dispatched</MenuItem>
        </Select>
      </FormControl>
      
      {/* We can add more specific filters for Total Stock here based on config.filters */}

      <Box sx={{ display: 'flex', gap: 1, gridColumn: { lg: 'span 4' }, justifyContent: 'flex-end' }}>
        <Button variant="outlined" color="inherit" onClick={handleReset} sx={{ height: 40 }}>
          Reset
        </Button>
        <Button variant="contained" color="primary" sx={{ height: 40 }}>
          Apply Filters
        </Button>
      </Box>
    </Box>
  )
}
