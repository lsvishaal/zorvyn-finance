import aiosqlite


async def get_summary(db: aiosqlite.Connection) -> dict:
    sql = """
        SELECT
            SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) AS total_income,
            SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS total_expenses,
            COUNT(*) AS record_count
        FROM records
    """
    async with db.execute(sql) as cursor:
        row = await cursor.fetchone()

    total_income = row["total_income"] or 0.0
    total_expenses = row["total_expenses"] or 0.0
    return {
        "total_income": round(total_income, 2),
        "total_expenses": round(total_expenses, 2),
        "net_balance": round(total_income - total_expenses, 2),
        "record_count": row["record_count"],
    }


async def get_category_breakdown(db: aiosqlite.Connection) -> list[dict]:
    sql = """
        SELECT
            category,
            type,
            SUM(amount) AS total
        FROM records
        GROUP BY category, type
        ORDER BY total DESC
    """
    async with db.execute(sql) as cursor:
        rows = await cursor.fetchall()

    # Calculate grand total for percentages
    grand_total = sum(r["total"] for r in rows) or 1.0
    return [
        {
            "category": r["category"],
            "type": r["type"],
            "total": round(r["total"], 2),
            "percentage": round((r["total"] / grand_total) * 100, 1),
        }
        for r in rows
    ]


async def get_monthly_trend(db: aiosqlite.Connection) -> list[dict]:
    sql = """
        SELECT
            strftime('%Y-%m', date) AS month,
            SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) AS income,
            SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS expense
        FROM records
        GROUP BY month
        ORDER BY month DESC
        LIMIT 12
    """
    async with db.execute(sql) as cursor:
        rows = await cursor.fetchall()

    return [
        {
            "month": r["month"],
            "income": round(r["income"], 2),
            "expense": round(r["expense"], 2),
            "net": round(r["income"] - r["expense"], 2),
        }
        for r in rows
    ]


async def get_recent_activity(db: aiosqlite.Connection) -> list[dict]:
    sql = """
        SELECT
            r.id,
            r.amount,
            r.type,
            r.category,
            r.description,
            r.date,
            r.created_at,
            u.full_name AS user_name,
            u.email AS user_email
        FROM records r
        JOIN users u ON r.user_id = u.id
        ORDER BY r.created_at DESC
        LIMIT 10
    """
    async with db.execute(sql) as cursor:
        rows = await cursor.fetchall()

    return [dict(r) for r in rows]
