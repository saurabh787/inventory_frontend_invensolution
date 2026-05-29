import { useEffect, useMemo, useState } from 'react'
import { Alert, Box, Button, Chip, CircularProgress, Stack, Typography } from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import SectionCard from '../components/SectionCard'
import { getUploadBatches } from '../services/api'

const statusColorMap = {
  COMPLETED: 'success',
  PROCESSING: 'warning',
  FAILED: 'error',
}

function formatDateTime(value) {
  if (!value) {
    return '—'
  }

  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

function UploadHistoryPage() {
  const [rows, setRows] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    const loadBatches = async () => {
      try {
        setIsLoading(true)
        setError('')
        const data = await getUploadBatches()

        if (isMounted) {
          setRows(Array.isArray(data) ? data : [])
        }
      } catch (fetchError) {
        if (isMounted) {
          setError(fetchError.response?.data?.message || fetchError.message || 'Could not load upload history.')
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    loadBatches()

    return () => {
      isMounted = false
    }
  }, [])

  const columns = useMemo(
    () => [
      { field: 'id', headerName: 'Batch ID', width: 100 },
      { field: 'fileName', headerName: 'File Name', flex: 1.2, minWidth: 220 },
      { field: 'uploadType', headerName: 'Type', width: 150 },
      {
        field: 'uploadedAt',
        headerName: 'Uploaded At',
        flex: 1,
        minWidth: 180,
        valueGetter: (_, row) => formatDateTime(row.uploadedAt),
      },
      { field: 'uploadedBy', headerName: 'Uploaded By', flex: 0.8, minWidth: 150 },
      { field: 'totalRows', headerName: 'Total', width: 90 },
      { field: 'successRows', headerName: 'Success', width: 100 },
      { field: 'failedRows', headerName: 'Failed', width: 90 },
      {
        field: 'status',
        headerName: 'Status',
        width: 130,
        renderCell: (params) => (
          <Chip
            label={params.value}
            size="small"
            color={statusColorMap[params.value] ?? 'default'}
            variant="outlined"
          />
        ),
      },
    ],
    []
  )

  return (
    <Stack spacing={3}>
      <SectionCard
        eyebrow="Upload History"
        title="Review recent Excel uploads"
        description="This table shows the saved batch metadata so you can inspect file names, totals, validation results, and timestamps later."
      >
        <Alert severity="info" variant="outlined">
          Each upload creates one batch row. Use this page to confirm whether a file completed, how many rows were saved, and how many were rejected.
        </Alert>
      </SectionCard>

      <SectionCard eyebrow="Batches" title="Latest upload batches">
        {error ? (
          <Alert severity="error">{error}</Alert>
        ) : isLoading ? (
          <Box sx={{ display: 'grid', placeItems: 'center', py: 6 }}>
            <CircularProgress />
          </Box>
        ) : (
          <DataGrid
            autoHeight
            rows={rows}
            columns={columns}
            pageSizeOptions={[5, 10, 25]}
            initialState={{
              pagination: { paginationModel: { pageSize: 5, page: 0 } },
              sorting: { sortModel: [{ field: 'uploadedAt', sort: 'desc' }] },
            }}
            disableRowSelectionOnClick
            hideFooterSelectedRowCount
            sx={{
              border: '1px solid rgba(31, 41, 55, 0.08)',
              '& .MuiDataGrid-columnHeaders': {
                backgroundColor: 'rgba(15, 118, 110, 0.06)',
              },
            }}
          />
        )}

        <Typography color="text.secondary">
          The backend currently stores batch metadata only. If you want, we can add file download or row-detail drilldowns next.
        </Typography>
      </SectionCard>

      {!isLoading && !error ? (
        <Button
          variant="outlined"
          onClick={async () => {
            setIsLoading(true)
            setError('')
            try {
              const data = await getUploadBatches()
              setRows(Array.isArray(data) ? data : [])
            } catch (fetchError) {
              setError(fetchError.response?.data?.message || fetchError.message || 'Could not refresh upload history.')
            } finally {
              setIsLoading(false)
            }
          }}
          sx={{ alignSelf: 'flex-start' }}
        >
          Refresh history
        </Button>
      ) : null}
    </Stack>
  )
}

export default UploadHistoryPage