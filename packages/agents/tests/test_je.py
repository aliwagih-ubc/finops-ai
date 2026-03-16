from unittest.mock import patch, MagicMock
from je.classifier import classify_transaction, build_je_prompt

COA = [("6220", "Cloud Infrastructure", "Expense", "OpEx")]

TXN_CLOUD = {
    "id": "TXN-001",
    "date": "2025-09-15",
    "vendor": "AWS",
    "description": "Cloud infrastructure — September 2025",
    "amount": 150_000.00,
    "cost_center": "HQ-ENG",
    "department": "Engineering",
}

TXN_UNKNOWN = {
    "id": "TXN-002",
    "date": "2025-09-15",
    "vendor": "Unknown Corp",
    "description": "Payment ref XYZ",
    "amount": 5_000.00,
    "cost_center": "HQ-GA",
    "department": "G&A",
}


def test_build_je_prompt_includes_transaction():
    prompt = build_je_prompt(TXN_CLOUD, COA)
    assert "AWS" in prompt
    assert "150,000" in prompt
    assert "6220" in prompt


@patch("je.classifier.get_client")
def test_classify_returns_journal_entry(mock_get_client):
    mock_client = MagicMock()
    mock_get_client.return_value = mock_client
    mock_client.chat.completions.create.return_value = MagicMock(
        choices=[MagicMock(message=MagicMock(content='{"debit_account":"6220","debit_name":"Cloud Infrastructure","credit_account":"2010","credit_name":"AP - Trade","memo":"Monthly AWS charges","confidence":0.95,"reasoning":"AWS is cloud vendor"}'))]
    )
    result = classify_transaction(TXN_CLOUD, COA)
    assert result.debit_account == "6220"
    assert result.credit_account == "2010"
    assert result.confidence == 0.95
    # High confidence but over materiality threshold ($150K > $10K) → needs review
    assert result.needs_review is True


@patch("je.classifier.get_client")
def test_low_confidence_flags_review(mock_get_client):
    mock_client = MagicMock()
    mock_get_client.return_value = mock_client
    mock_client.chat.completions.create.return_value = MagicMock(
        choices=[MagicMock(message=MagicMock(content='{"debit_account":"7100","debit_name":"Other","credit_account":"1000","credit_name":"Cash","memo":"Unclear","confidence":0.6,"reasoning":"Cannot determine"}'))]
    )
    result = classify_transaction(TXN_UNKNOWN, [])
    assert result.needs_review is True


@patch("je.classifier.get_client")
def test_high_confidence_small_amount_no_review(mock_get_client):
    mock_client = MagicMock()
    mock_get_client.return_value = mock_client
    mock_client.chat.completions.create.return_value = MagicMock(
        choices=[MagicMock(message=MagicMock(content='{"debit_account":"6230","debit_name":"Software Licenses","credit_account":"2010","credit_name":"AP - Trade","memo":"Slack subscription","confidence":0.93,"reasoning":"Slack is SaaS"}'))]
    )
    small_txn = {**TXN_UNKNOWN, "amount": 500.00, "vendor": "Slack"}
    result = classify_transaction(small_txn, [])
    assert result.needs_review is False
