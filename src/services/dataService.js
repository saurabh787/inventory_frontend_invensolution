import api from './api'

const dataEndpoints = {
  failPartClaims: '/data/fail-part-claims',
  jobCardData: '/data/job-card-data',
  serviceId: '/data/service-id',
  warehouseStock: '/data/warehouse-stock',
}

const filterEndpoints = {
  failPartClaims: '/data/fail-part-claims/filters',
  jobCardData: '/data/job-card-data/filters',
  serviceId: '/data/service-id/filters',
  warehouseStock: '/data/warehouse-stock/filters',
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
  if (!endpoint) {
    throw new Error(`Unknown filter source: ${dataKey}`)
  }

  const response = await api.get(endpoint)
  return response.data
}

export async function createDispatch(itemIds) {
  const response = await api.post('/dispatch', { itemIds })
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
