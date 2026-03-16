import os

CHUNK_SIZE = 600
OVERLAP = 100
POLICIES_DIR = os.path.join(
    os.path.dirname(__file__),
    "..", "..", "..", "..", "data", "policies"
)


def chunk_document(text: str, source: str) -> list[dict]:
    chunks = []
    for i in range(0, len(text), CHUNK_SIZE - OVERLAP):
        chunk_text = text[i:i + CHUNK_SIZE]
        if len(chunk_text.strip()) < 50:
            continue
        chunks.append({"text": chunk_text, "source": source, "offset": i})
    return chunks


def load_policies(policy_dir: str = POLICIES_DIR) -> list[dict]:
    chunks = []
    if not os.path.isdir(policy_dir):
        return chunks
    for fname in sorted(os.listdir(policy_dir)):
        if fname.endswith(".md"):
            with open(os.path.join(policy_dir, fname)) as f:
                text = f.read()
            chunks.extend(chunk_document(text, fname))
    return chunks


def search_policies(query: str, chunks: list[dict], top_k: int = 5) -> list[dict]:
    """Keyword-based search. In production, replace with Gemini Embeddings 2 cosine similarity."""
    query_words = set(query.lower().split())
    scored = []
    for chunk in chunks:
        text_lower = chunk["text"].lower()
        hits = sum(1 for word in query_words if word in text_lower)
        if hits > 0:
            scored.append({**chunk, "score": hits / max(len(query_words), 1)})
    scored.sort(key=lambda x: x["score"], reverse=True)
    return scored[:top_k]
