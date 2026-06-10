import { useEffect, useMemo, useState } from 'react'
import { Alert, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Stack, Typography, Select, MenuItem, TextField } from '@mui/material'
import { useNavigate, useParams } from 'react-router-dom'
import SectionCard from '../components/SectionCard'
import DataTypeButtons from '../components/data/DataTypeButtons'
import TableFilters from '../components/data/TableFilters'
import DynamicDataTable from '../components/data/DynamicDataTable'
import { getTableConfig, isSupportedDataType } from '../config/tableConfig'
import { useAuth } from '../contexts/AuthContext'
import { useTableData } from '../hooks/useTableData'
import { createDispatch, publicFileUrl, updateItemStatus, assignTotalStockSerial } from '../services/dataService'
import SearchBar from '../components/data/SearchBar'
import FailPartRefineSection from '../components/filters/FailPartRefineSection'
import BulkAssignDialog from '../components/data/BulkAssignDialog'
import WarehouseStockAddModal from '../components/data/WarehouseStockAddModal'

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
  const [statusChangeDialog, setStatusChangeDialog] = useState(null)
  const [remarks, setRemarks] = useState('')
  const [statusError, setStatusError] = useState('')
  const [updatingStatus, setUpdatingStatus] = useState(false)
  const [bulkAssignOpen, setBulkAssignOpen] = useState(false)
  const [bulkAssignResult, setBulkAssignResult] = useState('')
  const [warehouseStockAddOpen, setWarehouseStockAddOpen] = useState(false)
  const [warehouseStockAddResult, setWarehouseStockAddResult] = useState('')
  const [tempSerials, setTempSerials] = useState({})
  const [assigningId, setAssigningId] = useState(null)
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

  const handleStatusChangeConfirm = async () => {
    if (!statusChangeDialog) return
    const { row, targetStatus } = statusChangeDialog
    setUpdatingStatus(true)
    setStatusError('')

    try {
      await updateItemStatus(row.id, targetStatus, remarks)
      setStatusChangeDialog(null)
      tableState.refresh()
    } catch (error) {
      setStatusError(error.response?.data?.message || error.message || 'Failed to update status.')
    } finally {
      setUpdatingStatus(false)
    }
  }

  const customizedColumns = useMemo(() => {
    if (config.key === 'totalStock') {
      return config.columns.map((col) => {
        if (col.field === 'serialNumber') {
          return {
            ...col,
            renderCell: (params) => {
              if (params.value) {
                return params.value
              }
              const isAssigning = assigningId === params.row.id
              const tempVal = tempSerials[params.row.id] || ''
              return (
                <Stack direction="row" spacing={1} sx={{ width: '100%', alignItems: 'center' }}>
                  <TextField
                    size="small"
                    variant="outlined"
                    placeholder="Enter serial"
                    value={tempVal}
                    disabled={isAssigning}
                    onChange={(e) => setTempSerials({ ...tempSerials, [params.row.id]: e.target.value })}
                  />
                  <Button
                    size="small"
                    variant="contained"
                    disabled={!tempVal.trim() || isAssigning}
                    onClick={async () => {
                      setAssigningId(params.row.id)
                      try {
                        await assignTotalStockSerial(params.row.id, tempVal.trim())
                        tableState.refresh()
                      } catch (err) {
                        alert(err.response?.data?.message || err.message)
                      } finally {
                        setAssigningId(null)
                      }
                    }}
                  >
                    Save
                  </Button>
                </Stack>
              )
            }
          }
        }
        return col
      })
    }

    if (config.key !== 'failPartClaims') return config.columns

    return config.columns.map((col) => {
      if (col.field === 'status') {
        return {
          ...col,
          renderCell: (params) => {
            const currentStatus = params.value || 'GENUINE'
            const isBogus = currentStatus === 'BOGUS'
            const editableUntil = params.row.editableUntil
            
            let isDisabled = false
            if (role !== 'SUPER_ADMIN') {
              if (isBogus) {
                const isExpired = !editableUntil || new Date(editableUntil) < new Date()
                if (isExpired) {
                  isDisabled = true
                }
              }
            }

            return (
              <Select
                value={currentStatus}
                size="small"
                disabled={isDisabled}
                fullWidth
                onChange={(e) => {
                  const targetStatus = e.target.value
                  if (targetStatus !== currentStatus) {
                    setStatusChangeDialog({ row: params.row, targetStatus })
                    setRemarks('')
                    setStatusError('')
                  }
                }}
                sx={{
                  width: '100%',
                  '&.Mui-disabled': {
                    WebkitTextFillColor: 'rgba(0, 0, 0, 0.6)',
                  }
                }}
              >
                <MenuItem value="GENUINE">GENUINE</MenuItem>
                <MenuItem value="BOGUS">BOGUS</MenuItem>
              </Select>
            )
          }
        }
      }

      if (col.field === 'editableUntil') {
        return {
          ...col,
          renderCell: (params) => {
            const status = params.row.status || 'GENUINE'
            if (status !== 'BOGUS') {
              return <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>—</Typography>
            }

            const val = params.value
            if (!val) {
              return <Chip label="LOCKED" size="small" color="error" variant="filled" sx={{ mt: 1 }} />
            }

            const isExpired = new Date(val) < new Date()
            if (isExpired) {
              return <Chip label="LOCKED" size="small" color="error" variant="filled" sx={{ mt: 1 }} />
            }

            const formattedDate = new Intl.DateTimeFormat('en-GB', {
              dateStyle: 'medium',
            }).format(new Date(val))

            return (
              <Chip
                label={`Editable until: ${formattedDate}`}
                size="small"
                color="success"
                variant="outlined"
                sx={{ mt: 1 }}
              />
            )
          }
        }
      }

      return col
    })
  }, [config.columns, config.key, role, tableState])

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

          {config.key === 'totalStock' && (
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ xs: 'stretch', sm: 'center' }}>
              <Button
                variant="contained"
                onClick={() => {
                  setBulkAssignResult('')
                  setBulkAssignOpen(true)
                }}
              >
                Bulk Assign Serials
              </Button>
              {bulkAssignResult ? (
                <Alert severity="success" sx={{ flex: 1 }} onClose={() => setBulkAssignResult('')}>
                  {bulkAssignResult}
                </Alert>
              ) : null}
            </Stack>
          )}

          {config.key === 'warehouseStock' && (
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ xs: 'stretch', sm: 'center' }}>
              <Button
                variant="contained"
                onClick={() => {
                  setWarehouseStockAddResult('')
                  setWarehouseStockAddOpen(true)
                }}
              >
                Add Manual Stock
              </Button>
              {warehouseStockAddResult ? (
                <Alert severity="success" sx={{ flex: 1 }} onClose={() => setWarehouseStockAddResult('')}>
                  {warehouseStockAddResult}
                </Alert>
              ) : null}
            </Stack>
          )}

          {(config.key === 'failPartClaims' || config.key === 'totalStock' || config.key === 'warehouseStock') && (
            <Box sx={{ maxWidth: 600 }}>
              <SearchBar
                value={tableState.filters.search || ''}
                placeholder={config.key === 'totalStock' ? "Search by Part No or Serial" : "Search by JC/Part No"}
                onChange={(value) => handleFilterChange('search', value)}
              />
            </Box>
          )}
        </Stack>
        <DynamicDataTable
          columns={customizedColumns}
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

      <Dialog open={Boolean(statusChangeDialog)} onClose={() => setStatusChangeDialog(null)}>
        <DialogTitle>Confirm Status Change</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            Are you sure you want to change the status of part <strong>{statusChangeDialog?.row?.partNumber}</strong> (JC: {statusChangeDialog?.row?.jobCardNumber}) to <strong>{statusChangeDialog?.targetStatus}</strong>?
          </DialogContentText>
          <TextField
            autoFocus
            margin="dense"
            label="Remarks / Reason for Status Change"
            type="text"
            fullWidth
            variant="outlined"
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            disabled={updatingStatus}
          />
          {statusError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {statusError}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStatusChangeDialog(null)} disabled={updatingStatus}>Cancel</Button>
          <Button onClick={handleStatusChangeConfirm} variant="contained" disabled={updatingStatus} color="primary">
            Confirm
          </Button>
        </DialogActions>
      </Dialog>

      <BulkAssignDialog
        open={bulkAssignOpen}
        onClose={() => setBulkAssignOpen(false)}
        onSuccess={(msg) => {
          setBulkAssignResult(msg)
          tableState.refresh()
        }}
      />

      <WarehouseStockAddModal
        open={warehouseStockAddOpen}
        onClose={() => setWarehouseStockAddOpen(false)}
        onSuccess={() => {
          setWarehouseStockAddResult('Warehouse stock added successfully!')
          tableState.refresh()
        }}
      />
    </Stack>
  )
}

export default DataManagement
