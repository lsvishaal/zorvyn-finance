from typing import Annotated

import aiosqlite
from fastapi import APIRouter, Depends

from app.database import get_db
from app.middleware.rbac import require_any
from app.models.user import UserInDB
from app.services import analytics_service

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/summary", response_model=dict)
async def get_summary(
    db: Annotated[aiosqlite.Connection, Depends(get_db)],
    _: Annotated[UserInDB, Depends(require_any)],
) -> dict:
    data = await analytics_service.get_summary(db)
    return {"success": True, "data": data}


@router.get("/category-breakdown", response_model=dict)
async def get_category_breakdown(
    db: Annotated[aiosqlite.Connection, Depends(get_db)],
    _: Annotated[UserInDB, Depends(require_any)],
) -> dict:
    data = await analytics_service.get_category_breakdown(db)
    return {"success": True, "data": data}


@router.get("/monthly-trend", response_model=dict)
async def get_monthly_trend(
    db: Annotated[aiosqlite.Connection, Depends(get_db)],
    _: Annotated[UserInDB, Depends(require_any)],
) -> dict:
    data = await analytics_service.get_monthly_trend(db)
    return {"success": True, "data": data}


@router.get("/recent-activity", response_model=dict)
async def get_recent_activity(
    db: Annotated[aiosqlite.Connection, Depends(get_db)],
    _: Annotated[UserInDB, Depends(require_any)],
) -> dict:
    data = await analytics_service.get_recent_activity(db)
    return {"success": True, "data": data}
