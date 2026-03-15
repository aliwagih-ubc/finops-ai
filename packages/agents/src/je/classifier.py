import json
from anthropic import Anthropic
from common.models import JournalEntry
from config import ANTHROPIC_API_KEY, MODEL_FAST, JE_CONFIDENCE_THRESHOLD, JE_MATERIALITY_THRESHOLD

_client = None


def get_client() -> Anthropic:
    global _client
    if _client is None:
        _client = Anthropic(api_key=ANTHROPIC_API_KEY)
    return _client


def build_je_prompt(txn: dict, chart_of_accounts: list) -> str:
    coa_str = "\n".join(
        f"  {code} — {name} ({acct_type}/{category})"
        for code, name, acct_type, category in chart_of_accounts
    )
    return f"""You are a senior accountant at a publicly traded real estate technology company.
Classify this transaction into a journal entry using the chart of accounts below.

TRANSACTION:
- Date: {txn['date']}
- Vendor: {txn.get('vendor', 'N/A')}
- Description: {txn['description']}
- Amount: ${txn['amount']:,.2f}
- Cost Center: {txn.get('cost_center', 'N/A')}
- Department: {txn.get('department', 'N/A')}

CHART OF ACCOUNTS:
{coa_str}

Respond with ONLY valid JSON (no markdown, no explanation):
{{
  "debit_account": "<account_code>",
  "debit_name": "<account_name>",
  "credit_account": "<account_code>",
  "credit_name": "<account_name>",
  "memo": "<1-2 sentence explanation>",
  "confidence": <0.0-1.0>,
  "reasoning": "<why this classification>"
}}"""


def classify_transaction(txn: dict, chart_of_accounts: list) -> JournalEntry:
    prompt = build_je_prompt(txn, chart_of_accounts)
    client = get_client()

    response = client.messages.create(
        model=MODEL_FAST,
        max_tokens=500,
        messages=[{"role": "user", "content": prompt}],
    )

    raw = response.content[0].text.strip()
    # Strip markdown code fences if present
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    parsed = json.loads(raw)

    confidence = float(parsed["confidence"])
    needs_review = (
        confidence < JE_CONFIDENCE_THRESHOLD
        or txn["amount"] > JE_MATERIALITY_THRESHOLD
    )

    return JournalEntry(
        date=txn["date"],
        description=txn["description"],
        debit_account=parsed["debit_account"],
        debit_amount=txn["amount"],
        credit_account=parsed["credit_account"],
        credit_amount=txn["amount"],
        memo=parsed["memo"],
        confidence=confidence,
        reasoning=parsed["reasoning"],
        needs_review=needs_review,
        source_transaction_id=txn.get("id", ""),
    )
