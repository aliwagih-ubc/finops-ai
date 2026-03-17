"""
Generate synthetic invoices and purchase orders for three-way matching.
Introduces ~8% discrepancies: amount mismatches, missing POs, duplicate invoices.
"""
import json
import random
import sqlite3
import os
import uuid
from datetime import date, timedelta

SEED = 45
random.seed(SEED)

VENDORS = [
    ("ServiceMaster Restore", ["Kitchen demolition and remodel", "Water damage restoration", "Mold remediation", "Full interior paint"]),
    ("Mr. Handyman", ["HVAC system replacement", "Plumbing repair and fixture update", "Electrical panel upgrade", "Drywall repair and patch"]),
    ("Home Depot Pro", ["Flooring — LVP installation", "Countertop — quartz install", "Cabinet refacing", "Appliance package delivery"]),
    ("Rebuilding Together", ["Roof repair — shingle replacement", "Foundation inspection and repair", "Siding replacement — vinyl", "Gutter installation"]),
    ("Pillar To Post Inspections", ["Pre-acquisition home inspection", "Pest and termite inspection", "Radon testing", "Sewer scope inspection"]),
    ("First American Title", ["Title search and examination", "Closing coordination services", "Document preparation and filing", "Escrow disbursement"]),
]


def generate_invoices_and_pos(count: int = 50) -> tuple[list[dict], list[dict]]:
    invoices = []
    pos = []

    for i in range(count):
        vendor_name, services = random.choice(VENDORS)
        po_number = f"PO-2025-{i+1:04d}"
        inv_number = f"INV-{uuid.uuid4().hex[:8].upper()}"
        inv_date = date(2025, 9, 1) + timedelta(days=random.randint(0, 29))

        num_lines = random.randint(1, 4)
        line_items = []
        for _ in range(num_lines):
            qty = random.randint(1, 10)
            unit_price = round(random.uniform(200, 5000), 2)
            line_items.append({
                "description": random.choice(services),
                "quantity": qty,
                "unit_price": unit_price,
                "total": round(qty * unit_price, 2),
            })

        subtotal = sum(li["total"] for li in line_items)
        tax = round(subtotal * 0.08, 2)
        total = round(subtotal + tax, 2)
        roll = random.random()

        if roll < 0.03:
            # Amount mismatch: invoice differs from PO
            po_total = round(total * random.uniform(0.95, 0.99), 2)
            invoices.append(_make_invoice(vendor_name, inv_number, inv_date, total, tax, po_number, line_items))
            pos.append(_make_po(vendor_name, po_number, inv_date, po_total, line_items))

        elif roll < 0.05:
            # Missing PO — invoice with no matching PO
            invoices.append(_make_invoice(vendor_name, inv_number, inv_date, total, tax, "", line_items))

        elif roll < 0.08:
            # Duplicate invoice — same PO, two invoices
            invoices.append(_make_invoice(vendor_name, inv_number, inv_date, total, tax, po_number, line_items))
            dup_number = f"INV-{uuid.uuid4().hex[:8].upper()}"
            invoices.append(_make_invoice(vendor_name, dup_number, inv_date + timedelta(days=1), total, tax, po_number, line_items))
            pos.append(_make_po(vendor_name, po_number, inv_date, total, line_items))

        else:
            # Normal match
            invoices.append(_make_invoice(vendor_name, inv_number, inv_date, total, tax, po_number, line_items))
            pos.append(_make_po(vendor_name, po_number, inv_date, total, line_items))

    return invoices, pos


def _make_invoice(vendor, inv_number, inv_date, total, tax, po_number, line_items) -> dict:
    return {
        "id": f"INV-{uuid.uuid4().hex[:12].upper()}",
        "vendor": vendor,
        "invoice_number": inv_number,
        "date": inv_date.isoformat(),
        "total_amount": total,
        "tax_amount": tax,
        "po_number": po_number,
        "line_items": json.dumps(line_items),
        "pdf_path": "",
        "status": "unmatched",
    }


def _make_po(vendor, po_number, inv_date, total, line_items) -> dict:
    return {
        "id": f"PO-{uuid.uuid4().hex[:12].upper()}",
        "vendor": vendor,
        "po_number": po_number,
        "date": (inv_date - timedelta(days=random.randint(5, 15))).isoformat(),
        "total_amount": total,
        "line_items": json.dumps(line_items),
        "status": "open",
    }


def seed_invoices(db_path: str):
    conn = sqlite3.connect(db_path)
    invoices, pos = generate_invoices_and_pos()
    conn.executemany(
        """INSERT OR IGNORE INTO invoices
           (id, vendor, invoice_number, date, total_amount, tax_amount, po_number, line_items, pdf_path, status)
           VALUES (:id, :vendor, :invoice_number, :date, :total_amount, :tax_amount, :po_number, :line_items, :pdf_path, :status)""",
        invoices,
    )
    conn.executemany(
        """INSERT OR IGNORE INTO purchase_orders
           (id, vendor, po_number, date, total_amount, line_items, status)
           VALUES (:id, :vendor, :po_number, :date, :total_amount, :line_items, :status)""",
        pos,
    )
    conn.commit()
    print(f"  Seeded {len(invoices)} invoices + {len(pos)} POs")
    conn.close()
