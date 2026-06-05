import { Box, Alert } from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'

function DynamicDataTable({
  columns,
  rows,
  loading,
  error,
  rowCount,
  paginationModel,
  onPaginationModelChange,
  sortModel,
  onSortModelChange,
  emptyMessage,
  checkboxSelection = false,
  rowSelectionModel,
  onRowSelectionModelChange,
  isRowSelectable,
}) {
  if (error) {
    return <Alert severity="error">{error}</Alert>
  }

  return (
    <Box sx={{ minHeight: 480 }}>
      <DataGrid
        autoHeight
        rows={rows}
        columns={columns}
        loading={loading}
        rowCount={rowCount}
        paginationMode="server"
        sortingMode="server"
        paginationModel={paginationModel}
        onPaginationModelChange={onPaginationModelChange}
        sortModel={sortModel}
        onSortModelChange={onSortModelChange}
        pageSizeOptions={[10, 20, 50]}
        checkboxSelection={checkboxSelection}
        rowSelectionModel={rowSelectionModel}
        onRowSelectionModelChange={onRowSelectionModelChange}
        isRowSelectable={isRowSelectable}
        disableRowSelectionOnClick
        disableColumnFilter
        disableColumnMenu
        localeText={{ noRowsLabel: emptyMessage }}
        sx={{
          border: '1px solid rgba(31, 41, 55, 0.08)',
          '& .MuiDataGrid-columnHeaders': {
            backgroundColor: 'rgba(15, 118, 110, 0.06)',
            position: 'sticky',
            top: 0,
            zIndex: 1,
          },
        }}
      />
    </Box>
  )
}

export default DynamicDataTable
