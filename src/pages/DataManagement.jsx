import { useEffect, useMemo, useState } from 'react'
import { Alert, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Stack, Typography } from '@mui/material'
import { useNavigate, useParams } from 'react-router-dom'
import SectionCard from '../components/SectionCard'
import DataTypeButtons from '../components/data/DataTypeButtons'
import TableFilters from '../components/data/TableFilters'
import DynamicDataTable from '../components/data/DynamicDataTable'
import { getTableConfig, isSupportedDataType } from '../config/tableConfig'
import { useAuth } from '../contexts/AuthContext'
import { useTableData } from '../hooks/useTableData'
import { createDispatch, publicFileUrl } from '../services/dataService'
import SearchBar from '../components/data/SearchBar'
import FailPartRefineSection from '../components/filters/FailPartRefineSection'

function DataManagement() {
  const { dataType } = useParams()
  const navigate = useNavigate()
  const { accessibleDataTypes, defaultRoute, role } = useAuth()
  const config = getTableConfig(dataType)
  const tableState = useTableData(config)
  const [rowSelectionModel, setRowSelectionModel] = useState({ type: 'include', ids: new Set() })
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [dispatching, setDispatching] = useState(false)
  const [dispatchError, setDispatchError] = useState('')
  const [dispatchResult, setDispatchResult] = useState(null)
  const hiddenFilterKeys = role === 'CITY_USER' ? ['cities'] : []
  const isAuthorizedType = accessibleDataTypes.includes(config.key)
  const canDispatch = role === 'CITY_USER' && config.key === 'failPartClaims'

  const selectedItemIds = useMemo(() => {
    if (Array.isArray(rowSelectionModel)) {
      return rowSelectionModel
    }

    return Array.from(rowSelectionModel?.ids || [])
  }, [rowSelectionModel])

  useEffect(() => {
    if (!dataType) {
      navigate(defaultRoute, { replace: true })
      return
    }

    if (!isSupportedDataType(dataType) || !isAuthorizedType) {
      navigate(defaultRoute, { replace: true })
    }
  }, [dataType, defaultRoute, isAuthorizedType, navigate])

  const handleFilterChange = (key, value) => {
    tableState.setFilters((current) => ({ ...current, [key]: value }))
  }

  const handleDispatch = async () => {
    setDispatching(true)
    setDispatchError('')

    try {
      const response = await createDispatch(selectedItemIds)
      setDispatchResult(response)
      setConfirmOpen(false)
      setRowSelectionModel({ type: 'include', ids: new Set() })
      tableState.refresh()
    } catch (error) {
      setDispatchError(error.response?.data?.message || error.message || 'Unable to create dispatch.')
    } finally {
      setDispatching(false)
    }
  }

  return (
    <Stack spacing={3}>
      <SectionCard
        eyebrow="Inventory Data Management"
        title="Dynamic data viewer for uploaded Excel records"
        description="Each data type keeps its own filters, pagination, and API route while sharing one reusable frontend layout."
      >
        <Alert severity="info" variant="outlined">
          Only the selected table loads data. Pagination, sorting, and filters are applied server-side so large datasets stay responsive.
        </Alert>
      </SectionCard>

      <SectionCard
        eyebrow="Data Types"
        title="Switch the active dataset"
        action={<Chip label={config.label} size="small" variant="outlined" />}
      >
        <DataTypeButtons />
      </SectionCard>


      <SectionCard eyebrow="Filters" title={`Refine ${config.label}`}>
        {config.key === 'failPartClaims' ? (
          <FailPartRefineSection
            filters={tableState.filters}
            filterOptions={tableState.filterOptions}
            onChange={handleFilterChange}
            hiddenFilterKeys={hiddenFilterKeys}
          />
        ) : (
          <TableFilters
            config={config}
            filters={tableState.filters}
            filterOptions={tableState.filterOptions}
            onChange={handleFilterChange}
            hiddenFilterKeys={hiddenFilterKeys}
          />
        )}
        <Typography color="text.secondary" sx={{ mt: 2 }}>
          Filters update results in place. The backend receives only the current slice of rows for the selected table.
        </Typography>
      </SectionCard>

      <SectionCard eyebrow="Results" title={config.label} action={<Chip label={`${tableState.rowCount.toLocaleString()} rows`} size="small" variant="outlined" />}>
        <Stack spacing={2} sx={{ mb: 2 }}>
          {canDispatch && (
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ xs: 'stretch', sm: 'center' }}>
              <Button
                variant="contained"
                disabled={selectedItemIds.length === 0 || dispatching}
                onClick={() => {
                  setDispatchError('')
                  setConfirmOpen(true)
                }}
              >
                Dispatch Selected Items ({selectedItemIds.length})
              </Button>
              {dispatchResult ? (
                <Alert
                  severity="success"
                  action={
                    <Stack direction="row" spacing={1}>
                      <Button color="inherit" size="small" onClick={() => navigate(`/dispatches/${dispatchResult.dispatchId}`)}>
                        View Dispatch
                      </Button>
                      <Button color="inherit" size="small" href={publicFileUrl(dispatchResult.pdfUrl)} target="_blank" rel="noreferrer">
                        Download PDF
                      </Button>
                    </Stack>
                  }
                  sx={{ flex: 1 }}
                >
                  Dispatch Created Successfully. Dispatch No: {dispatchResult.dispatchNo}
                </Alert>
              ) : null}
            </Stack>
          )}

          {config.key === 'failPartClaims' && (
            <Box sx={{ maxWidth: 600 }}>
              <SearchBar
                value={tableState.filters.search || ''}
                placeholder="Search by JC/Part No"
                onChange={(value) => handleFilterChange('search', value)}
              />
            </Box>
          )}
        </Stack>
        <DynamicDataTable
          columns={config.columns}
          rows={tableState.rows}
          loading={tableState.loading}
          error={tableState.error}
          rowCount={tableState.rowCount}
          paginationModel={tableState.paginationModel}
          onPaginationModelChange={tableState.setPaginationModel}
          sortModel={tableState.sortModel}
          onSortModelChange={tableState.setSortModel}
          emptyMessage={config.emptyMessage}
          checkboxSelection={canDispatch}
          rowSelectionModel={canDispatch ? rowSelectionModel : undefined}
          onRowSelectionModelChange={canDispatch ? setRowSelectionModel : undefined}
          isRowSelectable={canDispatch ? (params) => params.row.dispatchStatus !== 'DISPATCHED' : undefined}
        />
      </SectionCard>

      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle>Dispatch Confirmation</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            Selected Items: {selectedItemIds.length}
          </DialogContentText>
          <DialogContentText>
            Do you want to dispatch these items?
          </DialogContentText>
          {dispatchError ? (
            <Alert severity="error" sx={{ mt: 2 }}>
              {dispatchError}
            </Alert>
          ) : null}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)} disabled={dispatching}>Cancel</Button>
          <Button onClick={handleDispatch} variant="contained" disabled={dispatching || selectedItemIds.length === 0}>
            Dispatch
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  )
}

export default DataManagement
