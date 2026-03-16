import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "data", "seed"))

from generate_invoices import generate_invoices_and_pos


def test_generates_invoices_and_pos():
    invoices, pos = generate_invoices_and_pos(count=50)
    assert len(invoices) > 40
    assert len(pos) > 35


def test_some_invoices_missing_po():
    invoices, pos = generate_invoices_and_pos(count=100)
    missing = [i for i in invoices if not i["po_number"]]
    assert len(missing) > 0


def test_invoice_amounts_positive():
    invoices, _ = generate_invoices_and_pos(count=50)
    for inv in invoices:
        assert inv["total_amount"] > 0
