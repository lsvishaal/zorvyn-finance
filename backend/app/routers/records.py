import uuid
from typing import Annotated

import aiosqlite
from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.database import get_db
from app.middleware.rbac import require_admin, require_analyst_or_admin, require_any
from app.models.record import RecordCreate, RecordUpdate
from app.models.user import UserInDB
from app.services import record_service

router = APIRouter(prefix="/records", tags=["records"])


@router.get("", response_model=dict)
async def list_records(
    db: Annotated[aiosqlite.Connection, Depends(get_db)],
    _: Annotated[UserInDB, Depends(require_any)],
    type: str | None = None,
    category: str | None = None,
    start_date: str | None = None,
    end_date: str | None = None,
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
) -> dict:
    records, total = await record_service.list_with_filters(
        db,
        type=type,
        category=category,
        start_date=start_date,
        end_date=end_date,
        limit=limit,
        offset=offset,
    )
    return {
        "success": True,
        "data": [r.model_dump() for r in records],
        "meta": {"total": total, "limit": limit, "offset": offset},
    }


@router.post("", response_model=dict, status_code=status.HTTP_201_CREATED)
async def create_record(
    data: RecordCreate,
    db: Annotated[aiosqlite.Connection, Depends(get_db)],
    current_user: Annotated[UserInDB, Depends(require_analyst_or_admin)],
) -> dict:
    record = await record_service.create(db, data, current_user.id)
    await db.execute(
        "INSERT INTO audit_log (id, user_id, action, resource) VALUES (?, ?, ?, ?)",
        (str(uuid.uuid4()), current_user.id, "create", f"records/{record.id}"),
    )
    await db.commit()
    return {"success": True, "data": record.model_dump()}


@router.put("/{record_id}", response_model=dict)
async def update_record(
    record_id: str,
    data: RecordUpdate,
    db: Annotated[aiosqlite.Connection, Depends(get_db)],
    current_user: Annotated[UserInDB, Depends(require_analyst_or_admin)],
) -> dict:
    # Analysts can only update their own records; admins can update any
    owner_id = current_user.id if current_user.role == "analyst" else None

    # Verify record exists first (to distinguish 404 from 403)
    existing = await record_service.get_by_id(db, record_id)
    if not existing:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Record not found")
    if owner_id and existing.user_id != owner_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Cannot edit records you don't own",
        )

    record = await record_service.update(db, record_id, data, owner_id=owner_id)
    if not record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Record not found")

    await db.execute(
        "INSERT INTO audit_log (id, user_id, action, resource) VALUES (?, ?, ?, ?)",
        (str(uuid.uuid4()), current_user.id, "update", f"records/{record_id}"),
    )
    await db.commit()
    return {"success": True, "data": record.model_dump()}


@router.delete("/{record_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_record(
    record_id: str,
    db: Annotated[aiosqlite.Connection, Depends(get_db)],
    current_user: Annotated[UserInDB, Depends(require_admin)],
) -> None:
    deleted = await record_service.delete(db, record_id)
    if not deleted:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Record not found")

    await db.execute(
        "INSERT INTO audit_log (id, user_id, action, resource) VALUES (?, ?, ?, ?)",
        (str(uuid.uuid4()), current_user.id, "delete", f"records/{record_id}"),
    )
    await db.commit()
