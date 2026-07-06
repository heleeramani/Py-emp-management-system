# Employee Management System — API Reference

Base URL examples:
- Local: `http://127.0.0.1:8000`
- Production: `https://employee-management-system-xo06.onrender.com`

## Authentication

All protected endpoints require:

```http
Authorization: Bearer <access_token>
```

`Bearer` is case-insensitive (`bearer` also works).

### Flow

1. **Register admin** (public) → `POST /api/auth/register`
2. **Login** → get `access_token` + `refresh_token`
3. **Use access_token** on every protected request
4. **Refresh** when access token expires → `POST /api/auth/refresh`

> Employees cannot self-register. An admin creates them via `POST /api/employees/`.

---

## 1. Auth

### Register admin (public)

```bash
curl --location 'http://127.0.0.1:8000/api/auth/register' \
--header 'Content-Type: application/json' \
--data '{
  "name": "Admin User",
  "email": "admin@example.com",
  "password": "123456",
  "role": "admin"
}'
```

### Login (public)

```bash
curl --location 'http://127.0.0.1:8000/api/auth/login' \
--header 'Content-Type: application/json' \
--data '{
  "email": "admin@example.com",
  "password": "123456"
}'
```

Response:
```json
{
  "access_token": "eyJ...",
  "refresh_token": "eyJ...",
  "token_type": "bearer"
}
```

Save `access_token` as `TOKEN` for next requests.

### Get current user (protected)

```bash
curl --location 'http://127.0.0.1:8000/api/auth/me' \
--header 'Authorization: Bearer TOKEN'
```

### Refresh token (public)

```bash
curl --location 'http://127.0.0.1:8000/api/auth/refresh' \
--header 'Content-Type: application/json' \
--data '{
  "refresh_token": "YOUR_REFRESH_TOKEN"
}'
```

### Admin-only test (admin token required)

```bash
curl --location 'http://127.0.0.1:8000/api/auth/admin-only' \
--header 'Authorization: Bearer ADMIN_TOKEN'
```

---

## 2. Departments

### Create department (admin only)

```bash
curl --location 'http://127.0.0.1:8000/api/departments/' \
--header 'Authorization: Bearer ADMIN_TOKEN' \
--header 'Content-Type: application/json' \
--data '{
  "name": "HR",
  "description": "Human Resource"
}'
```

### List departments (admin + employee)

```bash
curl --location 'http://127.0.0.1:8000/api/departments/' \
--header 'Authorization: Bearer TOKEN'
```

### Get department by ID

```bash
curl --location 'http://127.0.0.1:8000/api/departments/1' \
--header 'Authorization: Bearer TOKEN'
```

### Get employees in department

```bash
curl --location 'http://127.0.0.1:8000/api/departments/1/employees' \
--header 'Authorization: Bearer TOKEN'
```

---

## 3. Employees (admin only)

### Create employee

```bash
curl --location 'http://127.0.0.1:8000/api/employees/' \
--header 'Authorization: Bearer ADMIN_TOKEN' \
--header 'Content-Type: application/json' \
--data '{
  "name": "Riya Shah",
  "email": "riya@example.com",
  "password": "123456",
  "department_id": 1
}'
```

### List employees

```bash
curl --location 'http://127.0.0.1:8000/api/employees/' \
--header 'Authorization: Bearer ADMIN_TOKEN'
```

### Get employee by ID

```bash
curl --location 'http://127.0.0.1:8000/api/employees/2' \
--header 'Authorization: Bearer ADMIN_TOKEN'
```

---

## 4. Tasks

### Create task (admin only)

```bash
curl --location 'http://127.0.0.1:8000/api/tasks/' \
--header 'Authorization: Bearer ADMIN_TOKEN' \
--header 'Content-Type: application/json' \
--data '{
  "title": "Learning Python",
  "description": "Learn and making demo",
  "assigned_to_id": 2
}'
```

### List all tasks (admin only — only your org's tasks)

```bash
curl --location 'http://127.0.0.1:8000/api/tasks/' \
--header 'Authorization: Bearer ADMIN_TOKEN'
```

### My tasks (employee only)

```bash
curl --location 'http://127.0.0.1:8000/api/tasks/my-tasks' \
--header 'Authorization: Bearer EMPLOYEE_TOKEN'
```

### Get task by ID

```bash
curl --location 'http://127.0.0.1:8000/api/tasks/1' \
--header 'Authorization: Bearer TOKEN'
```

### Update task status (employee only)

```bash
curl --location --request PATCH 'http://127.0.0.1:8000/api/tasks/1/status' \
--header 'Authorization: Bearer EMPLOYEE_TOKEN' \
--header 'Content-Type: application/json' \
--data '{ "status": "completed" }'
```

Status values: `pending` | `completed`

### Update task (admin only)

```bash
curl --location --request PATCH 'http://127.0.0.1:8000/api/tasks/1' \
--header 'Authorization: Bearer ADMIN_TOKEN' \
--header 'Content-Type: application/json' \
--data '{ "title": "Updated title" }'
```

### Reassign task (admin only)

```bash
curl --location --request PATCH 'http://127.0.0.1:8000/api/tasks/1/reassign' \
--header 'Authorization: Bearer ADMIN_TOKEN' \
--header 'Content-Type: application/json' \
--data '{ "assigned_to_id": 3 }'
```

### Delete task (admin only)

```bash
curl --location --request DELETE 'http://127.0.0.1:8000/api/tasks/1' \
--header 'Authorization: Bearer ADMIN_TOKEN'
```

---

## Authorization rules

| Endpoint | Admin | Employee |
|---|---|---|
| POST /api/auth/register | Public (admin only role) | — |
| POST /api/auth/login | Public | Public |
| GET /api/auth/me | Yes | Yes |
| GET /api/auth/admin-only | Yes | No (403) |
| Departments CRUD | Yes (own org) | Read only (own org) |
| Employees CRUD | Yes (own org) | No (403) |
| Tasks list/create/edit/delete | Yes (own org) | No (403) |
| GET /api/tasks/my-tasks | No (403) | Yes |
| PATCH /api/tasks/{id}/status | No (403) | Yes (own tasks) |

Each admin only sees data they created (departments, employees, tasks).

---

## Swagger UI

Open `http://127.0.0.1:8000/docs`

1. Call `POST /api/auth/login`
2. Copy `access_token` from response
3. Click **Authorize** (top right)
4. Paste: `Bearer <access_token>` or just the token (Swagger adds Bearer)
5. Test protected endpoints

---

## Common errors

| Status | Meaning |
|---|---|
| 401 | Missing, invalid, or expired token |
| 403 | Valid token but wrong role or not your data |
| 404 | Resource not found or not in your organization |

## Employee login flow

1. Admin creates employee → `POST /api/employees/`
2. Employee logs in → `POST /api/auth/login` with their email/password
3. Employee uses token → `GET /api/tasks/my-tasks`, `PATCH /api/tasks/{id}/status`
