from anthropic import Anthropic
from common.models import PolicyResult
from config import ANTHROPIC_API_KEY, MODEL_FAST
from policy.embeddings import search_policies

_client = None


def get_client() -> Anthropic:
    global _client
    if _client is None:
        _client = Anthropic(api_key=ANTHROPIC_API_KEY)
    return _client


def answer_policy_question(question: str, policy_chunks: list[dict]) -> PolicyResult:
    relevant = search_policies(question, policy_chunks, top_k=5)
    context = "\n\n---\n\n".join(
        f"[Source: {r['source']}]\n{r['text']}" for r in relevant
    )

    client = get_client()
    response = client.messages.create(
        model=MODEL_FAST,
        max_tokens=600,
        system=(
            "You are a finance policy expert for a publicly traded real estate technology company. "
            "Answer questions concisely by citing specific policy sections. "
            "If the answer isn't in the provided context, say so clearly. "
            "When appropriate, offer to draft an email reply."
        ),
        messages=[{
            "role": "user",
            "content": f"POLICY CONTEXT:\n{context}\n\nQUESTION: {question}"
        }],
    )

    return PolicyResult(
        answer=response.content[0].text.strip(),
        sources=[{"source": r["source"], "excerpt": r["text"][:200]} for r in relevant],
    )


def answer_policy_question_stream(question: str, policy_chunks: list[dict]):
    """Generator yielding SSE-formatted text chunks."""
    import json
    relevant = search_policies(question, policy_chunks, top_k=5)
    context = "\n\n---\n\n".join(
        f"[Source: {r['source']}]\n{r['text']}" for r in relevant
    )

    client = get_client()
    sources = [{"source": r["source"], "excerpt": r["text"][:200]} for r in relevant]

    with client.messages.stream(
        model=MODEL_FAST,
        max_tokens=600,
        system=(
            "You are a finance policy expert. Answer concisely citing policy sections. "
            "If unsure, say so."
        ),
        messages=[{
            "role": "user",
            "content": f"POLICY CONTEXT:\n{context}\n\nQUESTION: {question}"
        }],
    ) as stream:
        for text in stream.text_stream:
            yield f"data: {json.dumps({'text': text})}\n\n"

    yield f"data: {json.dumps({'sources': sources})}\n\n"
    yield "data: [DONE]\n\n"
