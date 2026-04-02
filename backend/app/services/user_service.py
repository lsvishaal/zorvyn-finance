import uuid

import aiosqlite
import bcrypt

from app.models.user import UserCreate, UserInDB, UserResponse


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode(), hashed.encode())


async def get_by_id(db: aiosqlite.Connection, user_id: str) -> UserInDB | None:
    async with db.execute("SELECT * FROM users WHERE id = ?", (user_id,)) as cursor:
        row = await cursor.fetchone()
    return UserInDB.model_validate(dict(row)) if row else None


async def get_by_email(db: aiosqlite.Connection, email: str) -> UserInDB | None:
    async with db.execute("SELECT * FROM users WHERE email = ?", (email,)) as cursor:
        row = await cursor.fetchone()
    return UserInDB.model_validate(dict(row)) if row else None


async def list_all(db: aiosqlite.Connection) -> list[UserResponse]:
    async with db.execute("SELECT * FROM users ORDER BY created_at DESC") as cursor:
        rows = await cursor.fetchall()
    return [UserResponse.model_validate(dict(r)) for r in rows]


async def create(db: aiosqlite.Connection, data: UserCreate) -> UserResponse:
    user_id = str(uuid.uuid4())
    pwd_hash = hash_password(data.password)
    await db.execute(
        "INSERT INTO users (id, email, password_hash, full_name, role) VALUES (?, ?, ?, ?, ?)",
        (user_id, data.email, pwd_hash, data.full_name, data.role.value),
    )
    await db.commit()
    user = await get_by_id(db, user_id)
    return UserResponse.model_validate(user.model_dump())  # type: ignore[union-attr]


async def update_status(db: aiosqlite.Connection, user_id: str, is_active: bool) -> UserResponse | None:
    await db.execute(
        "UPDATE users SET is_active = ? WHERE id = ?",
        (1 if is_active else 0, user_id),
    )
    await db.commit()
    user = await get_by_id(db, user_id)
    return UserResponse.model_validate(user.model_dump()) if user else None
