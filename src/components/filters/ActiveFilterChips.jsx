import { Box, Chip, Stack, Typography } from '@mui/material'

function ActiveFilterChips({ filters, onRemove }) {
  const chips = []

  if (filters.search?.trim()) {
    chips.push({ key: 'search', label: `Search: ${filters.search.trim()}` })
  }

  filters.cities?.forEach((city) => {
    chips.push({ key: `city:${city}`, label: city, group: 'cities', value: city })
  })

  filters.claimTypes?.forEach((claimType) => {
    chips.push({ key: `claim:${claimType}`, label: claimType, group: 'claimTypes', value: claimType })
  })

  if (filters.startDate) {
    chips.push({ key: 'startDate', label: `From: ${filters.startDate}` })
  }

  if (filters.endDate) {
    chips.push({ key: 'endDate', label: `To: ${filters.endDate}` })
  }

  if (filters.tag?.trim()) {
    chips.push({ key: 'tag', label: `Tag: ${filters.tag.trim()}` })
  }

  if (chips.length === 0) {
    return null
  }

  return (
    <Box>
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center">
        <Typography variant="body2" color="text.secondary" sx={{ mr: 0.5 }}>
          Active filters
        </Typography>
        {chips.map((chip) => (
          <Chip
            key={chip.key}
            label={chip.label}
            size="small"
            onDelete={onRemove ? () => onRemove(chip) : undefined}
            variant="outlined"
            sx={{ borderRadius: 999 }}
          />
        ))}
      </Stack>
    </Box>
  )
}

export default ActiveFilterChips