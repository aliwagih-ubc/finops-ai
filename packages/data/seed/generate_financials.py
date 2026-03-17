"""
Generate four periods (Q1-Q4 2025) of financial statements for flux analysis.
Amounts modeled on Opendoor's public 10-K/10-Q filings (scaled ~1/3 for demo).

Quarter-over-quarter multipliers reflect iBuying seasonality:
- Q2: Spring peak (strongest home-buying season)
- Q3: Summer (still strong, slight decline from peak)
- Q4: Fall/winter slowdown
"""
import random
import sqlite3
import os

SEED = 44
random.seed(SEED)

# Quarterly base amounts (scaled ~1/3 from Opendoor actuals)
# Source: Opendoor Technologies Inc. 10-Q filings, FY2024
Q1_BASE = {
    # Revenue
    "Home Sales Revenue": ("Revenue", 420_000_000),
    "Service Revenue": ("Revenue", 12_000_000),
    "Marketplace Revenue": ("Revenue", 6_500_000),

    # COGS
    "Cost of Homes Sold": ("COGS", 388_000_000),
    "Renovation and Repair Costs": ("COGS", 28_000_000),
    "Closing and Transaction Costs": ("COGS", 16_000_000),
    "Holding Costs": ("COGS", 10_000_000),
    "Inventory Valuation Adjustments": ("COGS", 5_000_000),

    # Operating Expenses
    "Marketing and Advertising": ("Operating Expenses", 22_000_000),
    "Sales Compensation": ("Operating Expenses", 16_000_000),
    "Engineering Salaries": ("Operating Expenses", 24_000_000),
    "Cloud Infrastructure": ("Operating Expenses", 7_500_000),
    "Software Licenses": ("Operating Expenses", 3_200_000),
    "Executive Compensation": ("Operating Expenses", 4_800_000),
    "Legal and Professional Fees": ("Operating Expenses", 5_500_000),
    "Insurance": ("Operating Expenses", 3_800_000),
    "Office and Facilities": ("Operating Expenses", 2_800_000),
    "Depreciation and Amortization": ("Operating Expenses", 6_500_000),

    # Other Income/Expense
    "Interest on Credit Facilities": ("Other Income/Expense", 14_000_000),
    "Other Income (Expense)": ("Other Income/Expense", -1_500_000),
    "Income Tax Expense": ("Other Income/Expense", 800_000),
}

# Quarter-over-quarter multipliers (reflecting iBuying seasonality)
QUARTERLY_MULTS = {
    "Q2": {
        "Home Sales Revenue": (1.12, 1.18),
        "Service Revenue": (1.05, 1.12),
        "Marketplace Revenue": (1.08, 1.15),
        "Cost of Homes Sold": (1.10, 1.16),
        "Renovation and Repair Costs": (1.08, 1.15),
        "Closing and Transaction Costs": (1.10, 1.15),
        "Holding Costs": (0.95, 1.05),
        "Inventory Valuation Adjustments": (0.80, 1.10),
        "Marketing and Advertising": (1.15, 1.30),
        "Sales Compensation": (1.05, 1.10),
        "Engineering Salaries": (1.02, 1.05),
        "Cloud Infrastructure": (1.08, 1.15),
        "Software Licenses": (1.00, 1.05),
        "Executive Compensation": (1.00, 1.02),
        "Legal and Professional Fees": (0.90, 1.10),
        "Insurance": (1.02, 1.08),
        "Office and Facilities": (0.98, 1.03),
        "Depreciation and Amortization": (1.01, 1.04),
        "Interest on Credit Facilities": (1.05, 1.12),
        "Other Income (Expense)": (0.70, 1.30),
        "Income Tax Expense": (0.90, 1.10),
    },
    "Q3": {
        "Home Sales Revenue": (0.95, 1.02),
        "Service Revenue": (1.02, 1.08),
        "Marketplace Revenue": (1.05, 1.12),
        "Cost of Homes Sold": (0.96, 1.03),
        "Renovation and Repair Costs": (1.10, 1.25),
        "Closing and Transaction Costs": (0.95, 1.02),
        "Holding Costs": (1.05, 1.15),
        "Inventory Valuation Adjustments": (1.15, 1.60),
        "Marketing and Advertising": (0.65, 0.80),
        "Sales Compensation": (0.95, 1.02),
        "Engineering Salaries": (1.02, 1.06),
        "Cloud Infrastructure": (1.15, 1.30),
        "Software Licenses": (1.00, 1.08),
        "Executive Compensation": (1.00, 1.03),
        "Legal and Professional Fees": (0.85, 1.30),
        "Insurance": (1.03, 1.10),
        "Office and Facilities": (0.97, 1.02),
        "Depreciation and Amortization": (1.02, 1.06),
        "Interest on Credit Facilities": (1.08, 1.18),
        "Other Income (Expense)": (0.50, 1.50),
        "Income Tax Expense": (0.85, 1.15),
    },
    "Q4": {
        "Home Sales Revenue": (0.82, 0.90),
        "Service Revenue": (0.98, 1.05),
        "Marketplace Revenue": (1.02, 1.08),
        "Cost of Homes Sold": (0.84, 0.92),
        "Renovation and Repair Costs": (0.90, 1.05),
        "Closing and Transaction Costs": (0.85, 0.93),
        "Holding Costs": (1.08, 1.18),
        "Inventory Valuation Adjustments": (1.10, 1.50),
        "Marketing and Advertising": (0.55, 0.70),
        "Sales Compensation": (0.88, 0.95),
        "Engineering Salaries": (1.01, 1.04),
        "Cloud Infrastructure": (1.10, 1.20),
        "Software Licenses": (1.00, 1.05),
        "Executive Compensation": (1.00, 1.02),
        "Legal and Professional Fees": (0.80, 1.20),
        "Insurance": (1.02, 1.06),
        "Office and Facilities": (0.95, 1.00),
        "Depreciation and Amortization": (1.01, 1.03),
        "Interest on Credit Facilities": (1.10, 1.22),
        "Other Income (Expense)": (0.60, 1.40),
        "Income Tax Expense": (0.80, 1.20),
    },
}

PERIODS = ["2025-Q1", "2025-Q2", "2025-Q3", "2025-Q4"]


def generate_financial_statements() -> list[dict]:
    rows = []
    for line_item, (section, base_amount) in Q1_BASE.items():
        # Q1: base with +/-3% jitter
        q1_amount = round(base_amount * random.uniform(0.97, 1.03), 2)
        amounts = [q1_amount]

        # Q2-Q4: chain multipliers from prior quarter
        for quarter in ["Q2", "Q3", "Q4"]:
            mult_low, mult_high = QUARTERLY_MULTS[quarter][line_item]
            prev = amounts[-1]
            amounts.append(round(prev * random.uniform(mult_low, mult_high), 2))

        for period, amount in zip(PERIODS, amounts):
            rows.append({
                "period": period,
                "line_item": line_item,
                "section": section,
                "amount": amount,
                "entity": "Opendoor",
            })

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
