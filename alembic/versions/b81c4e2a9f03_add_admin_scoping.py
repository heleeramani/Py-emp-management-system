"""add admin scoping for multi-tenant authorization

Revision ID: b81c4e2a9f03
Revises: a70a302b1de1
Create Date: 2026-07-06 11:40:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "b81c4e2a9f03"
down_revision: Union[str, Sequence[str], None] = "a70a302b1de1"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("users", sa.Column("admin_id", sa.Integer(), nullable=True))
    op.create_foreign_key("fk_users_admin_id", "users", "users", ["admin_id"], ["id"])

    op.add_column("departments", sa.Column("admin_id", sa.Integer(), nullable=True))
    op.create_foreign_key("fk_departments_admin_id", "departments", "users", ["admin_id"], ["id"])

    op.drop_constraint("departments_name_key", "departments", type_="unique")
    op.create_unique_constraint("uq_departments_admin_name", "departments", ["admin_id", "name"])


def downgrade() -> None:
    op.drop_constraint("uq_departments_admin_name", "departments", type_="unique")
    op.create_unique_constraint("departments_name_key", "departments", ["name"])

    op.drop_constraint("fk_departments_admin_id", "departments", type_="foreignkey")
    op.drop_column("departments", "admin_id")

    op.drop_constraint("fk_users_admin_id", "users", type_="foreignkey")
    op.drop_column("users", "admin_id")
