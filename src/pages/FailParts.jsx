import React, { useMemo, useState } from 'react'
import { Alert, Box, Button, Card, Chip, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Menu, MenuItem, Select, Stack, TextField, Typography } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { getTableConfig } from '../config/tableConfig'
import { useTableData } from '../hooks/useTableData'
import DynamicDataTable from '../components/data/DynamicDataTable'
import FailPartRefineSection from '../components/filters/FailPartRefineSection'
import SearchBar from '../components/data/SearchBar'
import { createDispatch, updateItemStatus, publicFileUrl } from '../services/dataService'

function FailParts() {
  const { role } = useAuth()
  const navigate = useNavigate()
  const config = getTableConfig('failPartClaims')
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

  const canDispatch = role === 'CITY_USER'
  const hiddenFilterKeys = role === 'CITY_USER' ? ['cities'] : []

  const selectedItemIds = useMemo(() => {
    if (Array.isArray(rowSelectionModel)) {
      return rowSelectionModel
    }
    return Array.from(rowSelectionModel?.ids || [])
  }, [rowSelectionModel])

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
                  '&.Mui-disabled': { WebkitTextFillColor: 'rgba(0, 0, 0, 0.6)' }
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
            if (!val || new Date(val) < new Date()) {
              return <Chip label="LOCKED" size="small" color="error" variant="filled" sx={{ mt: 1 }} />
            }

            const formattedDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' }).format(new Date(val))
            return <Chip label={`Editable until: ${formattedDate}`} size="small" color="success" variant="outlined" sx={{ mt: 1 }} />
          }
        }
      }

      return col
    })
  }, [config.columns, role])

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: 0, flexGrow: 1, overflow: 'hidden' }}>
      <Typography variant="h6" sx={{ mb: 2 }}>Fail Part Claims</Typography>

      {/* Filter Area */}
      <Card sx={{ p: 2, mb: 2, flexShrink: 0 }}>
        <FailPartRefineSection
          filters={tableState.filters}
          filterOptions={tableState.filterOptions}
          onChange={handleFilterChange}
          hiddenFilterKeys={hiddenFilterKeys}
        />
      </Card>

      {/* Table Container */}
      <Card sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ flex: 1, minHeight: 0 }}>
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
        </Box>
      </Card>

      {/* Action Bar */}
      {canDispatch && (
        <Box sx={{ mt: 2, flexShrink: 0 }}>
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
            {dispatchResult && (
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
            )}
          </Stack>
        </Box>
      )}

      {/* Modals */}
      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle>Dispatch Confirmation</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>Selected Items: {selectedItemIds.length}</DialogContentText>
          <DialogContentText>Do you want to dispatch these items?</DialogContentText>
          {dispatchError && <Alert severity="error" sx={{ mt: 2 }}>{dispatchError}</Alert>}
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
            autoFocus margin="dense" label="Remarks / Reason for Status Change" type="text"
            fullWidth variant="outlined" value={remarks} onChange={(e) => setRemarks(e.target.value)} disabled={updatingStatus}
          />
          {statusError && <Alert severity="error" sx={{ mt: 2 }}>{statusError}</Alert>}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStatusChangeDialog(null)} disabled={updatingStatus}>Cancel</Button>
          <Button onClick={handleStatusChangeConfirm} variant="contained" disabled={updatingStatus} color="primary">Confirm</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default FailParts
