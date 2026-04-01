"""
Seed script: creates 3 demo users and 75 financial records.

Run via: make seed   (or: cd backend && uv run python -m app.utils.seed)

Demo credentials:
  admin@zorvyn.dev   / admin123    (role: admin)
  analyst@zorvyn.dev / analyst123  (role: analyst)
  viewer@zorvyn.dev  / viewer123   (role: viewer)
"""

import asyncio
import random
import uuid
from datetime import date, timedelta

import aiosqlite
import bcrypt

from app.config import settings
from app.database import init_db

_USERS = [
    {"email": "admin@zorvyn.dev", "password": "admin123", "role": "admin", "full_name": "Adam Admin"},
    {"email": "analyst@zorvyn.dev", "password": "analyst123", "role": "analyst", "full_name": "Alice Analyst"},
    {"email": "viewer@zorvyn.dev", "password": "viewer123", "role": "viewer", "full_name": "Vincent Viewer"},
]

_INCOME_CATEGORIES = ["salary", "freelance", "investment", "bonus", "rental"]
_EXPENSE_CATEGORIES = ["rent", "utilities", "food", "transport", "healthcare", "entertainment", "taxes", "insurance"]

_DESCRIPTIONS = {
    "salary": ["Monthly salary", "Base pay", "Regular salary deposit"],
    "freelance": ["Client project", "Consulting fee", "Contract work"],
    "investment": ["Dividend payout", "Stock sale", "Fund distribution"],
    "bonus": ["Q3 performance bonus", "Year-end bonus", "Referral bonus"],
    "rental": ["Property rental income", "Airbnb payout"],
    "rent": ["Monthly rent", "Apartment rent"],
    "utilities": ["Electricity bill", "Water & gas", "Internet bill"],
    "food": ["Grocery run", "Restaurant", "Meal delivery"],
    "transport": ["Fuel", "Cab fare", "Metro pass", "Car service"],
    "healthcare": ["Pharmacy", "Doctor visit", "Health insurance premium"],
    "entertainment": ["Streaming subscription", "Concert tickets", "Games"],
    "taxes": ["Quarterly tax payment", "Tax filing fee"],
    "insurance": ["Car insurance", "Life insurance premium"],
}

_AMOUNT_RANGES = {
    "salary": (3000, 8000),
    "freelance": (500, 3000),
    "investment": (100, 2000),
    "bonus": (500, 5000),
    "rental": (800, 2000),
    "rent": (800, 2500),
    "utilities": (50, 300),
    "food": (20, 400),
    "transport": (10, 200),
    "healthcare": (30, 500),
    "entertainment": (10, 150),
    "taxes": (500, 3000),
    "insurance": (50, 300),
}


async def seed() -> None:
    import os
    os.makedirs("data", exist_ok=True)

    await init_db()

    async with aiosqlite.connect(settings.database_url) as db:
        db.row_factory = aiosqlite.Row

        # Clear existing data
        await db.execute("DELETE FROM audit_log")
        await db.execute("DELETE FROM records")
        await db.execute("DELETE FROM users")

        # Insert users
        user_ids: list[str] = []
        for u in _USERS:
            uid = str(uuid.uuid4())
            user_ids.append(uid)
            pwd_hash = bcrypt.hashpw(u["password"].encode(), bcrypt.gensalt()).decode()
            await db.execute(
                "INSERT INTO users (id, email, password_hash, full_name, role) VALUES (?, ?, ?, ?, ?)",
                (uid, u["email"], pwd_hash, u["full_name"], u["role"]),
            )

        # Insert 75 records spread over past 180 days
        today = date.today()
        for i in range(75):
            record_date = today - timedelta(days=random.randint(0, 180))
            is_income = random.random() < 0.4  # ~40% income, 60% expense
            category = random.choice(_INCOME_CATEGORIES if is_income else _EXPENSE_CATEGORIES)
            record_type = "income" if is_income else "expense"
            lo, hi = _AMOUNT_RANGES[category]
            amount = round(random.uniform(lo, hi), 2)
            desc = random.choice(_DESCRIPTIONS[category])

            await db.execute(
                "INSERT INTO records (id, user_id, amount, type, category, description, date) "
                "VALUES (?, ?, ?, ?, ?, ?, ?)",
                (
                    str(uuid.uuid4()),
                    random.choice(user_ids),
                    amount,
                    record_type,
                    category,
                    f"{desc} #{i + 1}",
                    str(record_date),
                ),
            )

        await db.commit()

    print("✓ Seeded: 3 users, 75 records")
    print()
    print("Demo credentials:")
    for u in _USERS:
        print(f"  {u['email']:30s} / {u['password']}  ({u['role']})")


if __name__ == "__main__":
    asyncio.run(seed())
