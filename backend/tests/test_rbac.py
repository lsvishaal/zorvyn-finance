import pytest


async def test_admin_can_list_users(client, admin_token):
    res = await client.get("/api/users", headers={"Authorization": f"Bearer {admin_token}"})
    assert res.status_code == 200
    assert res.json()["success"] is True


async def test_analyst_cannot_list_users(client, analyst_token):
    res = await client.get("/api/users", headers={"Authorization": f"Bearer {analyst_token}"})
    assert res.status_code == 403


async def test_viewer_cannot_list_users(client, viewer_token):
    res = await client.get("/api/users", headers={"Authorization": f"Bearer {viewer_token}"})
    assert res.status_code == 403


async def test_unauthenticated_cannot_access_records(client):
    res = await client.get("/api/records")
    assert res.status_code == 401


async def test_unauthenticated_cannot_access_dashboard(client):
    res = await client.get("/api/dashboard/summary")
    assert res.status_code == 401


async def test_unauthenticated_cannot_access_users(client):
    res = await client.get("/api/users")
    assert res.status_code == 401


async def test_invalid_token_rejected(client):
    res = await client.get("/api/records", headers={"Authorization": "Bearer invalidtoken"})
    assert res.status_code == 401


async def test_admin_can_update_user_status(client, admin_token, db):
    from tests.conftest import _seed_user
    user_id = await _seed_user(db, "target@test.com", "pass1234", "viewer", "Target User")

    res = await client.patch(
        f"/api/users/{user_id}/status",
        json={"is_active": False},
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert res.status_code == 200
    assert res.json()["data"]["is_active"] is False


async def test_dashboard_accessible_by_all_roles(client, viewer_token, analyst_token, admin_token):
    for token in [viewer_token, analyst_token, admin_token]:
        res = await client.get("/api/dashboard/summary", headers={"Authorization": f"Bearer {token}"})
        assert res.status_code == 200
