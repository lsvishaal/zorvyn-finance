from enum import StrEnum

from pydantic import BaseModel, EmailStr, Field


class UserRole(StrEnum):
    viewer = "viewer"
    analyst = "analyst"
    admin = "admin"


class UserBase(BaseModel):
    email: EmailStr
    full_name: str = Field(..., min_length=1, max_length=100)


class UserCreate(UserBase):
    password: str = Field(..., min_length=8)
    role: UserRole = UserRole.viewer


class UserResponse(UserBase):
    id: str
    role: UserRole
    is_active: bool
    created_at: str

    model_config = {"from_attributes": True}


class UserInDB(UserResponse):
    password_hash: str


class UserStatusUpdate(BaseModel):
    is_active: bool
