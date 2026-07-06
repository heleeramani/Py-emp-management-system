from sqlalchemy.orm import Session
from app.models.user_model import User
from app.schemas.employee_schema import EmployeeCreate
from app.services.employee_service import create_employee, get_all_employees, get_employee_by_id


def create_employee_controller(db: Session, data: EmployeeCreate, admin: User):
    return create_employee(db, data, admin)


def list_employees_controller(db: Session, admin: User):
    return get_all_employees(db, admin.id)


def get_employee_controller(db: Session, employee_id: int, admin: User):
    return get_employee_by_id(db, employee_id, admin.id)
