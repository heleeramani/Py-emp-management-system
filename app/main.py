from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.openapi.utils import get_openapi
from app.routes import auth_routes, department_routes, employee_routes, task_routes

app = FastAPI(
    title="Employee Management System API",
    description=(
        "JWT Bearer authentication. Login via POST /api/auth/login, then send "
        "`Authorization: Bearer <access_token>` on protected routes."
    ),
    version="1.0.0",
)

app.include_router(auth_routes.router)
app.include_router(department_routes.router)
app.include_router(employee_routes.router)
app.include_router(task_routes.router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def custom_openapi():
    if app.openapi_schema:
        return app.openapi_schema

    schema = get_openapi(
        title=app.title,
        version=app.version,
        description=app.description,
        routes=app.routes,
    )

    schema.setdefault("components", {}).setdefault("securitySchemes", {})["BearerAuth"] = {
        "type": "http",
        "scheme": "bearer",
        "bearerFormat": "JWT",
        "description": "Paste the access_token from POST /api/auth/login",
    }

    public_paths = {
        "/",
        "/api/auth/register",
        "/api/auth/login",
        "/api/auth/refresh",
        "/docs",
        "/openapi.json",
        "/redoc",
    }

    for path, methods in schema.get("paths", {}).items():
        if path in public_paths:
            continue
        for method in methods.values():
            if isinstance(method, dict):
                method.setdefault("security", [{"BearerAuth": []}])

    app.openapi_schema = schema
    return app.openapi_schema


app.openapi = custom_openapi


@app.get("/")
def root():
    return {
        "message": "Employee Management System API running",
        "docs": "/docs",
        "auth": "POST /api/auth/login → use access_token as Bearer token",
    }
