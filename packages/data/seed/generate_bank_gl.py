"""
Generate matching bank statements and GL entries for reconciliation testing.
Deliberately introduces ~5% discrepancies:
- Amount mismatches (rounding, fees)
- Date mismatches (cleared vs. posted)
- Missing entries (one side only)
"""
import random
import sqlite3
import os
import uuid
from datetime import date, timedelta

SEED = 43
random.seed(SEED)


def generate_bank_gl_pairs(
    start_date: date = date(2025, 9, 1),
    days: int = 30,
    entries_per_day: int = 15,
) -> tuple[list[dict], list[dict]]:
    bank = []
    gl = []
    running_balance = 2_500_000.00

    DESC_POOL = [
        "Wire transfer", "ACH payment", "Check deposit",
        "Vendor payment", "Payroll", "Tax payment",
        "Interest income", "Service fee", "Refund",
        "Home purchase", "Renovation disbursement",
    ]

    for day_offset in range(days):
        current_date = start_date + timedelta(days=day_offset)
        if current_date.weekday() >= 5:
            continue

        for _ in range(entries_per_day):
            entry_id = uuid.uuid4().hex[:10].upper()
            is_debit = random.random() < 0.6
            amount = round(random.uniform(500, 150_000), 2)
            if is_debit:
                amount = -amount

            desc = random.choice(DESC_POOL)
            running_balance += amount
            roll = random.random()

            if roll < 0.02:
                # Amount mismatch
                bank.append({
                    "id": f"BNK-{entry_id}",
                    "date": current_date.isoformat(),
                    "description": desc,
                    "amount": round(amount - random.uniform(5, 50), 2),
                    "balance": round(running_balance, 2),
                    "reference": f"REF-{entry_id}",
                    "bank_name": "Chase",
                })
                gl.append({
                    "id": f"GL-{entry_id}",
                    "date": current_date.isoformat(),
                    "account_code": "1000",
                    "description": desc,
                    "debit": abs(amount) if amount > 0 else 0,
                    "credit": abs(amount) if amount < 0 else 0,
                    "reference": f"REF-{entry_id}",
                })
            elif roll < 0.035:
                # Date mismatch
                bank_date = current_date + timedelta(days=random.randint(1, 2))
                bank.append({
                    "id": f"BNK-{entry_id}",
                    "date": bank_date.isoformat(),
                    "description": desc,
                    "amount": amount,
                    "balance": round(running_balance, 2),
                    "reference": f"REF-{entry_id}",
                    "bank_name": "Chase",
                })
                gl.append({
                    "id": f"GL-{entry_id}",
                    "date": current_date.isoformat(),
                    "account_code": "1000",
                    "description": desc,
                    "debit": abs(amount) if amount > 0 else 0,
                    "credit": abs(amount) if amount < 0 else 0,
                    "reference": f"REF-{entry_id}",
                })
            elif roll < 0.04:
                # Bank only
                bank.append({
                    "id": f"BNK-{entry_id}",
                    "date": current_date.isoformat(),
                    "description": desc,
                    "amount": amount,
                    "balance": round(running_balance, 2),
                    "reference": f"REF-{entry_id}",
                    "bank_name": "Chase",
                })
            elif roll < 0.05:
                # GL only
                gl.append({
                    "id": f"GL-{entry_id}",
                    "date": current_date.isoformat(),
                    "account_code": "1000",
                    "description": desc,
                    "debit": abs(amount) if amount > 0 else 0,
                    "credit": abs(amount) if amount < 0 else 0,
                    "reference": f"REF-{entry_id}",
                })
            else:
                # Normal matching pair
                bank.append({
                    "id": f"BNK-{entry_id}",
                    "date": current_date.isoformat(),
                    "description": desc,
                    "amount": amount,
                    "balance": round(running_balance, 2),
                    "reference": f"REF-{entry_id}",
                    "bank_name": "Chase",
                })
                gl.append({
                    "id": f"GL-{entry_id}",
                    "date": current_date.isoformat(),
                    "account_code": "1000",
                    "description": desc,
                    "debit": abs(amount) if amount > 0 else 0,
                    "credit": abs(amount) if amount < 0 else 0,
                    "reference": f"REF-{entry_id}",
                })

    return bank, gl


def seed_bank_gl(db_path: str):
    conn = sqlite3.connect(db_path)
    bank, gl = generate_bank_gl_pairs()
    conn.executemany(
        """INSERT OR IGNORE INTO bank_statements
           (id, date, description, amount, balance, reference, bank_name)
           VALUES (:id, :date, :description, :amount, :balance, :reference, :bank_name)""",
        bank,
    )
    conn.executemany(
        """INSERT OR IGNORE INTO gl_entries
           (id, date, account_code, description, debit, credit, reference)
           VALUES (:id, :date, :account_code, :description, :debit, :credit, :reference)""",
        gl,
    )
    conn.commit()
    print(f"  Seeded {len(bank)} bank entries + {len(gl)} GL entries")
    conn.close()
