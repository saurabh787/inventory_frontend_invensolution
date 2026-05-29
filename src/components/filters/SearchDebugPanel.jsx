import { useEffect, useState } from 'react'
import { Alert, Box, Chip, Stack, Typography } from '@mui/material'
import { getSearchDebug } from '../../services/api'

function SearchDebugPanel({ filters }) {
  const [report, setReport] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    // Fetches the backend debug snapshot so the live search input and normalized query stay visible together.
    const loadDebugReport = async () => {
      try {
        const nextReport = await getSearchDebug(filters)
        if (active) {
          setReport(nextReport)
          setError('')
        }
      } catch (fetchError) {
        if (active) {
          setError(fetchError.response?.data?.message || fetchError.message || 'Unable to load search debug data.')
        }
      }
    }

    loadDebugReport()

    return () => {
      active = false
    }
  }, [filters])

  if (!import.meta.env.DEV) {
    return null
  }

  return (
    <Box
      sx={{
        border: '1px dashed rgba(15, 118, 110, 0.35)',
        borderRadius: 3,
        p: 2,
        backgroundColor: 'rgba(15, 118, 110, 0.04)',
      }}
    >
      <Stack spacing={1.5}>
        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
          Search Debug Panel
        </Typography>

        {error ? (
          <Alert severity="warning">{error}</Alert>
        ) : report ? (
          <Stack spacing={1}>
            <Typography variant="body2">Raw search: {report.rawSearch || '—'}</Typography>
            <Typography variant="body2">Normalized search: {report.normalizedSearch || '—'}</Typography>
            <Typography variant="body2">Cities: {(report.cities || []).join(', ') || '—'}</Typography>
            <Typography variant="body2">Claim types: {(report.claimTypes || []).join(', ') || '—'}</Typography>
            <Typography variant="body2">Date range: {(report.startDate || '—')} to {(report.endDate || '—')}</Typography>
            <Typography variant="body2">Tag: {report.tag || '—'}</Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap">
              {(report.searchableFields || []).map((field) => (
                <Chip key={field} label={field} size="small" variant="outlined" />
              ))}
            </Stack>
          </Stack>
        ) : (
          <Typography variant="body2" color="text.secondary">
            Loading search debug data...
          </Typography>
        )}
      </Stack>
    </Box>
  )
}

export default SearchDebugPanel
