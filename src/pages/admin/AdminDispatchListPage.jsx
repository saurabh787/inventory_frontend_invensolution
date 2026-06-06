import { useEffect, useMemo, useState } from 'react'
import { Alert, Box, Button, Chip, MenuItem, Stack, TextField } from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import { useNavigate } from 'react-router-dom'
import SectionCard from '../../components/SectionCard'
import { getAdminDispatches } from '../../services/dataService'

const statusColors = {
  PENDING: 'warning',
  PARTIALLY_RECEIVED: 'info',
  COMPLETED: 'success',
}

function formatDate(value) {
  if (!value) return '-'
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

function AdminDispatchListPage() {
  const navigate = useNavigate()
  const [rows, setRows] = useState([])
  const [rowCount, setRowCount] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [filters, setFilters] = useState({ search: '', city: '', status: '', startDate: '', endDate: '' })
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 20 })

  useEffect(() => {
    let active = true
    const timeoutId = window.setTimeout(async () => {
      try {
        setLoading(true)
        setError('')
        const response = await getAdminDispatches({
          page: paginationModel.page,
          size: paginationModel.pageSize,
          ...filters,
        })
        if (active) {
          setRows(response.content || [])
          setRowCount(response.totalElements || 0)
        }
      } catch (fetchError) {
        if (active) {
          setError(fetchError.response?.data?.message || fetchError.message || 'Unable to load incoming dispatches.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }, 250)

    return () => {
      active = false
      window.clearTimeout(timeoutId)
    }
  }, [filters, paginationModel.page, paginationModel.pageSize])

  const updateFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }))
    setPaginationModel((current) => ({ ...current, page: 0 }))
  }

  const columns = useMemo(() => [
    {
      field: 'dispatchNo',
      headerName: 'Dispatch No',
      width: 190,
      renderCell: (params) => (
        <Button size="small" onClick={() => navigate(`/admin/dispatches/${params.row.id}`)}>
          {params.value}
        </Button>
      ),
    },
    { field: 'senderCity', headerName: 'From City', width: 140 },
    { field: 'senderUsername', headerName: 'Created By', width: 160 },
    { field: 'createdAt', headerName: 'Created Date', width: 180, renderCell: (params) => formatDate(params.value) },
    { field: 'totalItems', headerName: 'Items', width: 90, align: 'right', headerAlign: 'right' },
    { field: 'receivedItems', headerName: 'Received', width: 110, align: 'right', headerAlign: 'right' },
    { field: 'pendingItems', headerName: 'Pending', width: 110, align: 'right', headerAlign: 'right' },
    {
      field: 'status',
      headerName: 'Status',
      width: 180,
      renderCell: (params) => (
        <Chip label={params.value} color={statusColors[params.value] || 'default'} size="small" variant="outlined" />
      ),
    },
    {
      field: 'actions',
      headerName: '',
      width: 120,
      sortable: false,
      renderCell: (params) => (
        <Button size="small" variant="outlined" onClick={() => navigate(`/admin/dispatches/${params.row.id}`)}>
          Review
        </Button>
      ),
    },
  ], [navigate])

  return (
    <Stack spacing={3}>
      <SectionCard eyebrow="Incoming Dispatches" title="Admin receiving queue">
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          <TextField label="Dispatch Number" value={filters.search} onChange={(event) => updateFilter('search', event.target.value)} fullWidth />
          <TextField label="City" value={filters.city} onChange={(event) => updateFilter('city', event.target.value)} fullWidth />
          <TextField select label="Status" value={filters.status} onChange={(event) => updateFilter('status', event.target.value)} sx={{ minWidth: 220 }}>
            <MenuItem value="">All statuses</MenuItem>
            <MenuItem value="PENDING">PENDING</MenuItem>
            <MenuItem value="PARTIALLY_RECEIVED">PARTIALLY_RECEIVED</MenuItem>
            <MenuItem value="COMPLETED">COMPLETED</MenuItem>
          </TextField>
          <TextField label="Start Date" type="date" value={filters.startDate} onChange={(event) => updateFilter('startDate', event.target.value)} InputLabelProps={{ shrink: true }} />
          <TextField label="End Date" type="date" value={filters.endDate} onChange={(event) => updateFilter('endDate', event.target.value)} InputLabelProps={{ shrink: true }} />
        </Stack>
      </SectionCard>

      <SectionCard eyebrow="Results" title="Dispatches waiting for review" action={<Chip label={`${rowCount.toLocaleString()} records`} size="small" variant="outlined" />}>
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
            localeText={{ noRowsLabel: 'No incoming dispatches found.' }}
          />
        </Box>
      </SectionCard>
    </Stack>
  )
}

export default AdminDispatchListPage
