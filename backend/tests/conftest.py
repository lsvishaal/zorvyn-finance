"""
Test configuration and fixtures.

Critical: all tests share ONE aiosqlite connection per test function,
injected via app.dependency_overrides[get_db]. A new :memory: connection
per request would produce an empty DB each time.
"""

import uuid

import aiosqlite
import bcrypt
import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient

from app.database import _CREATE_TABLES_SQL, get_db
from app.main import app


@pytest_asyncio.fixture
async def db():
    """In-memory SQLite connection for a single test."""
    async with aiosqlite.connect(":memory:") as connection:
        connection.row_factory = aiosqlite.Row
        await connection.execute("PRAGMA foreign_keys = ON")
        await connection.executescript(_CREATE_TABLES_SQL)
        await connection.commit()
        yield connection


@pytest_asyncio.fixture
async def client(db):
    """HTTPX async client with app dependency override for the test DB."""

    async def override_get_db():
        yield db

    app.dependency_overrides[get_db] = override_get_db
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac
    app.dependency_overrides.clear()


async def _seed_user(db: aiosqlite.Connection, email: str, password: str, role: str, full_name: str) -> str:
    uid = str(uuid.uuid4())
    pwd_hash = bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()
    await db.execute(
        "INSERT INTO users (id, email, password_hash, full_name, role) VALUES (?, ?, ?, ?, ?)",
        (uid, email, pwd_hash, full_name, role),
    )
    await db.commit()
    return uid


async def _get_token(client: AsyncClient, email: str, password: str) -> str:
    res = await client.post("/api/auth/login", json={"email": email, "password": password})
    return res.json()["data"]["access_token"]


@pytest_asyncio.fixture
async def admin_token(client, db):
    await _seed_user(db, "admin@test.com", "password123", "admin", "Admin User")
    return await _get_token(client, "admin@test.com", "password123")


@pytest_asyncio.fixture
async def analyst_token(client, db):
    await _seed_user(db, "analyst@test.com", "password123", "analyst", "Analyst User")
    return await _get_token(client, "analyst@test.com", "password123")


@pytest_asyncio.fixture
async def viewer_token(client, db):
    await _seed_user(db, "viewer@test.com", "password123", "viewer", "Viewer User")
    return await _get_token(client, "viewer@test.com", "password123")
