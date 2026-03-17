from openai import OpenAI
from common.models import PolicyResult
from config import OPENAI_API_KEY, MODEL_FAST
from policy.embeddings import search_policies

_client = None


def get_client() -> OpenAI:
    global _client
    if _client is None:
        _client = OpenAI(api_key=OPENAI_API_KEY)
    return _client


def answer_policy_question(question: str, policy_chunks: list[dict]) -> PolicyResult:
    relevant = search_policies(question, policy_chunks, top_k=5)
    context = "\n\n---\n\n".join(
        f"[Source: {r['source']}]\n{r['text']}" for r in relevant
    )

    client = get_client()
    response = client.chat.completions.create(
        model=MODEL_FAST,
        max_tokens=600,
        messages=[
            {
                "role": "system",
                "content": (
                    "You are a finance policy expert for a publicly traded real estate technology company. "
                    "Answer questions concisely by citing specific policy sections. "
                    "If the answer isn't in the provided context, say so clearly. "
                    "When appropriate, offer to draft an email reply."
                ),
            },
            {
                "role": "user",
                "content": f"POLICY CONTEXT:\n{context}\n\nQUESTION: {question}",
            },
        ],
    )

    return PolicyResult(
        answer=response.choices[0].message.content.strip(),
        sources=[{"source": r["source"], "excerpt": r["text"][:200], "score": round(r.get("score", 0), 3)} for r in relevant],
    )


def answer_policy_question_stream(question: str, policy_chunks: list[dict]):
    """Generator yielding SSE-formatted text chunks."""
    import json
    relevant = search_policies(question, policy_chunks, top_k=5)
    context = "\n\n---\n\n".join(
        f"[Source: {r['source']}]\n{r['text']}" for r in relevant
    )

    client = get_client()
    sources = [{"source": r["source"], "excerpt": r["text"][:200], "score": round(r.get("score", 0), 3)} for r in relevant]

    stream = client.chat.completions.create(
        model=MODEL_FAST,
        max_tokens=600,
        stream=True,
        messages=[
            {
                "role": "system",
                "content": (
                    "You are a finance policy expert. Answer concisely citing policy sections. "
                    "If unsure, say so."
                ),
            },
            {
                "role": "user",
                "content": f"POLICY CONTEXT:\n{context}\n\nQUESTION: {question}",
            },
        ],
    )
    for chunk in stream:
        text = chunk.choices[0].delta.content
        if text:
            yield f"data: {json.dumps({'text': text})}\n\n"

    yield f"data: {json.dumps({'sources': sources})}\n\n"
    yield "data: [DONE]\n\n"
