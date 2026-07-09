/** Production backend (Render). Override with VITE_API_URL for local backend. */
export const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'https://py-emp-management-system.onrender.com'

export const ENDPOINTS = {
  auth: {
    register: '/api/auth/register',
    login: '/api/auth/login',
    refresh: '/api/auth/refresh',
    me: '/api/auth/me',
    adminOnly: '/api/auth/admin-only',
  },
  departments: {
    list: '/api/departments/',
    detail: (id) => `/api/departments/${id}`,
    employees: (id) => `/api/departments/${id}/employees`,
  },
  employees: {
    list: '/api/employees/',
    create: '/api/employees/',
  },
  tasks: {
    list: '/api/tasks/',
    myTasks: '/api/tasks/my-tasks',
    detail: (id) => `/api/tasks/${id}`,
    status: (id) => `/api/tasks/${id}/status`,
    reassign: (id) => `/api/tasks/${id}/reassign`,
  },
}
