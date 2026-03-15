import json
from anthropic import Anthropic
from common.models import EmailTriage
from config import ANTHROPIC_API_KEY, MODEL_FAST
from policy.chat import answer_policy_question

_client = None


def get_client() -> Anthropic:
    global _client
    if _client is None:
        _client = Anthropic(api_key=ANTHROPIC_API_KEY)
    return _client


def triage_email(email_body: str, policy_chunks: list[dict]) -> EmailTriage:
    client = get_client()
    response = client.messages.create(
        model=MODEL_FAST,
        max_tokens=300,
        messages=[{"role": "user", "content": f"""Classify this inbound finance department email into one of:
- "policy" — asking about company policy, procedures, or approval thresholds
- "vendor" — vendor inquiry about invoice status, payment, or onboarding
- "escalation" — complaint, dispute, or urgent issue requiring management attention
- "other" — doesn't fit above categories

EMAIL:
{email_body}

Respond with ONLY valid JSON:
{{"classification": "...", "confidence": 0.0, "summary": "one sentence summary"}}"""}],
    )

    raw = response.content[0].text.strip()
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    parsed = json.loads(raw)

    result = EmailTriage(
        classification=parsed["classification"],
        confidence=float(parsed["confidence"]),
        summary=parsed["summary"],
    )

    # Auto-draft response for policy emails with sufficient confidence
    if result.classification == "policy" and result.confidence >= 0.7:
        policy_result = answer_policy_question(email_body, policy_chunks)
        result.draft_response = policy_result.answer
        result.policy_sources = policy_result.sources

    return result
