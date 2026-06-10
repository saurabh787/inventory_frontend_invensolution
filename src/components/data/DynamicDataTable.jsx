import { useMemo, useState, useEffect } from 'react'
import { Box, Alert } from '@mui/material'
import { MaterialReactTable, useMaterialReactTable } from 'material-react-table'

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
  autoHeight = false,
  // we catch unhandled props so they don't break
  ...rest
}) {
  if (error) {
    return <Alert severity="error">{error}</Alert>
  }

  // Convert MUI DataGrid columns to Material-React-Table columns
  const mrtColumns = useMemo(() => {
    return columns.map((col) => {
      return {
        id: col.field,
        accessorKey: col.field,
        accessorFn: col.valueGetter ? (row) => col.valueGetter(null, row) : undefined,
        header: col.headerName || '',
        size: col.width || col.minWidth || 150,
        enableSorting: col.sortable !== false,
        enableEditing: col.editable === true,
        muiEditTextFieldProps: col.muiEditTextFieldProps,
        Cell: col.renderCell
          ? ({ cell, row }) => col.renderCell({ 
              row: row.original, 
              value: cell.getValue(), 
              field: col.field, 
              id: row.original.id 
            })
          : ({ cell }) => {
              const val = cell.getValue();
              return val == null ? '' : String(val);
            },
      }
    })
  }, [columns])

  const [columnOrder, setColumnOrder] = useState(() => mrtColumns.map(c => c.id))

  // Sync column order if columns change entirely
  useEffect(() => {
    setColumnOrder((prev) => {
      const newIds = mrtColumns.map(c => c.id)
      const filteredPrev = prev.filter(id => newIds.includes(id))
      const added = newIds.filter(id => !filteredPrev.includes(id))
      return [...filteredPrev, ...added]
    })
  }, [mrtColumns])

  // Convert MUI pagination model to MRT
  const pagination = useMemo(() => ({
    pageIndex: paginationModel?.page || 0,
    pageSize: paginationModel?.pageSize || 20,
  }), [paginationModel])

  const setPagination = (updater) => {
    if (onPaginationModelChange) {
      const newVal = typeof updater === 'function' ? updater(pagination) : updater
      onPaginationModelChange({
        page: newVal.pageIndex,
        pageSize: newVal.pageSize
      })
    }
  }

  // Convert MUI sort model to MRT
  const sorting = useMemo(() => {
    if (!sortModel || sortModel.length === 0) return []
    return sortModel.map(s => ({
      id: s.field,
      desc: s.sort === 'desc'
    }))
  }, [sortModel])

  const setSorting = (updater) => {
    if (onSortModelChange) {
      const newVal = typeof updater === 'function' ? updater(sorting) : updater
      const muiSort = newVal.map(s => ({
        field: s.id,
        sort: s.desc ? 'desc' : 'asc'
      }))
      onSortModelChange(muiSort)
    }
  }

  // Convert row selection
  const rowSelection = useMemo(() => {
    if (!rowSelectionModel) return {}
    return rowSelectionModel.reduce((acc, id) => {
      acc[id] = true
      return acc
    }, {})
  }, [rowSelectionModel])

  const setRowSelection = (updater) => {
    if (onRowSelectionModelChange) {
      const newVal = typeof updater === 'function' ? updater(rowSelection) : updater
      onRowSelectionModelChange(Object.keys(newVal).filter(k => newVal[k]))
    }
  }

  const table = useMaterialReactTable({
    columns: mrtColumns,
    data: rows || [],
    enableColumnOrdering: true, // Native drag and drop columns
    enableColumnResizing: true, // Allows manually dragging column width
    manualPagination: true,
    manualSorting: true,
    rowCount: rowCount || 0,
    state: {
      isLoading: loading,
      pagination,
      sorting,
      rowSelection,
      columnOrder,
    },
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    onColumnOrderChange: setColumnOrder,
    enableRowSelection: checkboxSelection,
    enableSelectAll: checkboxSelection,
    getRowId: (row) => row.id,
    enableTopToolbar: false,
    enableBottomToolbar: true,
    enableColumnFilters: false,
    enableFilters: false,
    enableGlobalFilter: false,
    enableEditing: true,
    editDisplayMode: 'cell',
    muiEditTextFieldProps: ({ cell, row, column }) => {
      const colProps = column.columnDef.muiEditTextFieldProps;
      const customProps = typeof colProps === 'function' ? colProps({cell, row, column}) : colProps || {};
      
      return {
        ...customProps,
        onBlur: async (event) => {
          if (!rest.processRowUpdate) return;
          const newValue = event.target.value;
          const oldValue = cell.getValue();
          if (newValue === oldValue) return;
          
          const oldRow = row.original;
          const newRow = { ...oldRow, [column.id]: newValue };
          
          try {
            const updatedRow = await rest.processRowUpdate(newRow, oldRow);
            Object.assign(row.original, updatedRow);
          } catch (error) {
            if (rest.onProcessRowUpdateError) {
              rest.onProcessRowUpdateError(error);
            }
            event.target.value = oldValue;
          }
          
          if (customProps.onBlur) {
             customProps.onBlur(event);
          }
        }
      }
    },
    muiTablePaperProps: {
      elevation: 0,
      sx: { 
        border: '1px solid rgba(31, 41, 55, 0.08)',
        height: autoHeight ? 'auto' : '100%',
        display: 'flex',
        flexDirection: 'column',
      }
    },
    muiTableContainerProps: {
      sx: {
        flex: 1,
        minHeight: autoHeight ? undefined : 0,
      }
    },
    muiTableHeadCellProps: {
      sx: {
        backgroundColor: 'rgba(15, 118, 110, 0.06)',
        verticalAlign: 'top',
        '& .Mui-TableHeadCell-Content': {
          flexDirection: 'column',
          alignItems: 'flex-start',
        },
        '& .Mui-TableHeadCell-Content-Labels': {
          paddingBottom: '4px',
        }
      }
    },
    renderEmptyRowsFallback: () => (
      <Box sx={{ p: 3, textAlign: 'center' }}>{emptyMessage}</Box>
    )
  })

  return (
    <Box sx={autoHeight ? {} : { height: '100%', width: '100%' }}>
      <MaterialReactTable table={table} />
    </Box>
  )
}

export default DynamicDataTable
