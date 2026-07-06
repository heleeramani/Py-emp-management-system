from sqlalchemy.orm import Session
from app.models.user_model import User
from app.schemas.department_schema import DepartmentCreate
from app.services.department_service import create_department, get_all_departments, get_department_by_id


def create_department_controller(db: Session, data: DepartmentCreate, admin: User):
    return create_department(db, data, admin)


def list_departments_controller(db: Session, user: User):
    return get_all_departments(db, user)


def get_department_controller(db: Session, department_id: int, user: User):
    return get_department_by_id(db, department_id, user)
