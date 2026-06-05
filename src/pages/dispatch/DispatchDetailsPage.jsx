import { useEffect, useMemo, useState } from 'react'
import { Alert, Box, Button, Chip, LinearProgress, Stack, Typography } from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import { useNavigate, useParams } from 'react-router-dom'
import SectionCard from '../../components/SectionCard'
import { getDispatchDetails, publicFileUrl } from '../../services/dataService'

const statusColors = {
  PENDING: 'warning',
  PARTIALLY_RECEIVED: 'info',
  COMPLETED: 'success',
}

function formatDate(value) {
  if (!value) {
    return '-'
  }

  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

function textCell(params) {
  return params.value || '-'
}

function DispatchDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [dispatch, setDispatch] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    const loadDispatch = async () => {
      try {
        setLoading(true)
        setError('')
        const response = await getDispatchDetails(id)
        if (active) {
          setDispatch(response)
        }
      } catch (fetchError) {
        if (active) {
          setError(fetchError.response?.data?.message || fetchError.message || 'Unable to load dispatch details.')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadDispatch()

    return () => {
      active = false
    }
  }, [id])

  const progress = dispatch?.totalItems ? Math.round((dispatch.receivedItems / dispatch.totalItems) * 100) : 0

  const columns = useMemo(() => [
    { field: 'jcNumber', headerName: 'JC Number', width: 140, renderCell: textCell },
    { field: 'partNumber', headerName: 'Part No', width: 140, renderCell: textCell },
    { field: 'partName', headerName: 'Part Name', flex: 1, minWidth: 220, renderCell: textCell },
    { field: 'claimType', headerName: 'Claim Type', width: 130, renderCell: textCell },
    {
      field: 'status',
      headerName: 'Status',
      width: 140,
      renderCell: (params) => (
        <Chip label={params.value} color={params.value === 'RECEIVED' ? 'success' : 'warning'} size="small" variant="outlined" />
      ),
    },
    {
      field: 'sentDate',
      headerName: 'Sent Date',
      width: 180,
      renderCell: (params) => formatDate(params.value),
    },
    {
      field: 'receivedDate',
      headerName: 'Received Date',
      width: 180,
      renderCell: (params) => formatDate(params.value),
    },
    { field: 'receivedBy', headerName: 'Received By', width: 150, renderCell: (params) => params.value || '-' },
    { field: 'remarks', headerName: 'Remarks', flex: 1, minWidth: 180, renderCell: (params) => params.value || '-' },
  ], [])

  if (error) {
    return (
      <SectionCard eyebrow="Dispatch" title="Dispatch details">
        <Alert severity="error">{error}</Alert>
      </SectionCard>
    )
  }

  return (
    <Stack spacing={3}>
      <SectionCard
        eyebrow="Dispatch Details"
        title={dispatch?.dispatchNo || 'Loading dispatch'}
        action={
          <Stack direction="row" spacing={1}>
            <Button variant="outlined" onClick={() => navigate('/dispatches')}>Back</Button>
            {dispatch?.pdfUrl ? (
              <Button variant="contained" href={publicFileUrl(dispatch.pdfUrl)} target="_blank" rel="noreferrer">
                Download PDF
              </Button>
            ) : null}
          </Stack>
        }
      >
        {loading && !dispatch ? (
          <LinearProgress />
        ) : (
          <Stack spacing={2.5}>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} flexWrap="wrap">
              <Chip label={`Status: ${dispatch.status}`} color={statusColors[dispatch.status] || 'default'} variant="outlined" />
              <Chip label={`Created: ${formatDate(dispatch.createdAt)}`} variant="outlined" />
              <Chip label={`Created By: ${dispatch.senderUsername}`} variant="outlined" />
              <Chip label={`City: ${dispatch.senderCity || '-'}`} variant="outlined" />
              <Chip label={`Total Items: ${dispatch.totalItems}`} variant="outlined" />
              <Chip label={`Received: ${dispatch.receivedItems}`} variant="outlined" />
              <Chip label={`Pending: ${dispatch.pendingItems}`} variant="outlined" />
            </Stack>

            <Box>
              <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                <Typography color="text.secondary">
                  Received {dispatch.receivedItems} of {dispatch.totalItems} Items
                </Typography>
                <Typography color="text.secondary">{progress}%</Typography>
              </Stack>
              <LinearProgress variant="determinate" value={progress} sx={{ height: 10, borderRadius: 1 }} />
            </Box>
          </Stack>
        )}
      </SectionCard>

      <SectionCard eyebrow="Items" title="Item-level tracking">
        <DataGrid
          autoHeight
          rows={dispatch?.items || []}
          columns={columns}
          loading={loading}
          pageSizeOptions={[10, 20, 50]}
          initialState={{ pagination: { paginationModel: { page: 0, pageSize: 20 } } }}
          disableRowSelectionOnClick
          disableColumnFilter
          disableColumnMenu
          localeText={{ noRowsLabel: 'No items found for this dispatch.' }}
        />
      </SectionCard>
    </Stack>
  )
}

export default DispatchDetailsPage
