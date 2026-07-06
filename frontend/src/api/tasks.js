import { api } from './client'

export async function listTasks() {
  const { data } = await api.get('/api/tasks/')
  return data
}

export async function listMyTasks() {
  const { data } = await api.get('/api/tasks/my-tasks')
  return data
}

export async function createTask(payload) {
  const { data } = await api.post('/api/tasks/', payload)
  return data
}

export async function updateTaskStatus(taskId, status) {
  const { data } = await api.patch(`/api/tasks/${taskId}/status`, { status })
  return data
}

export async function updateTask(taskId, payload) {
  const { data } = await api.patch(`/api/tasks/${taskId}`, payload)
  return data
}

export async function reassignTask(taskId, assigned_to_id) {
  const { data } = await api.patch(`/api/tasks/${taskId}/reassign`, { assigned_to_id })
  return data
}

export async function deleteTask(taskId) {
  await api.delete(`/api/tasks/${taskId}`)
}
