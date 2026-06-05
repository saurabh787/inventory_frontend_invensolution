/* eslint-disable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */
import { useEffect, useMemo, useState } from 'react'
import { getTableFilterOptions, getTableRows } from '../services/dataService'

export function useTableData(tableConfig) {
  const [rows, setRows] = useState([])
  const [rowCount, setRowCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filters, setFilters] = useState(tableConfig.defaultFilters)
  const [filterOptions, setFilterOptions] = useState({})
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: tableConfig.defaultPageSize || 20 })
  const [sortModel, setSortModel] = useState(tableConfig.defaultSort || [])
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    // Reset state when the user switches table types so each data view keeps its own defaults.
    setFilters(tableConfig.defaultFilters)
    setPaginationModel({ page: 0, pageSize: tableConfig.defaultPageSize || 20 })
    setSortModel(tableConfig.defaultSort || [])
  }, [tableConfig])

  useEffect(() => {
    let active = true

    const loadOptions = async () => {
      try {
        const options = await getTableFilterOptions(tableConfig.optionsEndpointKey)
        if (active) {
          setFilterOptions(options || {})
        }
      } catch {
        if (active) {
          setFilterOptions({})
        }
      }
    }

    loadOptions()

    return () => {
      active = false
    }
  }, [tableConfig.optionsEndpointKey])

  useEffect(() => {
    let active = true
    const timeoutId = window.setTimeout(() => {
      const loadRows = async () => {
        try {
          setLoading(true)
          setError('')

          const sort = sortModel.length > 0 ? `${sortModel[0].field},${sortModel[0].sort}` : undefined
          const response = await getTableRows(tableConfig.apiKey, {
            page: paginationModel.page,
            size: paginationModel.pageSize,
            sort,
            filters,
          })

          if (!active) {
            return
          }

          setRows(response.content || [])
          setRowCount(response.totalElements || 0)
        } catch (fetchError) {
          if (active) {
            setError(fetchError.response?.data?.message || fetchError.message || 'Unable to load data.')
          }
        } finally {
          if (active) {
            setLoading(false)
          }
        }
      }

      loadRows()
    }, 250)

    return () => {
      active = false
      window.clearTimeout(timeoutId)
    }
  }, [filters, paginationModel.page, paginationModel.pageSize, sortModel, tableConfig.apiKey, reloadKey])

  useEffect(() => {
    if (paginationModel.page !== 0) {
      setPaginationModel((current) => ({ ...current, page: 0 }))
    }
  }, [filters])

  const querySummary = useMemo(
    () => ({
      loading,
      error,
      rows,
      rowCount,
      filters,
      setFilters,
      filterOptions,
      paginationModel,
      setPaginationModel,
      sortModel,
      setSortModel,
      refresh: () => setReloadKey((current) => current + 1),
    }),
    [error, filterOptions, filters, loading, paginationModel, rowCount, rows, sortModel]
  )

  return querySummary
}
