import pytest

_RECORD = {
    "amount": 1500.0,
    "type": "income",
    "category": "salary",
    "description": "Monthly pay",
    "date": "2024-06-01",
}


async def test_create_record_as_analyst(client, analyst_token):
    res = await client.post(
        "/api/records",
        json=_RECORD,
        headers={"Authorization": f"Bearer {analyst_token}"},
    )
    assert res.status_code == 201
    body = res.json()
    assert body["success"] is True
    assert body["data"]["amount"] == 1500.0
    assert body["data"]["category"] == "salary"


async def test_create_record_as_viewer_forbidden(client, viewer_token):
    res = await client.post(
        "/api/records",
        json=_RECORD,
        headers={"Authorization": f"Bearer {viewer_token}"},
    )
    assert res.status_code == 403


async def test_list_records_viewer(client, viewer_token):
    res = await client.get("/api/records", headers={"Authorization": f"Bearer {viewer_token}"})
    assert res.status_code == 200
    body = res.json()
    assert body["success"] is True
    assert "data" in body
    assert "meta" in body


async def test_list_records_filter_by_type(client, analyst_token):
    # Create one income and one expense
    await client.post("/api/records", json={**_RECORD, "type": "income"}, headers={"Authorization": f"Bearer {analyst_token}"})
    await client.post("/api/records", json={**_RECORD, "type": "expense", "category": "rent"}, headers={"Authorization": f"Bearer {analyst_token}"})

    res = await client.get("/api/records?type=income", headers={"Authorization": f"Bearer {analyst_token}"})
    assert res.status_code == 200
    records = res.json()["data"]
    assert all(r["type"] == "income" for r in records)


async def test_list_records_unauthenticated(client):
    res = await client.get("/api/records")
    assert res.status_code == 401


async def test_update_own_record_as_analyst(client, analyst_token):
    create_res = await client.post(
        "/api/records", json=_RECORD, headers={"Authorization": f"Bearer {analyst_token}"}
    )
    record_id = create_res.json()["data"]["id"]

    res = await client.put(
        f"/api/records/{record_id}",
        json={"amount": 2000.0},
        headers={"Authorization": f"Bearer {analyst_token}"},
    )
    assert res.status_code == 200
    assert res.json()["data"]["amount"] == 2000.0


async def test_update_other_record_as_analyst_forbidden(client, analyst_token, admin_token, db):
    # Admin creates a record
    admin_create = await client.post(
        "/api/records", json=_RECORD, headers={"Authorization": f"Bearer {admin_token}"}
    )
    record_id = admin_create.json()["data"]["id"]

    # Analyst tries to update it
    res = await client.put(
        f"/api/records/{record_id}",
        json={"amount": 999.0},
        headers={"Authorization": f"Bearer {analyst_token}"},
    )
    assert res.status_code == 403


async def test_delete_record_as_admin(client, admin_token):
    create_res = await client.post(
        "/api/records", json=_RECORD, headers={"Authorization": f"Bearer {admin_token}"}
    )
    record_id = create_res.json()["data"]["id"]

    res = await client.delete(f"/api/records/{record_id}", headers={"Authorization": f"Bearer {admin_token}"})
    assert res.status_code == 204


async def test_delete_record_as_analyst_forbidden(client, analyst_token):
    create_res = await client.post(
        "/api/records", json=_RECORD, headers={"Authorization": f"Bearer {analyst_token}"}
    )
    record_id = create_res.json()["data"]["id"]

    res = await client.delete(f"/api/records/{record_id}", headers={"Authorization": f"Bearer {analyst_token}"})
    assert res.status_code == 403


async def test_invalid_amount_rejected(client, analyst_token):
    res = await client.post(
        "/api/records",
        json={**_RECORD, "amount": -100},
        headers={"Authorization": f"Bearer {analyst_token}"},
    )
    assert res.status_code == 422
