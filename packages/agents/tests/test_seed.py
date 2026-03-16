import sqlite3
import tempfile
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "data", "seed"))
from chart_of_accounts import CHART_OF_ACCOUNTS


def test_chart_of_accounts_has_all_types():
    types = {row[2] for row in CHART_OF_ACCOUNTS}
    assert types == {"Asset", "Liability", "Equity", "Revenue", "Expense"}


def test_chart_of_accounts_codes_unique():
    codes = [row[0] for row in CHART_OF_ACCOUNTS]
    assert len(codes) == len(set(codes))


def test_seed_creates_tables():
    schema_path = os.path.join(
        os.path.dirname(__file__), "..", "..", "data", "seed", "schema.sql"
    )
    with tempfile.NamedTemporaryFile(suffix=".db", delete=False) as f:
        db_path = f.name

    try:
        conn = sqlite3.connect(db_path)
        with open(schema_path) as f:
            conn.executescript(f.read())

        tables = conn.execute(
            "SELECT name FROM sqlite_master WHERE type='table'"
        ).fetchall()
        table_names = {t[0] for t in tables}
        assert "chart_of_accounts" in table_names
        assert "transactions" in table_names
        assert "journal_entries" in table_names
        assert "bank_statements" in table_names
        assert "financial_statements" in table_names
        assert "invoices" in table_names
        assert "purchase_orders" in table_names
        conn.close()
    finally:
        os.unlink(db_path)
