import api from './api'
import { NOTIFICATION_STATE_CHANGED_EVENT } from '../config/notificationConfig'

const dataEndpoints = {
  failPartClaims: '/data/fail-part-claims',
  jobCardData: '/data/job-card-data',
  serviceId: '/data/service-id',
  warehouseStock: '/data/warehouse-stock',
  totalStock: '/total-stock',
}

const filterEndpoints = {
  failPartClaims: '/data/fail-part-claims/filters',
  jobCardData: '/data/job-card-data/filters',
  serviceId: '/data/service-id/filters',
  warehouseStock: '/data/warehouse-stock/filters',
  totalStock: null, // No specific filter options endpoint needed currently
}

function appendValue(params, key, value) {
  if (value === undefined || value === null) {
    return
  }

  if (Array.isArray(value)) {
    value.filter(Boolean).forEach((item) => params.append(key, item))
    return
  }

  const trimmed = String(value).trim()
  if (trimmed) {
    params.append(key, trimmed)
  }
}

export function buildTableParams({ page, size, sort, filters }) {
  const params = new URLSearchParams()
  params.set('page', String(page))
  params.set('size', String(size))

  if (sort) {
    params.set('sort', sort)
  }

  Object.entries(filters || {}).forEach(([key, value]) => appendValue(params, key, value))
  return params
}

export async function getTableRows(dataKey, query) {
  const endpoint = dataEndpoints[dataKey]
  if (!endpoint) {
    throw new Error(`Unknown data table: ${dataKey}`)
  }

  const params = buildTableParams(query)
  const response = await api.get(`${endpoint}?${params.toString()}`)
  return response.data
}

export async function getTableFilterOptions(dataKey) {
  const endpoint = filterEndpoints[dataKey]
  if (endpoint === null) {
    return {} // No options
  }
  if (!endpoint) {
    throw new Error(`Unknown filter source: ${dataKey}`)
  }

  const response = await api.get(endpoint)
  return response.data
}

export async function createDispatch(itemIds) {
  const response = await api.post('/dispatch', { itemIds })
  window.dispatchEvent(new Event(NOTIFICATION_STATE_CHANGED_EVENT))
  return response.data
}

export async function getDispatches({ page = 0, size = 20, search = '', status = '' } = {}) {
  const params = new URLSearchParams()
  params.set('page', String(page))
  params.set('size', String(size))
  params.set('sort', 'createdAt,desc')

  if (search.trim()) {
    params.set('search', search.trim())
  }

  if (status.trim()) {
    params.set('status', status.trim())
  }

  const response = await api.get(`/dispatch?${params.toString()}`)
  return response.data
}

export async function getDispatchDetails(id) {
  const response = await api.get(`/dispatch/${id}`)
  return response.data
}

export async function getAdminDispatches({
  page = 0,
  size = 20,
  search = '',
  city = '',
  status = '',
  startDate = '',
  endDate = '',
} = {}) {
  const params = new URLSearchParams()
  params.set('page', String(page))
  params.set('size', String(size))
  params.set('sort', 'createdAt,desc')

  if (search.trim()) params.set('search', search.trim())
  if (city.trim()) params.set('city', city.trim())
  if (status.trim()) params.set('status', status.trim())
  if (startDate) params.set('startDate', startDate)
  if (endDate) params.set('endDate', endDate)

  const response = await api.get(`/admin/dispatches?${params.toString()}`)
  return response.data
}

export async function getAdminDispatchDetails(id) {
  const response = await api.get(`/admin/dispatches/${id}`)
  return response.data
}

export async function receiveDispatchItems(id, itemIds, remarks = '') {
  const response = await api.patch(`/admin/dispatches/${id}/receive`, { itemIds, remarks })
  window.dispatchEvent(new Event(NOTIFICATION_STATE_CHANGED_EVENT))
  return response.data
}

export async function getNotifications({ page = 0, size = 10 } = {}) {
  const params = new URLSearchParams()
  params.set('page', String(page))
  params.set('size', String(size))
  const response = await api.get(`/notifications?${params.toString()}`)
  return response.data
}

export async function getUnreadNotificationCount() {
  const response = await api.get('/notifications/unread-count')
  return response.data
}

export async function markNotificationRead(id) {
  const response = await api.patch(`/notifications/${id}/read`)
  window.dispatchEvent(new Event(NOTIFICATION_STATE_CHANGED_EVENT))
  return response.data
}

export function publicFileUrl(path) {
  if (!path) {
    return ''
  }

  if (/^https?:\/\//i.test(path)) {
    return path
  }

  const apiBaseUrl = api.defaults.baseURL || ''
  const publicBaseUrl = apiBaseUrl.replace(/\/api\/?$/, '')
  return `${publicBaseUrl}${path.startsWith('/') ? path : `/${path}`}`
}

export async function updateItemStatus(id, status, remarks = '') {
  const response = await api.put(`/fail-parts/${id}/status`, { status, remarks })
  return response.data
}

export async function getItemHistory(id) {
  const response = await api.get(`/fail-parts/${id}/history`)
  return response.data
}

export async function grantEditWindow(id, days) {
  const response = await api.post(`/fail-parts/${id}/edit-window`, { days })
  return response.data
}

export async function getStatusHistory() {
  const response = await api.get('/fail-parts/status-history')
  return response.data
}

export async function getSystemSettings() {
  const response = await api.get('/system-settings')
  return response.data
}

export async function updateSystemSettings(defaultEditableDays) {
  const response = await api.put('/system-settings', { defaultEditableDays })
  return response.data
}

export async function assignTotalStockSerial(id, serialNumber) {
  const params = new URLSearchParams()
  params.set('serialNumber', serialNumber)
  const response = await api.put(`/total-stock/${id}/serial?${params.toString()}`)
  return response.data
}

export async function assignTotalStockSerialDate(id, serialNumberDate) {
  const params = new URLSearchParams()
  params.set('serialNumberDate', serialNumberDate)
  const response = await api.put(`/total-stock/${id}/serial-date?${params.toString()}`)
  return response.data
}

export async function addWarehouseStock(data) {
  const response = await api.post('/data/warehouse-stock', data)
  return response.data
}

export async function bulkAssignTotalStockSerials(partNumber, serialNumbers) {
  const response = await api.post('/total-stock/bulk-serial', { partNumber, serialNumbers })
  return response.data
}

export async function syncTotalStock() {
  const response = await api.post('/total-stock/sync-all')
  return response.data
}

export async function createStockDispatch(dispatchData) {
  const response = await api.post('/stock/dispatch', dispatchData)
  window.dispatchEvent(new Event(NOTIFICATION_STATE_CHANGED_EVENT))
  return response.data
}
