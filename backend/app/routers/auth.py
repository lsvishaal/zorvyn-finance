import uuid
from typing import Annotated

import aiosqlite
from fastapi import APIRouter, Depends, HTTPException, status

from app.database import get_db
from app.middleware.auth import create_access_token
from app.middleware.rbac import require_admin
from app.models.auth import LoginRequest, Token
from app.models.user import UserCreate, UserInDB
from app.services import user_service

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login", response_model=dict)
async def login(
    data: LoginRequest,
    db: Annotated[aiosqlite.Connection, Depends(get_db)],
) -> dict:
    user = await user_service.get_by_email(db, data.email)
    if not user or not user_service.verify_password(data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
        )
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Account is inactive")

    # Write audit log
    await db.execute(
        "INSERT INTO audit_log (id, user_id, action, resource) VALUES (?, ?, ?, ?)",
        (str(uuid.uuid4()), user.id, "login", "auth"),
    )
    await db.commit()

    token = create_access_token({
        "user_id": user.id,
        "email": user.email,
        "full_name": user.full_name,
        "role": user.role,
    })
    return {"success": True, "data": Token(access_token=token).model_dump()}


@router.post("/register", response_model=dict, status_code=status.HTTP_201_CREATED)
async def register(
    data: UserCreate,
    db: Annotated[aiosqlite.Connection, Depends(get_db)],
    _: Annotated[UserInDB, Depends(require_admin)],
) -> dict:
    existing = await user_service.get_by_email(db, data.email)
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered")

    user = await user_service.create(db, data)
    await db.execute(
        "INSERT INTO audit_log (id, user_id, action, resource) VALUES (?, ?, ?, ?)",
        (str(uuid.uuid4()), user.id, "register", "users"),
    )
    await db.commit()

    return {"success": True, "data": user.model_dump()}
