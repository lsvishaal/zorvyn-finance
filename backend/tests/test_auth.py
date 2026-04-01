import pytest


async def test_login_valid_credentials(client, db):
    from tests.conftest import _seed_user
    await _seed_user(db, "user@test.com", "pass1234", "viewer", "Test User")

    res = await client.post("/api/auth/login", json={"email": "user@test.com", "password": "pass1234"})
    assert res.status_code == 200
    body = res.json()
    assert body["success"] is True
    assert "access_token" in body["data"]
    assert body["data"]["token_type"] == "bearer"


async def test_login_wrong_password(client, db):
    from tests.conftest import _seed_user
    await _seed_user(db, "user@test.com", "pass1234", "viewer", "Test User")

    res = await client.post("/api/auth/login", json={"email": "user@test.com", "password": "wrongpass"})
    assert res.status_code == 401


async def test_login_unknown_email(client):
    res = await client.post("/api/auth/login", json={"email": "nobody@test.com", "password": "pass1234"})
    assert res.status_code == 401


async def test_register_as_admin(client, admin_token):
    res = await client.post(
        "/api/auth/register",
        json={"email": "newuser@test.com", "password": "newpass123", "full_name": "New User", "role": "viewer"},
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert res.status_code == 201
    body = res.json()
    assert body["success"] is True
    assert body["data"]["email"] == "newuser@test.com"


async def test_register_as_viewer_forbidden(client, viewer_token):
    res = await client.post(
        "/api/auth/register",
        json={"email": "another@test.com", "password": "newpass123", "full_name": "Another User"},
        headers={"Authorization": f"Bearer {viewer_token}"},
    )
    assert res.status_code == 403


async def test_register_duplicate_email(client, admin_token):
    payload = {"email": "dup@test.com", "password": "pass1234", "full_name": "Dup User"}
    await client.post("/api/auth/register", json=payload, headers={"Authorization": f"Bearer {admin_token}"})
    res = await client.post("/api/auth/register", json=payload, headers={"Authorization": f"Bearer {admin_token}"})
    assert res.status_code == 409
