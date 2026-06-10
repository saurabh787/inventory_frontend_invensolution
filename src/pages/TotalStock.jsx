import React, { useMemo, useState } from 'react'
import { Alert, Box, Button, Card, Chip, IconButton, Menu, MenuItem, Stack, Typography, Drawer } from '@mui/material'
import MoreVertIcon from '@mui/icons-material/MoreVert'
import InventoryFilters from '../components/filters/InventoryFilters'
import DynamicDataTable from '../components/data/DynamicDataTable'
import { getTableConfig } from '../config/tableConfig'
import { useTableData } from '../hooks/useTableData'
import { assignTotalStockSerial, assignTotalStockSerialDate, createStockDispatch } from '../services/dataService'
import { useAuth } from '../contexts/AuthContext'
import DispatchPlanningModal from '../components/modals/DispatchPlanningModal'

function TotalStock() {
  const config = getTableConfig('totalStock')
  const tableState = useTableData(config)

  // Row Actions State
  const [anchorEl, setAnchorEl] = useState(null)
  const [activeRow, setActiveRow] = useState(null)

  // Details Drawer State
  const [detailsOpen, setDetailsOpen] = useState(false)

  const { isSuperAdmin } = useAuth()
  
  // Dispatch State
  const [selectedRowIds, setSelectedRowIds] = useState([])
  const [dispatchModalOpen, setDispatchModalOpen] = useState(false)

  const handleActionClick = (event, row) => {
    setAnchorEl(event.currentTarget)
    setActiveRow(row)
  }

  const handleActionClose = () => {
    setAnchorEl(null)
    setActiveRow(null)
  }

  const handleViewDetails = () => {
    setDetailsOpen(true)
    handleActionClose()
  }

  const handleProcessRowUpdate = async (newRow, oldRow) => {
    let updated = false;
    
    if (newRow.serialNumber !== oldRow.serialNumber) {
      const serial = newRow.serialNumber || ''
      await assignTotalStockSerial(newRow.id, serial.trim())
      updated = true;
    }

    if (newRow.serialNumberDate !== oldRow.serialNumberDate) {
      const dateVal = newRow.serialNumberDate ? new Date(newRow.serialNumberDate).toISOString() : null;
      if (dateVal) {
        await assignTotalStockSerialDate(newRow.id, dateVal);
        updated = true;
      }
    }

    if (updated) {
      return newRow;
    }
    return oldRow;
  }

  const handleProcessRowUpdateError = (error) => {
    alert(error.response?.data?.message || error.message || "Failed to update serial number.")
  }

  const customizedColumns = useMemo(() => {
    const cols = config.columns.map((col) => {
      if (col.field === 'serialNumber' || col.field === 'serialNumberDate') {
        const isDate = col.field === 'serialNumberDate';
        return {
          ...col,
          editable: true,
          muiEditTextFieldProps: isDate ? { type: 'datetime-local' } : {},
          renderCell: (params) => {
            const displayValue = col.renderCell ? col.renderCell(params) : params.value;
            if (params.value) {
              return (
                <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', justifyContent: 'space-between' }}>
                  <Box>{displayValue}</Box>
                  <Typography variant="caption" sx={{ opacity: 0.5 }}>✏️</Typography>
                </Box>
              )
            }
            return (
              <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', color: 'text.secondary' }}>
                <Typography variant="body2" sx={{ fontStyle: 'italic' }}>Double click to add</Typography>
              </Box>
            )
          }
        }
      }
      return col
    })

    // Add Actions column at the end
    cols.push({
      field: 'actions',
      headerName: '',
      width: 60,
      sortable: false,
      filterable: false,
      align: 'center',
      renderCell: (params) => (
        <IconButton size="small" onClick={(e) => handleActionClick(e, params.row)}>
          <MoreVertIcon fontSize="small" />
        </IconButton>
      )
    })

    return cols
  }, [config.columns])

  // Summary Card calculations (simple approximation from current page, ideally from backend)
  const totalItems = tableState.rowCount
  const available = tableState.rows.filter(r => r.status === 'AVAILABLE').length
  const dispatched = tableState.rows.filter(r => r.dispatchStatus === 'DISPATCHED').length
  const received = tableState.rows.filter(r => r.receiveStatus === 'RECEIVED').length

  const handleDispatchSubmit = async (payload) => {
    await createStockDispatch(payload)
    setSelectedRowIds([])
    tableState.refresh() // Refresh table after dispatch
  }

  const selectedRowObjects = useMemo(() => {
    return tableState.rows.filter(r => selectedRowIds.includes(r.id))
  }, [tableState.rows, selectedRowIds])

  return (
    <Stack spacing={3} sx={{ overflowY: 'auto', overflowX: 'hidden', flex: 1, pr: 1, pb: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
        <Typography variant="h6">Master Registry: Total Stock</Typography>
        {isSuperAdmin && (
          <Button
            variant="contained"
            color="primary"
            disabled={selectedRowIds.length === 0}
            onClick={() => setDispatchModalOpen(true)}
          >
            Dispatch To Plan ({selectedRowIds.length})
          </Button>
        )}
      </Box>

      {/* Top Summary Cards */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 1.5, flexShrink: 0 }}>
        {[
          { label: 'Total Items', value: totalItems },
          { label: 'Available (Page)', value: available },
          { label: 'Dispatched (Page)', value: dispatched },
          { label: 'Received (Page)', value: received },
        ].map((card, i) => (
          <Card key={i} sx={{ p: 1.5, display: 'flex', flexDirection: 'column' }}>
            <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase">
              {card.label}
            </Typography>
            <Typography variant="h5" sx={{ mt: 0.5 }}>{card.value}</Typography>
          </Card>
        ))}
      </Box>

      {/* Filter Area */}
      <Card sx={{ p: 1.5, flexShrink: 0 }}>
        <InventoryFilters
          config={config}
          filters={tableState.filters}
          onChange={(k, v) => tableState.setFilters(c => ({ ...c, [k]: v }))}
        />
      </Card>

      {/* Table Container */}
      <Card sx={{ height: '70vh', flexShrink: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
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
            processRowUpdate={handleProcessRowUpdate}
            onProcessRowUpdateError={handleProcessRowUpdateError}
            checkboxSelection={isSuperAdmin}
            rowSelectionModel={selectedRowIds}
            onRowSelectionModelChange={setSelectedRowIds}
          />
        </Box>
      </Card>

      {/* Row Actions Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleActionClose}
        PaperProps={{ sx: { minWidth: 150, boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' } }}
      >
        <MenuItem onClick={handleViewDetails}>View Details</MenuItem>
        <MenuItem onClick={handleActionClose} disabled>Dispatch Item</MenuItem>
        <MenuItem onClick={handleActionClose} disabled>View History</MenuItem>
      </Menu>

      {/* Detail Drawer */}
      <Drawer
        anchor="right"
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        PaperProps={{ sx: { width: { xs: '100%', sm: 400 }, p: 3 } }}
      >
        {activeRow && (
          <Box>
            <Typography variant="h6" sx={{ borderBottom: '1px solid #e5e7eb', pb: 2, mb: 3 }}>
              Inventory Details
            </Typography>

            <Typography variant="caption" color="text.secondary" fontWeight={700}>PART INFO</Typography>
            <Stack spacing={1} sx={{ mt: 1, mb: 3 }}>
              <Box><Typography variant="body2" color="text.secondary">Part Number</Typography><Typography variant="body1">{activeRow.partNumber}</Typography></Box>
              <Box><Typography variant="body2" color="text.secondary">Source</Typography><Chip size="small" label={activeRow.sourceType} /></Box>
              <Box><Typography variant="body2" color="text.secondary">Serial</Typography><Typography variant="body1" fontWeight={600}>{activeRow.serialNumber || 'Unassigned'}</Typography></Box>
            </Stack>

            {activeRow.failPart && (
              <>
                <Typography variant="caption" color="text.secondary" fontWeight={700}>FAIL CLAIM</Typography>
                <Stack spacing={1} sx={{ mt: 1, mb: 3 }}>
                  <Box><Typography variant="body2" color="text.secondary">Claim Type</Typography><Typography variant="body1">{activeRow.failPart.claimType}</Typography></Box>
                  <Box><Typography variant="body2" color="text.secondary">City</Typography><Typography variant="body1">{activeRow.failPart.city}</Typography></Box>
                  <Box><Typography variant="body2" color="text.secondary">JC Number</Typography><Typography variant="body1">{activeRow.failPart.jobCardNumber}</Typography></Box>
                </Stack>
              </>
            )}

            <Typography variant="caption" color="text.secondary" fontWeight={700}>MOVEMENT</Typography>
            <Stack spacing={1} sx={{ mt: 1, mb: 3 }}>
              <Box><Typography variant="body2" color="text.secondary">Dispatch Status</Typography><Chip size="small" label={activeRow.dispatchStatus || 'Pending'} /></Box>
              <Box><Typography variant="body2" color="text.secondary">Receive Status</Typography><Chip size="small" label={activeRow.receiveStatus || 'Pending'} /></Box>
            </Stack>

            <Button variant="outlined" fullWidth onClick={() => setDetailsOpen(false)} sx={{ mt: 2 }}>Close</Button>
          </Box>
        )}
      </Drawer>

      <DispatchPlanningModal
        open={dispatchModalOpen}
        onClose={() => setDispatchModalOpen(false)}
        selectedRows={selectedRowObjects}
        onDispatch={handleDispatchSubmit}
      />
    </Stack>
  )
}

export default TotalStock
