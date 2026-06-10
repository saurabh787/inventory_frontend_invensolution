import api from './api'

export const generateExport = async (exportRequest) => {
  const response = await api.post('/export/generate', exportRequest, {
    responseType: 'blob', // Important for downloading files
  })

  // Extract filename from Content-Disposition header if possible
  let filename = 'Inventory_Export.xlsx'
  const disposition = response.headers['content-disposition']
  if (disposition && disposition.indexOf('attachment') !== -1) {
    const filenameRegex = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/
    const matches = filenameRegex.exec(disposition)
    if (matches != null && matches[1]) {
      filename = matches[1].replace(/['"]/g, '')
    }
  }

  // Create download link and click it
  const url = window.URL.createObjectURL(new Blob([response.data]))
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  link.parentNode.removeChild(link)
  window.URL.revokeObjectURL(url)
}
