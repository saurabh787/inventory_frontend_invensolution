import api from './api'

export async function getRemovedParts({ page = 0, size = 20, search = '' } = {}) {
  const params = new URLSearchParams()
  params.set('page', String(page))
  params.set('size', String(size))
  params.set('sort', 'partNumber,asc')

  if (search.trim()) {
    params.set('search', search.trim())
  }

  const response = await api.get(`/removed-parts?${params.toString()}`)
  return response.data
}

export async function addRemovedPart({ partNumber, reason }) {
  const response = await api.post('/removed-parts', { partNumber, reason })
  return response.data
}

export async function updateRemovedPart(id, { partNumber, reason }) {
  const response = await api.put(`/removed-parts/${id}`, { partNumber, reason })
  return response.data
}

export async function toggleRemovedPart(id, active) {
  const response = await api.patch(`/removed-parts/${id}/toggle?active=${active}`)
  return response.data
}

export async function deleteRemovedPart(id) {
  await api.delete(`/removed-parts/${id}`)
}

export async function uploadRemovedPartsFile(file, onProgress) {
  const formData = new FormData()
  formData.append('file', file)

  const response = await api.post('/removed-parts/upload', formData, {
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
