from unittest.mock import patch, MagicMock
from fastapi.testclient import TestClient
from server import app

client = TestClient(app)


@patch("je.classifier.get_client")
def test_classify_endpoint(mock_get_client):
    mock_client = MagicMock()
    mock_get_client.return_value = mock_client
    mock_client.chat.completions.create.return_value = MagicMock(
        choices=[MagicMock(message=MagicMock(content='{"debit_account":"6220","debit_name":"Cloud Infrastructure","credit_account":"2010","credit_name":"AP - Trade","memo":"Cloud charges","confidence":0.92,"reasoning":"Cloud vendor"}'))]
    )
    response = client.post("/je/classify", json={
        "id": "TXN-001",
        "date": "2025-09-15",
        "vendor": "AWS",
        "description": "Cloud infrastructure",
        "amount": 150_000.0,
        "cost_center": "HQ-ENG",
        "department": "Engineering",
    })
    assert response.status_code == 200
    data = response.json()
    assert data["debit_account"] == "6220"
    assert "confidence" in data
    assert "needs_review" in data


def test_list_transactions_returns_list():
    response = client.get("/je/transactions?limit=10")
    assert response.status_code == 200
    assert isinstance(response.json(), list)
