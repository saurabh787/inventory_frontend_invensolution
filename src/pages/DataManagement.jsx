import { useEffect } from 'react'
import { Alert, Chip, Stack, Typography } from '@mui/material'
import { useNavigate, useParams } from 'react-router-dom'
import SectionCard from '../components/SectionCard'
import DataTypeButtons from '../components/data/DataTypeButtons'
import TableFilters from '../components/data/TableFilters'
import DynamicDataTable from '../components/data/DynamicDataTable'
import { getTableConfig, isSupportedDataType } from '../config/tableConfig'
import { useAuth } from '../contexts/AuthContext'
import { useTableData } from '../hooks/useTableData'

function DataManagement() {
  const { dataType } = useParams()
  const navigate = useNavigate()
  const { accessibleDataTypes, defaultRoute, role } = useAuth()
  const config = getTableConfig(dataType)
  const tableState = useTableData(config)
  const hiddenFilterKeys = role === 'CITY_USER' ? ['cities'] : []
  const isAuthorizedType = accessibleDataTypes.includes(config.key)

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
        <TableFilters
          config={config}
          filters={tableState.filters}
          filterOptions={tableState.filterOptions}
          onChange={handleFilterChange}
          hiddenFilterKeys={hiddenFilterKeys}
        />
        <Typography color="text.secondary" sx={{ mt: 2 }}>
          Filters update results in place. The backend receives only the current slice of rows for the selected table.
        </Typography>
      </SectionCard>

      <SectionCard eyebrow="Results" title={config.label} action={<Chip label={`${tableState.rowCount.toLocaleString()} rows`} size="small" variant="outlined" />}>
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
      </SectionCard>
    </Stack>
  )
}

export default DataManagement