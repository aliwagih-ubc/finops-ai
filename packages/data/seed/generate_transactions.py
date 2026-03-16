"""
Generate synthetic transactions for a real estate technology company.
Produces ~2,000 transactions/month across 3 months.

Pattern sources:
- Home acquisition/sale cycle: Opendoor 10-K (average holding period ~100 days)
- Vendor categories: renovation, title, inspection, utilities
- OpEx: cloud infra (AWS/GCP), SaaS, marketing, legal, payroll
"""
import json
import random
import sqlite3
import os
import uuid
from datetime import date, timedelta

SEED = 42
random.seed(SEED)

VENDORS = {
    "home_acquisition": [
        ("HomeSource LLC", "1210", "Home purchase — {city}"),
        ("PropDeal Inc.", "1210", "Home acquisition — {city}"),
        ("RealBuy Partners", "1210", "Property purchase — {city}"),
    ],
    "renovation": [
        ("ProReno Contractors", "5020", "Renovation — {scope}"),
        ("QualityFix Inc.", "5020", "Repair work — {scope}"),
        ("SwiftBuild Co.", "5020", "Home improvement — {scope}"),
    ],
    "closing_costs": [
        ("TitleOne Corp.", "5030", "Title and closing — {ref}"),
        ("EscrowFirst LLC", "5030", "Escrow services — {ref}"),
    ],
    "cloud_infra": [
        ("AWS", "6220", "Cloud infrastructure — {month}"),
        ("Google Cloud", "6220", "GCP services — {month}"),
        ("Snowflake Inc.", "6220", "Data warehouse — {month}"),
    ],
    "saas": [
        ("Slack Technologies", "6230", "SaaS subscription — Slack"),
        ("Atlassian", "6230", "SaaS subscription — Jira/Confluence"),
        ("NetSuite (Oracle)", "6230", "ERP license — NetSuite"),
        ("Ramp Financial", "6230", "Expense management — Ramp"),
    ],
    "marketing": [
        ("Google Ads", "6110", "Digital advertising — search"),
        ("Meta Platforms", "6110", "Digital advertising — social"),
        ("Zillow Group", "6110", "Listing fees — Zillow"),
    ],
    "legal": [
        ("Cooley LLP", "6320", "Legal services — {matter}"),
        ("Wilson Sonsini", "6320", "Legal advisory — {matter}"),
    ],
    "insurance": [
        ("State Farm", "6330", "Property insurance — portfolio"),
        ("Travelers", "6330", "General liability insurance"),
    ],
    "utilities": [
        ("PG&E", "5040", "Utilities — holding cost"),
        ("City Water Authority", "5040", "Water — holding cost"),
    ],
    "payroll": [
        ("ADP Payroll", "2110", "Payroll — bi-weekly"),
    ],
}

CITIES = ["Phoenix", "Dallas", "Atlanta", "Raleigh", "Nashville", "Austin", "Tampa", "Charlotte"]
SCOPES = ["kitchen remodel", "HVAC replacement", "roof repair", "flooring", "paint + fixtures", "bathroom update"]
MATTERS = ["SEC filing review", "employment matter", "IP advisory", "contract review"]
DEPARTMENTS = ["Operations", "Engineering", "Marketing", "G&A", "Sales", "Finance"]
COST_CENTERS = ["PHX-OPS", "DFW-OPS", "ATL-OPS", "RAL-OPS", "NSH-OPS", "HQ-ENG", "HQ-MKT", "HQ-GA"]

AMOUNT_RANGES = {
    "home_acquisition": (180_000, 420_000),
    "renovation": (5_000, 45_000),
    "closing_costs": (3_000, 12_000),
    "cloud_infra": (80_000, 250_000),
    "saas": (2_000, 35_000),
    "marketing": (50_000, 300_000),
    "legal": (15_000, 80_000),
    "insurance": (8_000, 25_000),
    "utilities": (200, 800),
    "payroll": (800_000, 1_200_000),
}

MONTHLY_FREQ = {
    "home_acquisition": (150, 250),
    "renovation": (100, 180),
    "closing_costs": (80, 150),
    "cloud_infra": (3, 5),
    "saas": (4, 8),
    "marketing": (5, 10),
    "legal": (2, 5),
    "insurance": (2, 3),
    "utilities": (40, 80),
    "payroll": (2, 2),
}


def generate_transactions(
    start_date: date = date(2025, 7, 1),
    months: int = 3,
) -> list[dict]:
    transactions = []

    for month_offset in range(months):
        year = start_date.year
        month = start_date.month + month_offset
        if month > 12:
            month -= 12
            year += 1
        month_start = date(year, month, 1)

        if month == 12:
            month_end = date(year + 1, 1, 1) - timedelta(days=1)
        else:
            month_end = date(year, month + 1, 1) - timedelta(days=1)
        days_in_month = (month_end - month_start).days + 1
        month_str = month_start.strftime("%B %Y")

        for category, vendors in VENDORS.items():
            freq_min, freq_max = MONTHLY_FREQ[category]
            count = random.randint(freq_min, freq_max)
            amt_min, amt_max = AMOUNT_RANGES[category]

            for _ in range(count):
                vendor_name, account_code, desc_template = random.choice(vendors)
                day = random.randint(1, days_in_month)
                tx_date = date(year, month, day)
                amount = round(random.uniform(amt_min, amt_max), 2)

                desc = desc_template.format(
                    city=random.choice(CITIES),
                    scope=random.choice(SCOPES),
                    ref=f"TX-{uuid.uuid4().hex[:8].upper()}",
                    month=month_str,
                    matter=random.choice(MATTERS),
                )

                transactions.append({
                    "id": f"TXN-{uuid.uuid4().hex[:12].upper()}",
                    "date": tx_date.isoformat(),
                    "vendor": vendor_name,
                    "description": desc,
                    "amount": amount,
                    "cost_center": random.choice(COST_CENTERS),
                    "department": random.choice(DEPARTMENTS),
                    "reference": f"REF-{uuid.uuid4().hex[:8].upper()}",
                    "status": "unprocessed",
                })

    transactions.sort(key=lambda t: t["date"])
    return transactions


def seed_transactions(db_path: str):
    conn = sqlite3.connect(db_path)
    txns = generate_transactions()
    conn.executemany(
        """INSERT OR IGNORE INTO transactions
           (id, date, vendor, description, amount, cost_center, department, reference, status)
           VALUES (:id, :date, :vendor, :description, :amount, :cost_center, :department, :reference, :status)""",
        txns,
    )
    conn.commit()
    print(f"  Seeded {len(txns)} transactions")
    conn.close()
    return txns


if __name__ == "__main__":
    db_path = os.getenv(
        "DB_PATH",
        os.path.join(os.path.dirname(__file__), "..", "..", "agents", "finops.db"),
    )
    seed_transactions(db_path)
