import api from './api'

export async function getUsers() {
  const response = await api.get('/admin/users')
  return response.data
}

export async function createUser(data) {
  const response = await api.post('/admin/users', data)
  return response.data
}
