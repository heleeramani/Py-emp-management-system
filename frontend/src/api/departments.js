import { api } from './client'
import { ENDPOINTS } from './config'

export async function listDepartments() {
  const { data } = await api.get(ENDPOINTS.departments.list)
  return data
}

export async function getDepartment(id) {
  const { data } = await api.get(ENDPOINTS.departments.detail(id))
  return data
}

export async function createDepartment(payload) {
  const { data } = await api.post(ENDPOINTS.departments.list, payload)
  return data
}

export async function getDepartmentEmployees(id) {
  const { data } = await api.get(ENDPOINTS.departments.employees(id))
  return data
}
