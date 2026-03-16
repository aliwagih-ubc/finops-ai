import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "data", "seed"))

from generate_bank_gl import generate_bank_gl_pairs
from generate_financials import generate_financial_statements


def test_bank_gl_has_discrepancies():
    bank, gl = generate_bank_gl_pairs()
    bank_refs = {b["reference"] for b in bank}
    gl_refs = {g["reference"] for g in gl}
    bank_only = bank_refs - gl_refs
    gl_only = gl_refs - bank_refs
    assert len(bank_only) > 0 or len(gl_only) > 0


def test_bank_gl_mostly_matches():
    bank, gl = generate_bank_gl_pairs()
    bank_refs = {b["reference"] for b in bank}
    gl_refs = {g["reference"] for g in gl}
    overlap = bank_refs & gl_refs
    assert len(overlap) / max(len(bank_refs), len(gl_refs)) > 0.90


def test_financial_statements_two_periods():
    rows = generate_financial_statements()
    periods = {r["period"] for r in rows}
    assert periods == {"2025-Q2", "2025-Q3"}


def test_financial_statements_all_sections():
    rows = generate_financial_statements()
    sections = {r["section"] for r in rows}
    assert sections == {"Revenue", "COGS", "OpEx", "Other"}


def test_financial_statements_have_material_variances():
    rows = generate_financial_statements()
    by_item = {}
    for r in rows:
        by_item.setdefault(r["line_item"], {})[r["period"]] = r["amount"]

    material_count = 0
    for item, periods in by_item.items():
        q2 = periods["2025-Q2"]
        q3 = periods["2025-Q3"]
        if q2 != 0:
            pct = abs(q3 - q2) / abs(q2)
            if pct > 0.05 and abs(q3 - q2) > 10_000:
                material_count += 1

    assert material_count >= 5
