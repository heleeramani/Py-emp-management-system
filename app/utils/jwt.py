from datetime import datetime, timedelta, timezone
from typing import Optional
from jose import jwt, JWTError
from app.config import settings
from app.models.user_model import User, RoleEnum


def _build_token_payload(user: User) -> dict:
    admin_id = user.id if user.role == RoleEnum.admin else user.admin_id
    return {
        "sub": str(user.id),
        "role": user.role.value,
        "admin_id": str(admin_id) if admin_id is not None else None,
    }


def create_access_token(user: User) -> str:
    to_encode = _build_token_payload(user)
    expire = datetime.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire, "type": "access"})
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def create_refresh_token(user: User) -> str:
    to_encode = _build_token_payload(user)
    expire = datetime.now(timezone.utc) + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    to_encode.update({"exp": expire, "type": "refresh"})
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def decode_token(token: str) -> Optional[dict]:
    try:
        return jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
    except JWTError:
        return None
