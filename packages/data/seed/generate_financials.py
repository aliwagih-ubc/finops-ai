"""
Generate two periods of financial statements for flux analysis.
Amounts modeled on Opendoor's public 10-Q filings (scaled for demo).

Deliberately introduces material variances:
- Revenue decline (market softening)
- COGS increase (renovation cost inflation)
- Marketing spend decrease (budget cuts)
- Cloud infra increase (new platform features)
"""
import random
import sqlite3
import os

SEED = 44
random.seed(SEED)

# Format: (line_item, section, q2_base, (q3_mult_low, q3_mult_high))
LINE_ITEMS = [
    # Revenue
    ("Home Sales Revenue", "Revenue", 450_000_000, (0.82, 0.88)),
    ("Service Revenue", "Revenue", 15_000_000, (1.05, 1.15)),
    ("Marketplace Revenue", "Revenue", 8_000_000, (1.10, 1.20)),

    # COGS
    ("Cost of Homes Sold", "COGS", 380_000_000, (0.85, 0.90)),
    ("Renovation and Repair Costs", "COGS", 35_000_000, (1.15, 1.30)),
    ("Closing and Transaction Costs", "COGS", 18_000_000, (0.85, 0.92)),
    ("Holding Costs", "COGS", 12_000_000, (1.05, 1.15)),
    ("Inventory Valuation Adjustments", "COGS", 8_000_000, (1.20, 1.80)),

    # OpEx
    ("Marketing and Advertising", "OpEx", 25_000_000, (0.60, 0.75)),
    ("Sales Compensation", "OpEx", 18_000_000, (0.90, 1.00)),
    ("Engineering Salaries", "OpEx", 22_000_000, (1.02, 1.08)),
    ("Cloud Infrastructure", "OpEx", 8_000_000, (1.25, 1.45)),
    ("Software Licenses", "OpEx", 3_500_000, (1.00, 1.10)),
    ("Executive Compensation", "OpEx", 5_000_000, (1.00, 1.05)),
    ("Legal and Professional Fees", "OpEx", 6_000_000, (0.80, 1.40)),
    ("Insurance", "OpEx", 4_000_000, (1.05, 1.15)),
    ("Office and Facilities", "OpEx", 3_000_000, (0.95, 1.05)),
    ("Depreciation and Amortization", "OpEx", 7_000_000, (1.02, 1.08)),

    # Other
    ("Interest on Credit Facilities", "Other", 15_000_000, (1.10, 1.25)),
    ("Other Income (Expense)", "Other", -2_000_000, (0.50, 1.50)),
    ("Income Tax Expense", "Other", 1_000_000, (0.80, 1.20)),
]


def generate_financial_statements() -> list[dict]:
    rows = []
    for line_item, section, q2_base, (mult_low, mult_high) in LINE_ITEMS:
        q2_amount = round(q2_base * random.uniform(0.95, 1.05), 2)
        q3_amount = round(q2_amount * random.uniform(mult_low, mult_high), 2)

        rows.append({"period": "2025-Q2", "line_item": line_item, "section": section, "amount": q2_amount, "entity": "Opendoor"})
        rows.append({"period": "2025-Q3", "line_item": line_item, "section": section, "amount": q3_amount, "entity": "Opendoor"})

    return rows


def seed_financials(db_path: str):
    conn = sqlite3.connect(db_path)
    rows = generate_financial_statements()
    conn.executemany(
        """INSERT INTO financial_statements (period, line_item, section, amount, entity)
           VALUES (:period, :line_item, :section, :amount, :entity)""",
        rows,
    )
    conn.commit()
    print(f"  Seeded {len(rows)} financial statement rows")
    conn.close()
