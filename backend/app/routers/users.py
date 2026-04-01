import uuid
from typing import Annotated

import aiosqlite
from fastapi import APIRouter, Depends, HTTPException, status

from app.database import get_db
from app.middleware.rbac import require_admin
from app.models.user import UserInDB, UserStatusUpdate
from app.services import user_service

router = APIRouter(prefix="/users", tags=["users"])


@router.get("", response_model=dict)
async def list_users(
    db: Annotated[aiosqlite.Connection, Depends(get_db)],
    _: Annotated[UserInDB, Depends(require_admin)],
) -> dict:
    users = await user_service.list_all(db)
    return {"success": True, "data": [u.model_dump() for u in users]}


@router.patch("/{user_id}/status", response_model=dict)
async def update_user_status(
    user_id: str,
    data: UserStatusUpdate,
    db: Annotated[aiosqlite.Connection, Depends(get_db)],
    current_user: Annotated[UserInDB, Depends(require_admin)],
) -> dict:
    user = await user_service.update_status(db, user_id, data.is_active)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    await db.execute(
        "INSERT INTO audit_log (id, user_id, action, resource) VALUES (?, ?, ?, ?)",
        (str(uuid.uuid4()), current_user.id, "update_status", f"users/{user_id}"),
    )
    await db.commit()

    return {"success": True, "data": user.model_dump()}
