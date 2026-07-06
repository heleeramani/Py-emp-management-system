import { api } from './client'

export async function listEmployees() {
  const { data } = await api.get('/api/employees/')
  return data
}

export async function createEmployee(payload) {
  const { data } = await api.post('/api/employees/', payload)
  return data
}
