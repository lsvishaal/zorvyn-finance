import re
from enum import StrEnum

from pydantic import BaseModel, Field, field_validator


class RecordType(StrEnum):
    income = "income"
    expense = "expense"


class RecordBase(BaseModel):
    amount: float = Field(..., gt=0)
    type: RecordType
    category: str = Field(..., min_length=1, max_length=50)
    description: str | None = None
    date: str = Field(..., description="ISO 8601 date: YYYY-MM-DD")

    @field_validator("date")
    @classmethod
    def validate_date_format(cls, v: str) -> str:
        if not re.match(r"^\d{4}-\d{2}-\d{2}$", v):
            raise ValueError("date must be in YYYY-MM-DD format")
        return v


class RecordCreate(RecordBase):
    pass


class RecordUpdate(BaseModel):
    amount: float | None = Field(None, gt=0)
    type: RecordType | None = None
    category: str | None = Field(None, min_length=1, max_length=50)
    description: str | None = None
    date: str | None = None

    @field_validator("date")
    @classmethod
    def validate_date_format(cls, v: str | None) -> str | None:
        if v is not None and not re.match(r"^\d{4}-\d{2}-\d{2}$", v):
            raise ValueError("date must be in YYYY-MM-DD format")
        return v


class RecordResponse(RecordBase):
    id: str
    user_id: str
    created_at: str

    model_config = {"from_attributes": True}
