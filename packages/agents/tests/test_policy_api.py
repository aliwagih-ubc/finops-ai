from unittest.mock import patch, MagicMock
from fastapi.testclient import TestClient
from server import app

client = TestClient(app)


def test_policy_sources_loads():
    response = client.get("/policy/sources")
    assert response.status_code == 200
    data = response.json()
    assert "sources" in data
    assert "chunk_count" in data
    assert data["chunk_count"] > 0


@patch("policy.chat.get_client")
def test_policy_chat_returns_answer(mock_get_client):
    mock_client = MagicMock()
    mock_get_client.return_value = mock_client
    mock_client.chat.completions.create.return_value = MagicMock(
        choices=[MagicMock(message=MagicMock(content="Per FIN-001, expenses over $500 require manager approval."))]
    )
    response = client.post("/policy/chat", json={"question": "What is the expense approval threshold?"})
    assert response.status_code == 200
    data = response.json()
    assert "answer" in data
    assert "sources" in data


def test_policy_chat_missing_question():
    response = client.post("/policy/chat", json={})
    assert response.status_code == 400


@patch("policy.triage.get_client")
@patch("policy.chat.get_client")
def test_policy_triage_classifies(mock_chat_client, mock_triage_client):
    mock_triage = MagicMock()
    mock_triage_client.return_value = mock_triage
    mock_triage.chat.completions.create.return_value = MagicMock(
        choices=[MagicMock(message=MagicMock(content='{"classification":"vendor","confidence":0.9,"summary":"Invoice payment inquiry"}'))]
    )
    response = client.post("/policy/triage", json={"email": "Hi, when will invoice INV-456 be paid?"})
    assert response.status_code == 200
    data = response.json()
    assert data["classification"] == "vendor"
    assert data["confidence"] == 0.9


def test_audit_log_returns_list():
    response = client.get("/audit?limit=10")
    assert response.status_code == 200
    assert isinstance(response.json(), list)
