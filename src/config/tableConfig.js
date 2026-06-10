import React from 'react'
import { Chip } from '@mui/material'

const dateCell = (field, headerName, width = 140) => ({
  field,
  headerName,
  width,
  renderCell: (params) => {
    if (!params.value) {
      return '—'
    }

    return new Intl.DateTimeFormat('en-GB', {
      dateStyle: 'medium',
      timeStyle: params.value instanceof Date || String(params.value).includes('T') ? 'short' : undefined,
    }).format(new Date(params.value))
  },
})

const numberCell = (field, headerName, width = 120) => ({
  field,
  headerName,
  width,
  align: 'right',
  headerAlign: 'right',
  renderCell: (params) => (params.value == null ? '—' : Number(params.value).toLocaleString()),
})

export const tableConfig = {
  failPartClaims: {
    key: 'failPartClaims',
    label: 'Fail Part Claims',
    route: '/data/fail-part-claims',
    apiKey: 'failPartClaims',
    defaultSort: [{ field: 'recordDate', sort: 'desc' }],
    defaultPageSize: 20,
    columns: [
      dateCell('recordDate', 'Date', 120),
      { field: 'jobCardNumber', headerName: 'JC Number', width: 150 },
      { field: 'partNumber', headerName: 'Part Number', width: 140 },
      { field: 'partName', headerName: 'Part Name', flex: 1, minWidth: 180 },
      { field: 'claimType', headerName: 'Claim Type', width: 130 },
      numberCell('quantity', 'Qty', 90),
      numberCell('amount', 'Amount', 120),
      { field: 'city', headerName: 'City', width: 140 },
      { field: 'vehicleNumber', headerName: 'Vehicle Number', width: 150 },
      { field: 'chassisNumber', headerName: 'Chassis Number', width: 160 },
      { field: 'status', headerName: 'Status', width: 150 },
      { field: 'editableUntil', headerName: 'Edit Allowed Until', width: 220 },
      { field: 'tag', headerName: 'Tag', width: 120 },
      {
        field: 'validRecord',
        headerName: 'Validity',
        width: 120,
        renderCell: (params) => React.createElement(Chip, {
          label: params.value ? 'Valid' : 'Invalid',
          size: 'small',
          color: params.value ? 'success' : 'error',
          variant: 'outlined'
        })
      },
      { field: 'validationErrors', headerName: 'Validation Errors', width: 220, renderCell: (params) => params.value || '—' },
      { field: 'dispatchStatus', headerName: 'Dispatch', width: 130 },
      dateCell('uploadedAt', 'Uploaded At', 180),
    ],
    filters: [
      { key: 'cities', type: 'multiselect', label: 'Cities', optionsKey: 'cities', placeholder: 'All cities' },
      { key: 'claimTypes', type: 'multiselect', label: 'Claim Types', optionsKey: 'claimTypes', placeholder: 'All claim types' },
      { key: 'startDate', type: 'date', label: 'Start Date' },
      { key: 'endDate', type: 'date', label: 'End Date' },
      { key: 'tag', type: 'text', label: 'Tag', placeholder: 'Open, Closed, etc.' },
      {
        key: 'validRecord',
        type: 'select',
        label: 'Record Status',
        options: [
          { value: '', label: 'All' },
          { value: 'true', label: 'Valid' },
          { value: 'false', label: 'Invalid' },
        ],
      },
    ],
    defaultFilters: {
      search: '',
      cities: [],
      claimTypes: [],
      startDate: '',
      endDate: '',
      tag: '',
      validRecord: '',
    },
    optionsEndpointKey: 'failPartClaims',
    emptyMessage: 'No fail-part records found for the current filters.',
  },
  jobCardData: {
    key: 'jobCardData',
    label: 'Job Card Data',
    route: '/data/job-card-data',
    apiKey: 'jobCardData',
    defaultSort: [{ field: 'jobCardCreatedDate', sort: 'desc' }],
    defaultPageSize: 20,
    columns: [
      { field: 'jcNumber', headerName: 'JC #', width: 140 },
      dateCell('jobCardCreatedDate', 'Created Date', 140),
      { field: 'status', headerName: 'Status', width: 120 },
      dateCell('jobCardClosedDate', 'Closed Date', 140),
      { field: 'serviceType', headerName: 'Service Type', width: 150 },
      { field: 'srStatus', headerName: 'SR Status', width: 130 },
      { field: 'serviceAdvisorId', headerName: 'Advisor ID', width: 130 },
      { field: 'vehicleRegistrationNo', headerName: 'Vehicle No', width: 140 },
      { field: 'chassisNo', headerName: 'Chassis No', width: 160 },
      { field: 'model', headerName: 'Model', width: 160 },
      dateCell('createdAt', 'Created At', 180),
    ],
    filters: [
      { key: 'search', type: 'search', label: 'Search', placeholder: 'JC number, chassis, model, or vehicle number' },
      { key: 'status', type: 'multiselect', label: 'Status', optionsKey: 'status', placeholder: 'All statuses' },
      { key: 'model', type: 'multiselect', label: 'Model', optionsKey: 'model', placeholder: 'All models' },
      { key: 'serviceType', type: 'multiselect', label: 'Service Type', optionsKey: 'serviceType', placeholder: 'All service types' },
      { key: 'startDate', type: 'date', label: 'Start Date' },
      { key: 'endDate', type: 'date', label: 'End Date' },
    ],
    defaultFilters: {
      search: '',
      status: [],
      model: [],
      serviceType: [],
      startDate: '',
      endDate: '',
    },
    optionsEndpointKey: 'jobCardData',
    emptyMessage: 'No job card records found for the current filters.',
  },
  serviceId: {
    key: 'serviceId',
    label: 'Service ID',
    route: '/data/service-id',
    apiKey: 'serviceId',
    defaultSort: [{ field: 'userId', sort: 'asc' }],
    defaultPageSize: 20,
    columns: [
      { field: 'userId', headerName: 'User ID', width: 140 },
      { field: 'externalStatus', headerName: 'External Status', width: 150 },
      { field: 'usingPerson', headerName: 'Using Person', width: 180 },
      { field: 'remarks', headerName: 'Remarks', flex: 1, minWidth: 200 },
      { field: 'location', headerName: 'Location', width: 140 },
      { field: 'station', headerName: 'Station', width: 140 },
      dateCell('createdAt', 'Created At', 180),
    ],
    filters: [
      { key: 'search', type: 'search', label: 'Search', placeholder: 'User ID, using person, location, or station' },
      { key: 'usingPerson', type: 'text', label: 'Using Person', placeholder: 'Search by person' },
      { key: 'location', type: 'multiselect', label: 'Location', optionsKey: 'location', placeholder: 'All locations' },
      { key: 'station', type: 'multiselect', label: 'Station', optionsKey: 'station', placeholder: 'All stations' },
    ],
    defaultFilters: {
      search: '',
      usingPerson: '',
      location: [],
      station: [],
    },
    optionsEndpointKey: 'serviceId',
    emptyMessage: 'No service ID records found for the current filters.',
  },
  warehouseStock: {
    key: 'warehouseStock',
    label: 'Warehouse Stock',
    route: '/data/warehouse-stock',
    apiKey: 'warehouseStock',
    defaultSort: [{ field: 'skuCode', sort: 'asc' }],
    defaultPageSize: 20,
    columns: [
      { field: 'skuCode', headerName: 'Part No', width: 140 },
      { field: 'productName', headerName: 'Part Name', flex: 1, minWidth: 200 },
      { field: 'warehouseCode', headerName: 'Warehouse', width: 140 },
      numberCell('availableQuantity', 'Quantity', 120),
      dateCell('lastUpdated', 'Last Updated', 140),
    ],
    filters: [
      { key: 'search', type: 'search', label: 'Search', placeholder: 'Part no, name, or warehouse' },
      { key: 'warehouseCode', type: 'multiselect', label: 'Warehouse', optionsKey: 'warehouseCode', placeholder: 'All warehouses' },
      { key: 'minQuantity', type: 'number', label: 'Min Qty', placeholder: '0' },
      { key: 'maxQuantity', type: 'number', label: 'Max Qty', placeholder: '100' },
    ],
    defaultFilters: {
      search: '',
      warehouseCode: [],
      minQuantity: '',
      maxQuantity: '',
    },
    optionsEndpointKey: 'warehouseStock',
    emptyMessage: 'No warehouse stock rows found for the current filters.',
  },
  totalStock: {
    key: 'totalStock',
    label: 'Total Stock (Master)',
    route: '/data/total-stock',
    apiKey: 'totalStock',
    defaultSort: [{ field: 'id', sort: 'desc' }],
    defaultPageSize: 20,
    columns: [
      { field: 'id', headerName: 'ID', width: 90 },
      { field: 'partNumber', headerName: 'Part Number', width: 140 },
      { field: 'sourceType', headerName: 'Source', width: 130 },
      numberCell('quantity', 'Qty', 90),
      { field: 'serialNumber', headerName: 'Serial Number', width: 180 },
      dateCell('serialNumberDate', 'Serial Date', 160),
      {
        field: 'claimType',
        headerName: 'Claim Type',
        width: 130,
        renderCell: (params) => params.row.failPart?.claimType || '—'
      },
      {
        field: 'amount',
        headerName: 'Amount',
        width: 120,
        align: 'right',
        headerAlign: 'right',
        renderCell: (params) => {
          const val = params.row.failPart?.amount;
          return val == null ? '—' : Number(val).toLocaleString();
        }
      },
      {
        field: 'city',
        headerName: 'City',
        width: 140,
        renderCell: (params) => params.row.failPart?.city || '—'
      },
      {
        field: 'vehicleNumber',
        headerName: 'Vehicle',
        width: 140,
        renderCell: (params) => params.row.failPart?.vehicleNumber || '—'
      },
      {
        field: 'chassisNumber',
        headerName: 'Chassis',
        width: 160,
        renderCell: (params) => params.row.failPart?.chassisNumber || '—'
      },
      {
        field: 'jobCardNumber',
        headerName: 'JC Number',
        width: 140,
        renderCell: (params) => params.row.failPart?.jobCardNumber || '—'
      },
      {
        field: 'claimStatus',
        headerName: 'Claim Status',
        width: 140,
        renderCell: (params) => params.row.failPart?.status || '—'
      },
      { field: 'status', headerName: 'Stock Status', width: 140 },
      { field: 'dispatchStatus', headerName: 'Dispatch Status', width: 150 },
      dateCell('dispatchDate', 'Dispatch Date', 160),
      { field: 'dispatchPacking', headerName: 'Dispatch Packing', width: 160 },
      { field: 'dispatchSlipNo', headerName: 'Dispatch Slip No', width: 160 },
      { field: 'dispatchLrNumber', headerName: 'Dispatch LR Number', width: 160 },
      numberCell('dispatchTotalQty', 'Dispatch Total Qty', 160),
      numberCell('dispatchTotalWeight', 'Dispatch Total Weight', 160),
      dateCell('dispatchLrDate', 'Dispatch LR Date', 160),
    ],
    filters: [
      { key: 'search', type: 'search', label: 'Search', placeholder: 'Part number or serial' },
      {
        key: 'status',
        type: 'select',
        label: 'Status',
        options: [
          { value: '', label: 'All' },
          { value: 'AVAILABLE', label: 'Available' },
          { value: 'REMOVED_FROM_SERVICE', label: 'Removed From Service' },
          { value: 'DISPATCHED', label: 'Dispatched' },
        ],
      },
    ],
    defaultFilters: {
      search: '',
      status: '',
    },
    optionsEndpointKey: 'totalStock',
    emptyMessage: 'No total stock items found for the current filters.',
  },
}

export const tableOrder = ['totalStock', 'failPartClaims', 'jobCardData', 'serviceId', 'warehouseStock']

const routeParamToTableKey = {
  'fail-part-claims': 'failPartClaims',
  'job-card-data': 'jobCardData',
  'service-id': 'serviceId',
  'warehouse-stock': 'warehouseStock',
  'total-stock': 'totalStock',
}

export function isSupportedDataType(dataType) {
  return Boolean(routeParamToTableKey[dataType] || tableConfig[dataType])
}

export function getTableConfig(dataType) {
  const resolvedKey = routeParamToTableKey[dataType] || dataType
  return tableConfig[resolvedKey] || tableConfig.failPartClaims
}
