import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "data", "seed"))

from generate_transactions import generate_transactions


def test_generates_realistic_volume():
    txns = generate_transactions(months=1)
    assert len(txns) > 400
    assert len(txns) < 1500


def test_all_transactions_have_required_fields():
    txns = generate_transactions(months=1)
    for t in txns:
        assert t["id"].startswith("TXN-")
        assert t["date"]
        assert t["vendor"]
        assert t["amount"] > 0
        assert t["cost_center"]


def test_transactions_sorted_by_date():
    txns = generate_transactions(months=3)
    dates = [t["date"] for t in txns]
    assert dates == sorted(dates)


def test_three_months_spans_correctly():
    txns = generate_transactions(months=3)
    months = {t["date"][:7] for t in txns}
    assert len(months) == 3
