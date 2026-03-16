from recon.matcher import exact_match, fuzzy_match, reconcile


def test_exact_match_by_reference_and_amount():
    bank = [{"id": "B1", "reference": "REF-001", "amount": -500.0, "date": "2025-09-01", "description": "Payment"}]
    gl = [{"id": "G1", "reference": "REF-001", "debit": 0, "credit": 500.0, "date": "2025-09-01", "description": "Payment"}]
    matches = exact_match(bank, gl)
    assert len(matches) == 1
    assert matches[0].match_type == "exact"
    assert matches[0].confidence == 1.0


def test_exact_match_ignores_amount_mismatch():
    bank = [{"id": "B1", "reference": "REF-001", "amount": -500.0, "date": "2025-09-01", "description": "Payment"}]
    gl = [{"id": "G1", "reference": "REF-001", "debit": 0, "credit": 450.0, "date": "2025-09-01", "description": "Payment"}]
    matches = exact_match(bank, gl)
    assert len(matches) == 0


def test_fuzzy_match_date_tolerance():
    bank = [{"id": "B2", "reference": "REF-002", "amount": -1000.0, "date": "2025-09-03", "description": "Wire"}]
    gl = [{"id": "G2", "reference": "REF-X", "debit": 0, "credit": 1000.0, "date": "2025-09-01", "description": "Wire"}]
    matches = fuzzy_match(bank, gl, date_window=3, amount_tolerance=0.01)
    assert len(matches) == 1
    assert matches[0].match_type == "fuzzy"


def test_reconcile_finds_unmatched():
    bank = [
        {"id": "B1", "reference": "REF-001", "amount": -500.0, "date": "2025-09-01", "description": "A"},
        {"id": "B2", "reference": "REF-ORPHAN", "amount": -200.0, "date": "2025-09-01", "description": "B"},
    ]
    gl = [
        {"id": "G1", "reference": "REF-001", "debit": 0, "credit": 500.0, "date": "2025-09-01", "description": "A"},
    ]
    result = reconcile(bank, gl)
    assert any(m.match_type == "exact" for m in result)
    unmatched = [m for m in result if "unmatched" in m.match_type]
    assert len(unmatched) > 0


def test_reconcile_summary_counts():
    bank = [{"id": f"B{i}", "reference": f"REF-{i:03d}", "amount": -100.0 * i, "date": "2025-09-01", "description": f"tx{i}"} for i in range(1, 6)]
    gl = [{"id": f"G{i}", "reference": f"REF-{i:03d}", "debit": 0, "credit": 100.0 * i, "date": "2025-09-01", "description": f"tx{i}"} for i in range(1, 4)]
    result = reconcile(bank, gl)
    exact = [m for m in result if m.match_type == "exact"]
    unmatched_bank = [m for m in result if m.match_type == "unmatched_bank"]
    assert len(exact) == 3
    assert len(unmatched_bank) == 2
