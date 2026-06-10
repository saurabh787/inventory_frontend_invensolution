import React, { useState } from 'react'
import { Alert, Box, Button, Card, Stack, Typography } from '@mui/material'
import { getTableConfig } from '../config/tableConfig'
import { useTableData } from '../hooks/useTableData'
import DynamicDataTable from '../components/data/DynamicDataTable'
import TableFilters from '../components/data/TableFilters'
import SearchBar from '../components/data/SearchBar'
import WarehouseStockAddModal from '../components/data/WarehouseStockAddModal'

function Warehouse() {
  const config = getTableConfig('warehouseStock')
  const tableState = useTableData(config)

  const [warehouseStockAddOpen, setWarehouseStockAddOpen] = useState(false)
  const [warehouseStockAddResult, setWarehouseStockAddResult] = useState('')

  const handleFilterChange = (key, value) => {
    tableState.setFilters((current) => ({ ...current, [key]: value }))
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: 0, flexGrow: 1, overflow: 'hidden' }}>
      <Typography variant="h6" sx={{ mb: 2 }}>Warehouse Stock</Typography>

      {/* Filter Area */}
      <Card sx={{ p: 2, mb: 2, flexShrink: 0 }}>
        <TableFilters
          config={config}
          filters={tableState.filters}
          filterOptions={tableState.filterOptions}
          onChange={handleFilterChange}
          hiddenFilterKeys={[]}
        />
      </Card>

      {/* Action Bar */}
      <Box sx={{ mb: 2, flexShrink: 0 }}>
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
          {warehouseStockAddResult && (
            <Alert severity="success" sx={{ flex: 1 }} onClose={() => setWarehouseStockAddResult('')}>
              {warehouseStockAddResult}
            </Alert>
          )}
        </Stack>
      </Box>

      {/* Table Container */}
      <Card sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ flex: 1, minHeight: 0 }}>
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
          />
        </Box>
      </Card>

      {/* Modals */}
      <WarehouseStockAddModal
        open={warehouseStockAddOpen}
        onClose={() => setWarehouseStockAddOpen(false)}
        onSuccess={() => {
          setWarehouseStockAddResult('Warehouse stock added successfully!')
          tableState.refresh()
        }}
      />
    </Box>
  )
}

export default Warehouse
