from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.models.department_model import Department
from app.models.user_model import User
from app.schemas.department_schema import DepartmentCreate
from app.utils.authorization import get_admin_id, get_department_for_user


def create_department(db: Session, department_data: DepartmentCreate, admin: User) -> Department:
    existing = (
        db.query(Department)
        .filter(Department.name == department_data.name, Department.admin_id == admin.id)
        .first()
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Department already exists.",
        )

    new_department = Department(
        name=department_data.name,
        description=department_data.description,
        admin_id=admin.id,
    )
    db.add(new_department)
    db.commit()
    db.refresh(new_department)
    return new_department


def get_all_departments(db: Session, user: User):
    admin_id = get_admin_id(user)
    return db.query(Department).filter(Department.admin_id == admin_id).all()


def get_department_by_id(db: Session, department_id: int, user: User) -> Department:
    return get_department_for_user(db, department_id, user)
