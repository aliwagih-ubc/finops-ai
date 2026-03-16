from unittest.mock import patch, MagicMock
from flux.analyzer import compute_variances, generate_narrative
from common.models import FluxItem


def test_compute_variances_finds_material():
    data = [
        {"line_item": "Revenue", "section": "Revenue", "period": "2025-Q2", "amount": 100_000_000},
        {"line_item": "Revenue", "section": "Revenue", "period": "2025-Q3", "amount": 85_000_000},
        {"line_item": "Office", "section": "OpEx", "period": "2025-Q2", "amount": 100_000},
        {"line_item": "Office", "section": "OpEx", "period": "2025-Q3", "amount": 102_000},
    ]
    items = compute_variances(data, dollar_threshold=10_000, pct_threshold=0.05)
    material = [i for i in items if i.is_material]
    assert len(material) == 1
    assert material[0].line_item == "Revenue"
    assert material[0].variance_dollar == -15_000_000


def test_variance_percent_calculation():
    data = [
        {"line_item": "X", "section": "OpEx", "period": "2025-Q2", "amount": 200_000},
        {"line_item": "X", "section": "OpEx", "period": "2025-Q3", "amount": 300_000},
    ]
    items = compute_variances(data, dollar_threshold=0, pct_threshold=0)
    assert abs(items[0].variance_percent - 0.50) < 0.001


def test_sorted_by_absolute_variance():
    data = [
        {"line_item": "Small", "section": "OpEx", "period": "2025-Q2", "amount": 100},
        {"line_item": "Small", "section": "OpEx", "period": "2025-Q3", "amount": 150},
        {"line_item": "Large", "section": "Revenue", "period": "2025-Q2", "amount": 50_000_000},
        {"line_item": "Large", "section": "Revenue", "period": "2025-Q3", "amount": 40_000_000},
    ]
    items = compute_variances(data, dollar_threshold=0, pct_threshold=0)
    assert items[0].line_item == "Large"


def test_skips_items_missing_one_period():
    data = [
        {"line_item": "Only-Q2", "section": "OpEx", "period": "2025-Q2", "amount": 100_000},
        {"line_item": "Both", "section": "OpEx", "period": "2025-Q2", "amount": 100_000},
        {"line_item": "Both", "section": "OpEx", "period": "2025-Q3", "amount": 120_000},
    ]
    items = compute_variances(data)
    assert all(i.line_item != "Only-Q2" for i in items)
    assert any(i.line_item == "Both" for i in items)


@patch("flux.analyzer.get_client")
def test_generate_narrative_returns_text(mock_get_client):
    mock_client = MagicMock()
    mock_get_client.return_value = mock_client
    mock_client.chat.completions.create.return_value = MagicMock(
        choices=[MagicMock(message=MagicMock(content="Revenue decreased primarily due to reduced home acquisition volume in Q3 2025."))]
    )
    item = FluxItem(
        line_item="Home Sales Revenue",
        section="Revenue",
        current_period=390_000_000,
        prior_period=450_000_000,
        variance_dollar=-60_000_000,
        variance_percent=-0.133,
        is_material=True,
    )
    narrative = generate_narrative(item)
    assert len(narrative) > 20
