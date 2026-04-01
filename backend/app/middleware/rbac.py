from typing import Annotated

from fastapi import Depends, HTTPException, status

from app.middleware.auth import get_current_user
from app.models.user import UserInDB


def require_role(*roles: str):
    """
    Dependency factory for role-based access control.

    Usage:
        @router.get("/admin-only")
        async def endpoint(user: Annotated[UserInDB, Depends(require_role("admin"))]):
            ...
    """

    async def _check_role(
        current_user: Annotated[UserInDB, Depends(get_current_user)],
    ) -> UserInDB:
        if current_user.role not in roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Requires one of roles: {', '.join(roles)}",
            )
        return current_user

    return _check_role


# Convenience shortcuts
require_admin = require_role("admin")
require_analyst_or_admin = require_role("analyst", "admin")
require_any = require_role("viewer", "analyst", "admin")
