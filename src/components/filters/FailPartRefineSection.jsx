import { Box, Checkbox, FormControlLabel, MenuItem, Stack, TextField, Typography } from '@mui/material'
import MultiSelectFilter from './MultiSelectFilter'

function FailPartRefineSection({ filters, filterOptions, onChange, hiddenFilterKeys = [] }) {
  const cityOptions = filterOptions?.cities || []
  const claimOptions = filterOptions?.claimTypes || []

  const selectedCities = filters.cities || []

  const handleToggleCity = (city) => {
    const nextCities = selectedCities.includes(city)
      ? selectedCities.filter((c) => c !== city)
      : [...selectedCities, city]
    onChange('cities', nextCities)
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Cities Option (Inline Checkboxes) */}
      {!hiddenFilterKeys.includes('cities') && (
        <Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.secondary', mb: 1 }}>
            Cities
          </Typography>
          <Stack direction="row" spacing={3} flexWrap="wrap" useFlexGap>
            {cityOptions.length === 0 ? (
              <Typography variant="body2" color="text.secondary">No cities available</Typography>
            ) : (
              cityOptions.map((city) => (
                <FormControlLabel
                  key={city}
                  control={
                    <Checkbox
                      checked={selectedCities.includes(city)}
                      onChange={() => handleToggleCity(city)}
                      color="primary"
                      size="small"
                    />
                  }
                  label={city}
                  sx={{
                    '& .MuiTypography-root': {
                      fontSize: '0.875rem',
                      color: 'text.primary',
                      fontWeight: 500,
                    },
                  }}
                />
              ))
            )}
          </Stack>
        </Box>
      )}

      {/* Grid of other filters */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' },
          gap: 2.5,
          alignItems: 'start',
        }}
      >
        <Box>
          <MultiSelectFilter
            label="Claim Types"
            options={claimOptions}
            value={filters.claimTypes || []}
            onChange={(val) => onChange('claimTypes', val)}
            placeholder="All claim types"
          />
        </Box>

        <TextField
          select
          label="Record Status"
          value={filters.validRecord ?? ''}
          onChange={(e) => onChange('validRecord', e.target.value)}
          variant="outlined"
          size="small"
          fullWidth
          InputLabelProps={{ shrink: true }}
          sx={{
            '& .MuiOutlinedInput-root': {
              minHeight: 52,
              borderRadius: 3,
              backgroundColor: 'rgba(255, 255, 255, 0.82)',
            },
          }}
        >
          <MenuItem value="">All Records</MenuItem>
          <MenuItem value="true">Valid</MenuItem>
          <MenuItem value="false">Invalid</MenuItem>
        </TextField>

        <TextField
          label="Start Date"
          type="date"
          value={filters.startDate || ''}
          onChange={(e) => onChange('startDate', e.target.value)}
          InputLabelProps={{ shrink: true }}
          variant="outlined"
          size="small"
          fullWidth
          sx={{
            '& .MuiOutlinedInput-root': {
              minHeight: 52,
              borderRadius: 3,
              backgroundColor: 'rgba(255, 255, 255, 0.82)',
            },
          }}
        />

        <TextField
          label="End Date"
          type="date"
          value={filters.endDate || ''}
          onChange={(e) => onChange('endDate', e.target.value)}
          InputLabelProps={{ shrink: true }}
          variant="outlined"
          size="small"
          fullWidth
          sx={{
            '& .MuiOutlinedInput-root': {
              minHeight: 52,
              borderRadius: 3,
              backgroundColor: 'rgba(255, 255, 255, 0.82)',
            },
          }}
        />

        <TextField
          label="Tag"
          placeholder="Open, Closed, etc."
          value={filters.tag || ''}
          onChange={(e) => onChange('tag', e.target.value)}
          variant="outlined"
          size="small"
          fullWidth
          sx={{
            gridColumn: { xs: 'auto', md: 'span 2', lg: 'span 1' },
            '& .MuiOutlinedInput-root': {
              minHeight: 52,
              borderRadius: 3,
              backgroundColor: 'rgba(255, 255, 255, 0.82)',
            },
          }}
        />
      </Box>
    </Box>
  )
}

export default FailPartRefineSection
