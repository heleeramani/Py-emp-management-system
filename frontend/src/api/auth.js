import { api } from './client'

export async function login(email, password) {
  const { data } = await api.post('/api/auth/login', { email, password })
  return data
}

export async function register(payload) {
  const { data } = await api.post('/api/auth/register', payload)
  return data
}

export async function getMe() {
  const { data } = await api.get('/api/auth/me')
  return data
}

export function saveTokens(access, refresh) {
  localStorage.setItem('access_token', access)
  localStorage.setItem('refresh_token', refresh)
}

export function clearTokens() {
  localStorage.removeItem('access_token')
  localStorage.removeItem('refresh_token')
}

export function hasToken() {
  return !!localStorage.getItem('access_token')
}
