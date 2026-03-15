"""
Seed the SQLite database with schema + all synthetic data.
Run: python3 packages/data/seed/seed_all.py
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))

import sqlite3
from chart_of_accounts import CHART_OF_ACCOUNTS
from generate_transactions import seed_transactions
from generate_bank_gl import seed_bank_gl
from generate_financials import seed_financials
from generate_invoices import seed_invoices

DB_PATH = os.getenv(
    "DB_PATH",
    os.path.join(os.path.dirname(__file__), "..", "..", "agents", "finops.db"),
)
SCHEMA_PATH = os.path.join(os.path.dirname(__file__), "schema.sql")


def seed_schema(conn: sqlite3.Connection):
    with open(SCHEMA_PATH) as f:
        conn.executescript(f.read())


def seed_chart_of_accounts(conn: sqlite3.Connection):
    conn.executemany(
        "INSERT OR IGNORE INTO chart_of_accounts (account_code, account_name, account_type, category, parent_code) VALUES (?, ?, ?, ?, ?)",
        CHART_OF_ACCOUNTS,
    )
    conn.commit()
    print(f"  Seeded {len(CHART_OF_ACCOUNTS)} accounts")


def seed():
    os.makedirs(os.path.dirname(os.path.abspath(DB_PATH)), exist_ok=True)
    conn = sqlite3.connect(DB_PATH)

    print(f"Seeding {DB_PATH}...")
    seed_schema(conn)
    seed_chart_of_accounts(conn)
    conn.close()

    seed_transactions(DB_PATH)
    seed_bank_gl(DB_PATH)
    seed_financials(DB_PATH)
    seed_invoices(DB_PATH)
    print("Done.")


if __name__ == "__main__":
    seed()
