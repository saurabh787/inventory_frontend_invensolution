import { useEffect, useMemo, useState } from 'react'
import { Alert, Box, Button, Chip, LinearProgress, Stack, TextField, Typography } from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import { useNavigate, useParams } from 'react-router-dom'
import SectionCard from '../../components/SectionCard'
import { getAdminDispatchDetails, receiveDispatchItems } from '../../services/dataService'

const statusColors = {
  PENDING: 'warning',
  PARTIALLY_RECEIVED: 'info',
  COMPLETED: 'success',
}

const receivableItemStatuses = new Set(['SENT'])

const itemStatusConfig = {
  SENT: { label: 'Waiting to receive', color: 'warning' },
  RECEIVED: { label: 'Received', color: 'success' },
}

function formatDate(value) {
  if (!value) return '-'
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

function textCell(params) {
  return params.value || '-'
}

function itemStatusCell(params) {
  const config = itemStatusConfig[params.value] || { label: params.value || '-', color: 'default' }
  return <Chip label={config.label} color={config.color} size="small" variant="outlined" />
}

function selectedIdsFromModel(model) {
  if (Array.isArray(model)) {
    return model
  }
  return Array.from(model?.ids || [])
}

function AdminDispatchDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [dispatch, setDispatch] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [rowSelectionModel, setRowSelectionModel] = useState({ type: 'include', ids: new Set() })
  const [remarks, setRemarks] = useState('')
  const [receiving, setReceiving] = useState(false)
  const [receiveError, setReceiveError] = useState('')
  const [receiveMessage, setReceiveMessage] = useState('')

  const selectedItemIds = useMemo(() => selectedIdsFromModel(rowSelectionModel), [rowSelectionModel])

  useEffect(() => {
    let active = true

    const loadDispatch = async () => {
      try {
        setLoading(true)
        setError('')
        const response = await getAdminDispatchDetails(id)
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
    { field: 'partName', headerName: 'Part Name', flex: 1, minWidth: 220, renderCell: textCell },
    { field: 'partNumber', headerName: 'Part No', width: 140, renderCell: textCell },
    {
      field: 'status',
      headerName: 'Status',
      width: 180,
      renderCell: itemStatusCell,
    },
    { field: 'receivedBy', headerName: 'Received By', width: 150, renderCell: textCell },
    { field: 'receivedDate', headerName: 'Received Date', width: 180, renderCell: (params) => formatDate(params.value) },
    { field: 'remarks', headerName: 'Remarks', flex: 1, minWidth: 180, renderCell: textCell },
  ], [])

  const handleReceive = async () => {
    try {
      setReceiving(true)
      setReceiveError('')
      setReceiveMessage('')
      const response = await receiveDispatchItems(id, selectedItemIds, remarks)
      setDispatch(response)
      setRowSelectionModel({ type: 'include', ids: new Set() })
      setRemarks('')
      setReceiveMessage('Selected items were received successfully.')
    } catch (submitError) {
      setReceiveError(submitError.response?.data?.message || submitError.message || 'Unable to receive selected items.')
    } finally {
      setReceiving(false)
    }
  }

  if (error) {
    return (
      <SectionCard eyebrow="Incoming Dispatch" title="Dispatch details">
        <Alert severity="error">{error}</Alert>
      </SectionCard>
    )
  }

  return (
    <Stack spacing={3}>
      <SectionCard
        eyebrow="Incoming Dispatch"
        title={dispatch?.dispatchNo || 'Loading dispatch'}
        action={<Button variant="outlined" onClick={() => navigate('/admin/dispatches')}>Back</Button>}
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
                <Typography color="text.secondary">Received {dispatch.receivedItems} of {dispatch.totalItems}</Typography>
                <Typography color="text.secondary">{progress}%</Typography>
              </Stack>
              <LinearProgress variant="determinate" value={progress} sx={{ height: 10, borderRadius: 1 }} />
            </Box>
          </Stack>
        )}
      </SectionCard>

      <SectionCard
        eyebrow="Receiving"
        title="Confirm received items"
        action={<Chip label={`${selectedItemIds.length} selected`} size="small" variant="outlined" />}
      >
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mb: 2 }}>
          <TextField label="Remarks" value={remarks} onChange={(event) => setRemarks(event.target.value)} fullWidth />
          <Button variant="contained" disabled={selectedItemIds.length === 0 || receiving} onClick={handleReceive}>
            Confirm Receipt
          </Button>
        </Stack>
        {receiveError ? <Alert severity="error" sx={{ mb: 2 }}>{receiveError}</Alert> : null}
        {receiveMessage ? <Alert severity="success" sx={{ mb: 2 }}>{receiveMessage}</Alert> : null}
        <DataGrid
          autoHeight
          rows={dispatch?.items || []}
          columns={columns}
          loading={loading || receiving}
          checkboxSelection
          rowSelectionModel={rowSelectionModel}
          onRowSelectionModelChange={setRowSelectionModel}
          isRowSelectable={(params) => receivableItemStatuses.has(params.row.status)}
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

export default AdminDispatchDetailsPage
