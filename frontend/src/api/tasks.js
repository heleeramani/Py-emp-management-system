import { api } from './client'
import { ENDPOINTS } from './config'

export async function listTasks() {
  const { data } = await api.get(ENDPOINTS.tasks.list)
  return data
}

export async function listMyTasks() {
  const { data } = await api.get(ENDPOINTS.tasks.myTasks)
  return data
}

export async function createTask(payload) {
  const { data } = await api.post(ENDPOINTS.tasks.list, payload)
  return data
}

export async function updateTaskStatus(taskId, status) {
  const { data } = await api.patch(ENDPOINTS.tasks.status(taskId), { status })
  return data
}

export async function updateTask(taskId, payload) {
  const { data } = await api.patch(ENDPOINTS.tasks.detail(taskId), payload)
  return data
}

export async function reassignTask(taskId, assigned_to_id) {
  const { data } = await api.patch(ENDPOINTS.tasks.reassign(taskId), { assigned_to_id })
  return data
}

export async function deleteTask(taskId) {
  await api.delete(ENDPOINTS.tasks.detail(taskId))
}
