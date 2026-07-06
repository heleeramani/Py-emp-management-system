from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.models.user_model import User, RoleEnum
from app.models.department_model import Department
from app.models.task_model import Task


def get_admin_id(user: User) -> int:
    if user.role == RoleEnum.admin:
        return user.id
    if user.admin_id is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account is not linked to an organization",
        )
    return user.admin_id


def ensure_admin(user: User) -> User:
    if user.role != RoleEnum.admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to perform this action",
        )
    return user


def get_employee_for_admin(db: Session, employee_id: int, admin_id: int) -> User:
    employee = (
        db.query(User)
        .filter(
            User.id == employee_id,
            User.role == RoleEnum.employee,
            User.admin_id == admin_id,
        )
        .first()
    )
    if not employee:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee not found")
    return employee


def get_department_for_user(db: Session, department_id: int, user: User) -> Department:
    admin_id = get_admin_id(user)
    department = (
        db.query(Department)
        .filter(Department.id == department_id, Department.admin_id == admin_id)
        .first()
    )
    if not department:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Department not found")
    return department


def get_task_for_user(db: Session, task_id: int, user: User) -> Task:
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")

    if user.role == RoleEnum.employee:
        if task.assigned_to_id != user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only view tasks assigned to you",
            )
        return task

    if task.created_by_id != user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")
    return task
