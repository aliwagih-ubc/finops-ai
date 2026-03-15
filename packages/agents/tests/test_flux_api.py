from fastapi.testclient import TestClient
from server import app

client = TestClient(app)


def test_list_periods():
    response = client.get("/flux/periods")
    assert response.status_code == 200
    periods = response.json()
    assert isinstance(periods, list)
    assert "2025-Q2" in periods
    assert "2025-Q3" in periods


def test_analyze_flux_returns_items():
    response = client.get("/flux/analyze?prior=2025-Q2&current=2025-Q3")
    assert response.status_code == 200
    data = response.json()
    assert "items" in data
    assert "material_count" in data
    assert data["total_count"] > 0
    assert data["material_count"] > 0


def test_analyze_flux_items_have_required_fields():
    response = client.get("/flux/analyze?prior=2025-Q2&current=2025-Q3")
    items = response.json()["items"]
    for item in items[:3]:
        assert "line_item" in item
        assert "variance_dollar" in item
        assert "variance_percent" in item
        assert "is_material" in item
