from fastapi.testclient import TestClient
from server import app

client = TestClient(app)


def test_run_reconciliation_returns_summary():
    response = client.post("/recon/run")
    assert response.status_code == 200
    data = response.json()
    assert "summary" in data
    assert "matched" in data
    assert "unmatched" in data
    assert data["summary"]["total_bank"] >= 0
    assert 0 <= data["summary"]["match_rate"] <= 1


def test_list_invoices_returns_list():
    response = client.get("/recon/invoices")
    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_match_invoice_not_found():
    response = client.post("/recon/match-invoice/NONEXISTENT")
    assert response.status_code == 404
