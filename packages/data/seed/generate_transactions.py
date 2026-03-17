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
        ("First American Title", "1210", "Home acquisition — {addr}, {city} {state} {zip} (MLS #{mls})"),
        ("Old Republic Title", "1210", "Home acquisition — {addr}, {city} {state} {zip} (MLS #{mls})"),
        ("Fidelity National Title", "1210", "Home acquisition — {addr}, {city} {state} {zip} (MLS #{mls})"),
        ("Stewart Title", "1210", "Home acquisition — {addr}, {city} {state} {zip} (MLS #{mls})"),
    ],
    "renovation": [
        ("ServiceMaster Restore", "5020", "Renovation — {addr}, {city} {state} — {scope} (DealRamp {state}-{txid})"),
        ("Rebuilding Together", "5020", "Renovation — {addr}, {city} {state} — {scope} (DealRamp {state}-{txid})"),
        ("Mr. Handyman", "5020", "Renovation — {addr}, {city} {state} — {scope} (DealRamp {state}-{txid})"),
        ("Home Depot Pro", "5020", "Renovation — {addr}, {city} {state} — {scope} (DealRamp {state}-{txid})"),
    ],
    "closing_costs": [
        ("First American Title", "5030", "Title and closing — Escrow #E-{escrow}, {addr}, {city} {state}"),
        ("Old Republic Title", "5030", "Title and closing — Escrow #E-{escrow}, {addr}, {city} {state}"),
        ("Fidelity National Title", "5030", "Title and closing — Escrow #E-{escrow}, {addr}, {city} {state}"),
    ],
    "inspection": [
        ("Pillar To Post", "5050", "Home inspection — {addr}, {city} {state} {zip}"),
        ("AmeriSpec", "5050", "Home inspection — {addr}, {city} {state} {zip}"),
        ("HouseMaster", "5050", "Home inspection — {addr}, {city} {state} {zip}"),
    ],
    "cloud_infra": [
        ("AWS", "6220", "Cloud infrastructure — compute — {month}"),
        ("AWS", "6220", "Cloud infrastructure — S3 storage — {month}"),
        ("Google Cloud", "6220", "GCP services — BigQuery — {month}"),
        ("Google Cloud", "6220", "GCP services — Cloud Run — {month}"),
        ("Snowflake", "6220", "Data warehouse — compute credits — {month}"),
        ("Datadog", "6220", "Monitoring and observability — {month}"),
        ("Cloudflare", "6220", "CDN and security — {month}"),
        ("MongoDB Atlas", "6220", "Database hosting — {month}"),
    ],
    "saas": [
        ("NetSuite (Oracle)", "6230", "ERP license — NetSuite — {month}"),
        ("Ramp Financial", "6230", "Expense management — Ramp — {month}"),
        ("Deel", "6230", "Contractor payment platform — Deel — {month}"),
        ("Workday", "6230", "HCM platform — Workday — {month}"),
        ("Salesforce", "6230", "CRM license — Salesforce — {month}"),
        ("Slack (Salesforce)", "6230", "Team messaging — Slack — {month}"),
        ("Atlassian", "6230", "Jira + Confluence — Atlassian — {month}"),
        ("GitHub", "6230", "Source control — GitHub Enterprise — {month}"),
        ("DocuSign", "6230", "E-signature — DocuSign — {month}"),
        ("Coupa", "6230", "Procurement platform — Coupa — {month}"),
        ("Tableau (Salesforce)", "6230", "BI dashboards — Tableau — {month}"),
        ("Zendesk", "6230", "Customer support — Zendesk — {month}"),
    ],
    "marketing": [
        ("Zillow Group", "6110", "Listing fees — Zillow — {month}"),
        ("Redfin", "6110", "Listing fees — Redfin — {month}"),
        ("Realtor.com", "6110", "Listing fees — Realtor.com — {month}"),
        ("Google Ads", "6110", "Digital advertising — search — {month}"),
        ("Meta Platforms", "6110", "Digital advertising — social — {month}"),
        ("The Trade Desk", "6110", "Programmatic display — {month}"),
        ("Yelp", "6110", "Local advertising — Yelp — {month}"),
        ("Spotify Ad Studio", "6110", "Audio advertising — {month}"),
    ],
    "legal": [
        ("Cooley LLP", "6320", "Legal services — {matter}"),
        ("Wilson Sonsini", "6320", "Legal advisory — {matter}"),
        ("Latham & Watkins", "6320", "Legal counsel — {matter}"),
        ("PricewaterhouseCoopers", "6320", "Audit and advisory — quarterly"),
        ("Deloitte", "6320", "Tax advisory — {matter}"),
    ],
    "insurance": [
        ("Travelers", "6330", "Property insurance — portfolio"),
        ("Chubb", "6330", "General liability insurance"),
        ("Liberty Mutual", "6330", "Homeowners insurance — portfolio"),
        ("AIG", "6330", "D&O insurance — annual premium"),
        ("Hiscox", "6330", "E&O insurance — professional liability"),
    ],
    "utilities": [
        ("Arizona Public Service (APS)", "5040", "Utilities — holding cost, {city}"),
        ("SRP (Salt River Project)", "5040", "Utilities — holding cost, {city}"),
        ("NV Energy", "5040", "Utilities — holding cost, {city}"),
        ("TXU Energy", "5040", "Utilities — holding cost, {city}"),
    ],
    "payroll": [
        ("ADP Payroll", "2110", "Payroll — bi-weekly"),
    ],
}

ADDRESSES = {
    "Phoenix": ["3421 E Camelback Rd", "1847 N 32nd St", "5612 W McDowell Rd", "2903 E Indian School Rd", "4210 N Central Ave"],
    "Dallas": ["1205 Cedar Ridge Dr", "3872 Mockingbird Ln", "921 Elm St", "4501 Swiss Ave", "2718 Commerce St"],
    "Atlanta": ["2145 Peachtree Rd NE", "891 Moreland Ave SE", "3302 Piedmont Rd", "1567 Ponce de Leon Ave", "420 Ralph McGill Blvd"],
    "Raleigh": ["512 Fayetteville St", "1893 Hillsborough St", "3401 Glenwood Ave", "724 Oberlin Rd", "2156 New Bern Ave"],
    "Nashville": ["845 Magnolia Blvd", "1203 Broadway", "567 8th Ave S", "2901 West End Ave", "1456 Music Row"],
    "Austin": ["2104 S Congress Ave", "1567 E 6th St", "3892 Lamar Blvd", "901 W Riverside Dr", "4210 Guadalupe St"],
    "Tampa": ["1892 Bayshore Blvd", "3456 Henderson Blvd", "712 S Dale Mabry Hwy", "2301 W Swann Ave", "5678 Kennedy Blvd"],
    "Charlotte": ["1245 E Morehead St", "3678 Providence Rd", "892 S Tryon St", "2156 Park Rd", "4501 Sharon Rd"],
}
ZIPS = {"Phoenix": "85018", "Dallas": "75201", "Atlanta": "30309", "Raleigh": "27601", "Nashville": "37203", "Austin": "78704", "Tampa": "33609", "Charlotte": "28203"}
STATES = {"Phoenix": "AZ", "Dallas": "TX", "Atlanta": "GA", "Raleigh": "NC", "Nashville": "TN", "Austin": "TX", "Tampa": "FL", "Charlotte": "NC"}
CITIES = list(ADDRESSES.keys())
SCOPES = ["kitchen remodel", "HVAC replacement", "roof repair", "flooring", "paint + fixtures", "bathroom update"]
MATTERS = ["SEC filing review", "employment matter", "IP advisory", "contract review"]
CATEGORY_DEPT = {
    "home_acquisition": ("Operations", ["PHX-OPS", "DFW-OPS", "ATL-OPS", "RAL-OPS", "NSH-OPS", "AUS-OPS", "TPA-OPS", "CLT-OPS"]),
    "renovation": ("Operations", ["PHX-OPS", "DFW-OPS", "ATL-OPS", "RAL-OPS", "NSH-OPS", "AUS-OPS", "TPA-OPS", "CLT-OPS"]),
    "closing_costs": ("Operations", ["PHX-OPS", "DFW-OPS", "ATL-OPS", "RAL-OPS", "NSH-OPS", "AUS-OPS", "TPA-OPS", "CLT-OPS"]),
    "inspection": ("Operations", ["PHX-OPS", "DFW-OPS", "ATL-OPS", "RAL-OPS", "NSH-OPS", "AUS-OPS", "TPA-OPS", "CLT-OPS"]),
    "utilities": ("Operations", ["PHX-OPS", "DFW-OPS", "ATL-OPS", "RAL-OPS", "NSH-OPS", "AUS-OPS", "TPA-OPS", "CLT-OPS"]),
    "cloud_infra": ("Engineering", ["HQ-ENG"]),
    "saas": ("Engineering", ["HQ-ENG", "HQ-GA"]),
    "marketing": ("Marketing", ["HQ-MKT"]),
    "legal": ("G&A", ["HQ-GA"]),
    "insurance": ("G&A", ["HQ-GA"]),
    "payroll": ("Finance", ["HQ-FIN"]),
}

AMOUNT_RANGES = {
    "home_acquisition": (250_000, 450_000),
    "renovation": (5_000, 45_000),
    "closing_costs": (3_000, 12_000),
    "inspection": (300, 600),
    "cloud_infra": (80_000, 250_000),
    "saas": (2_000, 35_000),
    "marketing": (50_000, 300_000),
    "legal": (15_000, 80_000),
    "insurance": (8_000, 25_000),
    "utilities": (200, 800),
    "payroll": (800_000, 1_200_000),
}

MONTHLY_FREQ = {
    "home_acquisition": (30, 45),
    "renovation": (20, 30),
    "closing_costs": (15, 25),
    "inspection": (10, 15),
    "cloud_infra": (20, 30),
    "saas": (25, 40),
    "marketing": (20, 30),
    "legal": (10, 18),
    "insurance": (6, 10),
    "utilities": (10, 15),
    "payroll": (4, 4),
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

                city = random.choice(CITIES)
                addr = random.choice(ADDRESSES[city])
                state = STATES[city]
                zip_code = ZIPS[city]

                desc = desc_template.format(
                    city=city,
                    addr=addr,
                    state=state,
                    zip=zip_code,
                    mls=random.randint(1_000_000, 9_999_999),
                    scope=random.choice(SCOPES),
                    txid=random.randint(10_000, 99_999),
                    escrow=random.randint(10_000, 99_999),
                    ref=f"TX-{uuid.uuid4().hex[:8].upper()}",
                    month=month_str,
                    matter=random.choice(MATTERS),
                )

                dept, cost_centers = CATEGORY_DEPT[category]
                city_cc_map = {"Phoenix": "PHX-OPS", "Dallas": "DFW-OPS", "Atlanta": "ATL-OPS", "Raleigh": "RAL-OPS", "Nashville": "NSH-OPS", "Austin": "AUS-OPS", "Tampa": "TPA-OPS", "Charlotte": "CLT-OPS"}
                if category in ("home_acquisition", "renovation", "closing_costs", "inspection", "utilities"):
                    cost_center = city_cc_map.get(city, random.choice(cost_centers))
                else:
                    cost_center = random.choice(cost_centers)

                transactions.append({
                    "id": f"TXN-{uuid.uuid4().hex[:12].upper()}",
                    "date": tx_date.isoformat(),
                    "vendor": vendor_name,
                    "description": desc,
                    "amount": amount,
                    "cost_center": cost_center,
                    "department": dept,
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
