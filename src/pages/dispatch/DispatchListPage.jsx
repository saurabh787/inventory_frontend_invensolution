import { useEffect, useMemo, useState } from 'react'
import { Alert, Box, Button, Chip, MenuItem, Stack, TextField } from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import { useNavigate } from 'react-router-dom'
import SectionCard from '../../components/SectionCard'
import { getDispatches, publicFileUrl } from '../../services/dataService'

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

function DispatchListPage() {
  const navigate = useNavigate()
  const [rows, setRows] = useState([])
  const [rowCount, setRowCount] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 20 })

  useEffect(() => {
    let active = true
    const timeoutId = window.setTimeout(async () => {
      try {
        setLoading(true)
        setError('')
        const response = await getDispatches({
          page: paginationModel.page,
          size: paginationModel.pageSize,
          search,
          status,
        })

        if (!active) {
          return
        }

        setRows(response.content || [])
        setRowCount(response.totalElements || 0)
      } catch (fetchError) {
        if (active) {
          setError(fetchError.response?.data?.message || fetchError.message || 'Unable to load dispatches.')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }, 250)

    return () => {
      active = false
      window.clearTimeout(timeoutId)
    }
  }, [paginationModel.page, paginationModel.pageSize, search, status])

  const columns = useMemo(() => [
    {
      field: 'dispatchNo',
      headerName: 'Dispatch No',
      width: 190,
      renderCell: (params) => (
        <Button size="small" onClick={() => navigate(`/dispatches/${params.row.id}`)}>
          {params.value}
        </Button>
      ),
    },
    {
      field: 'createdAt',
      headerName: 'Date',
      width: 180,
      renderCell: (params) => formatDate(params.value),
    },
    { field: 'totalItems', headerName: 'Items', width: 90, align: 'right', headerAlign: 'right' },
    { field: 'receivedItems', headerName: 'Received', width: 110, align: 'right', headerAlign: 'right' },
    { field: 'pendingItems', headerName: 'Pending', width: 110, align: 'right', headerAlign: 'right' },
    {
      field: 'status',
      headerName: 'Status',
      width: 170,
      renderCell: (params) => (
        <Chip label={params.value} color={statusColors[params.value] || 'default'} size="small" variant="outlined" />
      ),
    },
    { field: 'senderCity', headerName: 'City', width: 130 },
    {
      field: 'pdfUrl',
      headerName: 'PDF',
      width: 130,
      sortable: false,
      renderCell: (params) => params.value ? (
        <Button size="small" href={publicFileUrl(params.value)} target="_blank" rel="noreferrer">
          Download
        </Button>
      ) : '-',
    },
    {
      field: 'actions',
      headerName: '',
      width: 120,
      sortable: false,
      renderCell: (params) => (
        <Button size="small" variant="outlined" onClick={() => navigate(`/dispatches/${params.row.id}`)}>
          View
        </Button>
      ),
    },
  ], [navigate])

  return (
    <Stack spacing={3}>
      <SectionCard
        eyebrow="Dispatches"
        title="Dispatch history and tracking"
        description="Review created dispatches, open item-level tracking, and download dispatch PDFs."
      >
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          <TextField
            label="Search Dispatch No"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPaginationModel((current) => ({ ...current, page: 0 }))
            }}
            fullWidth
          />
          <TextField
            select
            label="Status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value)
              setPaginationModel((current) => ({ ...current, page: 0 }))
            }}
            sx={{ minWidth: 220 }}
          >
            <MenuItem value="">All statuses</MenuItem>
            <MenuItem value="PENDING">PENDING</MenuItem>
            <MenuItem value="PARTIALLY_RECEIVED">PARTIALLY_RECEIVED</MenuItem>
            <MenuItem value="COMPLETED">COMPLETED</MenuItem>
          </TextField>
        </Stack>
      </SectionCard>

      <SectionCard eyebrow="Results" title="Dispatch records" action={<Chip label={`${rowCount.toLocaleString()} records`} size="small" variant="outlined" />}>
        {error ? <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert> : null}
        <Box sx={{ minHeight: 520 }}>
          <DataGrid
            autoHeight
            rows={rows}
            columns={columns}
            loading={loading}
            rowCount={rowCount}
            paginationMode="server"
            paginationModel={paginationModel}
            onPaginationModelChange={setPaginationModel}
            pageSizeOptions={[10, 20, 50]}
            disableRowSelectionOnClick
            disableColumnFilter
            disableColumnMenu
            localeText={{ noRowsLabel: 'No dispatch records found.' }}
          />
        </Box>
      </SectionCard>
    </Stack>
  )
}

export default DispatchListPage
