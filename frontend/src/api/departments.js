import { api } from './client'

export async function listDepartments() {
  const { data } = await api.get('/api/departments/')
  return data
}

export async function getDepartment(id) {
  const { data } = await api.get(`/api/departments/${id}`)
  return data
}

export async function createDepartment(payload) {
  const { data } = await api.post('/api/departments/', payload)
  return data
}

export async function getDepartmentEmployees(id) {
  const { data } = await api.get(`/api/departments/${id}/employees`)
  return data
}
