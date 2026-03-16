from unittest.mock import patch, MagicMock
from policy.embeddings import chunk_document, search_policies, load_policies
from policy.chat import answer_policy_question
from policy.triage import triage_email


SAMPLE_CHUNKS = [
    {"text": "Expenses over $500 require manager approval. Expenses over $5,000 require director approval.", "source": "expense-policy.md"},
    {"text": "Travel bookings must be made at least 14 days in advance through the Navan platform.", "source": "travel-policy.md"},
    {"text": "All vendors must submit a W-9 form before any invoice can be processed.", "source": "vendor-management.md"},
    {"text": "Invoices are processed under Net 30 payment terms for most vendors.", "source": "ap-procedures.md"},
]


def test_chunk_document_splits_text():
    text = "A" * 1500
    chunks = chunk_document(text, "test.md")
    assert len(chunks) >= 2
    assert all(c["source"] == "test.md" for c in chunks)
    assert all(len(c["text"]) <= 650 for c in chunks)


def test_search_policies_keyword_match():
    results = search_policies("expense approval threshold manager", SAMPLE_CHUNKS, top_k=2)
    assert len(results) > 0
    assert results[0]["source"] == "expense-policy.md"


def test_search_policies_returns_empty_for_no_match():
    results = search_policies("zzzzzqqqq xxxxxxxxxxx", SAMPLE_CHUNKS, top_k=3)
    assert results == []


def test_load_policies_returns_chunks():
    chunks = load_policies()
    # Should load from the policies directory if it exists
    assert isinstance(chunks, list)
    if chunks:
        assert "source" in chunks[0]
        assert "text" in chunks[0]


@patch("policy.chat.get_client")
def test_answer_policy_question(mock_get_client):
    mock_client = MagicMock()
    mock_get_client.return_value = mock_client
    mock_client.chat.completions.create.return_value = MagicMock(
        choices=[MagicMock(message=MagicMock(content="Per FIN-001, expenses over $500 require manager approval."))]
    )
    result = answer_policy_question("What is the approval threshold for expenses?", SAMPLE_CHUNKS)
    assert "approval" in result.answer.lower()
    assert len(result.sources) > 0


@patch("policy.triage.get_client")
@patch("policy.chat.get_client")
def test_triage_policy_email_drafts_response(mock_chat_client, mock_triage_client):
    mock_triage = MagicMock()
    mock_triage_client.return_value = mock_triage
    mock_triage.chat.completions.create.return_value = MagicMock(
        choices=[MagicMock(message=MagicMock(content='{"classification":"policy","confidence":0.9,"summary":"Asking about expense approval"}'))]
    )

    mock_chat = MagicMock()
    mock_chat_client.return_value = mock_chat
    mock_chat.chat.completions.create.return_value = MagicMock(
        choices=[MagicMock(message=MagicMock(content="Per FIN-001, manager approval is required for expenses over $500."))]
    )

    email = "Hi Finance team, what is the approval process for expenses above $500? Thanks"
    result = triage_email(email, SAMPLE_CHUNKS)
    assert result.classification == "policy"
    assert result.confidence >= 0.7
    assert len(result.draft_response) > 0


@patch("policy.triage.get_client")
def test_triage_vendor_email_no_draft(mock_get_client):
    mock_client = MagicMock()
    mock_get_client.return_value = mock_client
    mock_client.chat.completions.create.return_value = MagicMock(
        choices=[MagicMock(message=MagicMock(content='{"classification":"vendor","confidence":0.85,"summary":"Asking about invoice payment status"}'))]
    )
    result = triage_email("Hi, I submitted invoice INV-1234 two weeks ago, when will it be paid?", SAMPLE_CHUNKS)
    assert result.classification == "vendor"
    assert result.draft_response == ""
