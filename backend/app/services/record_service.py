import uuid

import aiosqlite

from app.models.record import RecordCreate, RecordResponse, RecordUpdate


async def get_by_id(db: aiosqlite.Connection, record_id: str) -> RecordResponse | None:
    async with db.execute("SELECT * FROM records WHERE id = ?", (record_id,)) as cursor:
        row = await cursor.fetchone()
    return RecordResponse.model_validate(dict(row)) if row else None


async def list_with_filters(
    db: aiosqlite.Connection,
    *,
    type: str | None = None,
    category: str | None = None,
    start_date: str | None = None,
    end_date: str | None = None,
    limit: int = 50,
    offset: int = 0,
) -> tuple[list[RecordResponse], int]:
    conditions: list[str] = []
    params: list[str | int] = []

    if type:
        conditions.append("type = ?")
        params.append(type)
    if category:
        conditions.append("category = ?")
        params.append(category)
    if start_date:
        conditions.append("date >= ?")
        params.append(start_date)
    if end_date:
        conditions.append("date <= ?")
        params.append(end_date)

    where = f"WHERE {' AND '.join(conditions)}" if conditions else ""

    # Total count for pagination meta
    async with db.execute(f"SELECT COUNT(*) FROM records {where}", params) as cursor:
        total = (await cursor.fetchone())[0]

    params_with_page = [*params, limit, offset]
    sql = f"SELECT * FROM records {where} ORDER BY date DESC LIMIT ? OFFSET ?"
    async with db.execute(sql, params_with_page) as cursor:
        rows = await cursor.fetchall()

    return [RecordResponse.model_validate(dict(r)) for r in rows], total


async def create(db: aiosqlite.Connection, data: RecordCreate, user_id: str) -> RecordResponse:
    record_id = str(uuid.uuid4())
    await db.execute(
        "INSERT INTO records (id, user_id, amount, type, category, description, date) "
        "VALUES (?, ?, ?, ?, ?, ?, ?)",
        (record_id, user_id, data.amount, data.type.value, data.category, data.description, data.date),
    )
    await db.commit()
    return await get_by_id(db, record_id)  # type: ignore[return-value]


async def update(
    db: aiosqlite.Connection,
    record_id: str,
    data: RecordUpdate,
    *,
    owner_id: str | None = None,
) -> RecordResponse | None:
    """
    Update a record. If owner_id is provided, the UPDATE is scoped to that user
    (prevents analyst TOCTOU race via atomic WHERE clause).
    Returns None if record not found or ownership check failed.
    """
    fields = data.model_dump(exclude_none=True)
    if not fields:
        return await get_by_id(db, record_id)

    set_clause = ", ".join(f"{k} = ?" for k in fields)
    values = list(fields.values())

    if owner_id:
        sql = f"UPDATE records SET {set_clause} WHERE id = ? AND user_id = ?"
        values.extend([record_id, owner_id])
    else:
        sql = f"UPDATE records SET {set_clause} WHERE id = ?"
        values.append(record_id)

    cursor = await db.execute(sql, values)
    await db.commit()

    if cursor.rowcount == 0:
        return None
    return await get_by_id(db, record_id)


async def delete(db: aiosqlite.Connection, record_id: str) -> bool:
    cursor = await db.execute("DELETE FROM records WHERE id = ?", (record_id,))
    await db.commit()
    return cursor.rowcount > 0
