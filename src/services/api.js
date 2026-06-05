import axios from 'axios'
import { AUTH_SESSION_CHANGED_EVENT, AUTH_STORAGE_KEY } from '../config/authConfig'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
})

api.interceptors.request.use((config) => {
  const storedSession = localStorage.getItem(AUTH_STORAGE_KEY)
  if (storedSession) {
    try {
      const session = JSON.parse(storedSession)
      if (session?.token) {
        config.headers = config.headers || {}
        config.headers.Authorization = `Bearer ${session.token}`
      }
    } catch {
      localStorage.removeItem(AUTH_STORAGE_KEY)
    }
  }

  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(AUTH_STORAGE_KEY)
      window.dispatchEvent(new Event(AUTH_SESSION_CHANGED_EVENT))
    }

    return Promise.reject(error)
  }
)

const uploadEndpoints = {
  failParts: '/upload/fail-parts',
  warehouseStock: '/upload/warehouse-stock',
  jobCard: '/upload/job-card',
  serviceId: '/upload/service-id',
}

export const testBackend = async () => {
  const response = await api.get('/test')
  return response.data
}

export const getUploadBatches = async () => {
  const response = await api.get('/upload/batches')
  return response.data
}

export const getFilterCities = async () => {
  const response = await api.get('/filters/cities')
  return response.data
}

export const getFilterClaimTypes = async () => {
  const response = await api.get('/filters/claim-types')
  return response.data
}

export const getSearchDebug = async (filters) => {
  const params = new URLSearchParams()

  Object.entries(filters || {}).forEach(([key, value]) => {
    if (value === undefined || value === null) return

    if (Array.isArray(value)) {
      const joined = value.filter(Boolean).join(',')
      if (joined) params.set(key, joined)
      return
    }

    if (String(value).trim() !== '') {
      params.set(key, value)
    }
  })

  const response = await api.get(`/debug/search?${params.toString()}`)
  return response.data
}

export const getFailParts = async ({ page, size, sort, filters }) => {
  const params = new URLSearchParams()

  params.set('page', String(page))
  params.set('size', String(size))

  if (sort) {
    params.set('sort', sort)
  }

  Object.entries(filters || {}).forEach(([key, value]) => {
    if (value === undefined || value === null) return

    if (Array.isArray(value)) {
      const joined = value.filter(Boolean).join(',')
      if (joined) params.set(key, joined)
      return
    }

    if (String(value).trim() !== '') {
      params.set(key, value)
    }
  })

  const response = await api.get(`/fail-parts?${params.toString()}`)
  return response.data
}

export const uploadInventoryFile = async (uploadKey, file, onProgress) => {
  const endpoint = uploadEndpoints[uploadKey]
  if (!endpoint) {
    throw new Error(`Unknown upload type: ${uploadKey}`)
  }

  const formData = new FormData()
  formData.append('file', file)

  const response = await api.post(endpoint, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress: (progressEvent) => {
      if (!progressEvent.total || !onProgress) {
        return
      }

      const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total)
      onProgress(percent)
    },
  })

  return response.data
}

export default api
