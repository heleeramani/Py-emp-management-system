import { api } from './client'
import { ENDPOINTS } from './config'

export async function listEmployees() {
  const { data } = await api.get(ENDPOINTS.employees.list)
  return data
}

export async function createEmployee(payload) {
  const { data } = await api.post(ENDPOINTS.employees.create, payload)
  return data
}
