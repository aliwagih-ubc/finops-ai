import sys
import os
from datetime import datetime, timezone
from dataclasses import asdict

sys.path.insert(0, os.path.dirname(__file__))

from fastapi import FastAPI, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from openai import BadRequestError, AuthenticationError

from common.audit import log_action, get_audit_log, get_db
from common.models import AuditEntry
from config import DB_PATH

app = FastAPI(title="FinOps AI Agents", version="0.1.0")

ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok"}


# ── Journal Entry ──────────────────────────────────────────────────────────────

@app.post("/je/classify")
def classify_je(txn: dict):
    from je.classifier import classify_transaction
    conn = get_db(DB_PATH)
    coa = conn.execute(
        "SELECT account_code, account_name, account_type, category FROM chart_of_accounts"
    ).fetchall()
    conn.close()

    try:
        result = classify_transaction(txn, coa)
    except (BadRequestError, AuthenticationError) as e:
        raise HTTPException(status_code=402, detail=str(e))

    log_action(AuditEntry(
        timestamp=datetime.now(timezone.utc).isoformat(),
        agent="journal_entry",
        action="classify",
        input_summary=f"{txn.get('vendor','?')}: ${txn.get('amount',0):,.2f}",
        output_summary=f"DR {result.debit_account} / CR {result.credit_account} (conf={result.confidence:.2f})",
        confidence=result.confidence,
    ), DB_PATH)

    return asdict(result)


@app.get("/je/transactions")
def list_transactions(limit: int = 50, status: str = "unprocessed"):
    conn = get_db(DB_PATH)
    rows = conn.execute(
        "SELECT * FROM transactions WHERE status = ? ORDER BY date DESC LIMIT ?",
        (status, limit),
    ).fetchall()
    conn.close()
    return [dict(r) for r in rows]


@app.patch("/je/transactions/{txn_id}")
def update_transaction_status(txn_id: str, body: dict):
    conn = get_db(DB_PATH)
    conn.execute(
        "UPDATE transactions SET status = ? WHERE id = ?",
        (body.get("status", "processed"), txn_id),
    )
    conn.commit()
    conn.close()
    return {"ok": True}


# ── Reconciliation & Matching ──────────────────────────────────────────────────

@app.post("/recon/run")
def run_reconciliation():
    from recon.matcher import reconcile
    conn = get_db(DB_PATH)
    bank = [dict(r) for r in conn.execute("SELECT * FROM bank_statements ORDER BY date").fetchall()]
    gl = [dict(r) for r in conn.execute("SELECT * FROM gl_entries ORDER BY date").fetchall()]
    conn.close()

    results = reconcile(bank, gl)
    matched = [r for r in results if r.match_type in ("exact", "fuzzy")]
    unmatched = [r for r in results if "unmatched" in r.match_type]

    log_action(AuditEntry(
        timestamp=datetime.now(timezone.utc).isoformat(),
        agent="reconciliation",
        action="run_bank_gl",
        input_summary=f"{len(bank)} bank + {len(gl)} GL entries",
        output_summary=f"{len(matched)} matched, {len(unmatched)} exceptions",
        confidence=len(matched) / max(len(bank), 1),
    ), DB_PATH)

    return {
        "matched": [asdict(r) for r in matched],
        "unmatched": [asdict(r) for r in unmatched],
        "summary": {
            "total_bank": len(bank),
            "total_gl": len(gl),
            "matched_count": len(matched),
            "exception_count": len(unmatched),
            "match_rate": round(len(matched) / max(len(bank), 1), 3),
        },
    }


@app.get("/recon/preview")
def recon_preview():
    conn = get_db(DB_PATH)
    bank = [dict(r) for r in conn.execute(
        "SELECT * FROM bank_statements ORDER BY date DESC LIMIT 10"
    ).fetchall()]
    gl = [dict(r) for r in conn.execute(
        "SELECT * FROM gl_entries ORDER BY date DESC LIMIT 10"
    ).fetchall()]
    conn.close()
    return {"bank": bank, "gl": gl}


@app.get("/recon/invoices")
def list_invoices(status: str = "unmatched", limit: int = 50):
    conn = get_db(DB_PATH)
    rows = conn.execute(
        "SELECT * FROM invoices WHERE status = ? LIMIT ?", (status, limit)
    ).fetchall()
    conn.close()
    return [dict(r) for r in rows]


@app.post("/recon/match-invoice/{invoice_id}")
def match_invoice(invoice_id: str):
    from recon.invoice_matcher import match_invoice_to_po
    conn = get_db(DB_PATH)
    inv_row = conn.execute("SELECT * FROM invoices WHERE id = ?", (invoice_id,)).fetchone()
    if not inv_row:
        raise HTTPException(status_code=404, detail="Invoice not found")
    invoice = dict(inv_row)

    pos = [dict(r) for r in conn.execute("SELECT * FROM purchase_orders WHERE status = 'open'").fetchall()]
    conn.close()

    result = match_invoice_to_po(invoice, pos)

    log_action(AuditEntry(
        timestamp=datetime.now(timezone.utc).isoformat(),
        agent="reconciliation",
        action="match_invoice",
        input_summary=f"{invoice['vendor']} ${invoice['total_amount']:,.2f}",
        output_summary=f"{result.match_type} (conf={result.confidence:.2f})",
        confidence=result.confidence,
    ), DB_PATH)

    return asdict(result)


@app.get("/recon/invoices/{invoice_id}/detail")
def invoice_detail(invoice_id: str):
    import json as _json
    conn = get_db(DB_PATH)
    inv_row = conn.execute("SELECT * FROM invoices WHERE id = ?", (invoice_id,)).fetchone()
    if not inv_row:
        raise HTTPException(status_code=404, detail="Invoice not found")
    invoice = dict(inv_row)

    if isinstance(invoice.get("line_items"), str):
        try:
            invoice["line_items"] = _json.loads(invoice["line_items"])
        except (ValueError, TypeError):
            invoice["line_items"] = []

    po = None
    if invoice.get("po_number"):
        po_row = conn.execute(
            "SELECT * FROM purchase_orders WHERE po_number = ?",
            (invoice["po_number"],)
        ).fetchone()
        if po_row:
            po = dict(po_row)

    conn.close()
    return {"invoice": invoice, "purchase_order": po}


@app.post("/recon/upload-invoice-pdf")
async def upload_invoice_pdf_multipart(file: UploadFile):
    import pdfplumber, io
    from recon.invoice_matcher import extract_invoice_data, match_invoice_to_po

    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")

    raw_bytes = await file.read()
    text = ""
    with pdfplumber.open(io.BytesIO(raw_bytes)) as pdf:
        for page in pdf.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n"

    if not text.strip():
        raise HTTPException(status_code=422, detail="Could not extract text from PDF")

    try:
        extracted = extract_invoice_data(text)
    except (BadRequestError, AuthenticationError) as e:
        raise HTTPException(status_code=402, detail=str(e))

    conn = get_db(DB_PATH)
    pos = [dict(r) for r in conn.execute("SELECT * FROM purchase_orders WHERE status = 'open'").fetchall()]
    conn.close()

    invoice = {
        "id": f"PDF-{file.filename}",
        "vendor": extracted.get("vendor", "Unknown"),
        "total_amount": extracted.get("total", 0),
        "po_number": extracted.get("po_number", ""),
    }
    match = match_invoice_to_po(invoice, pos)

    log_action(AuditEntry(
        timestamp=datetime.now(timezone.utc).isoformat(),
        agent="reconciliation",
        action="upload_invoice_pdf",
        input_summary=f"{invoice['vendor']} ${invoice['total_amount']:,.2f} (PDF: {file.filename})",
        output_summary=f"{match.match_type} (conf={match.confidence:.2f})",
        confidence=match.confidence,
    ), DB_PATH)

    return {
        "extracted": extracted,
        "match": asdict(match),
    }


# ── Flux Analysis ──────────────────────────────────────────────────────────────

@app.get("/flux/periods")
def list_periods():
    conn = get_db(DB_PATH)
    rows = conn.execute(
        "SELECT DISTINCT period FROM financial_statements ORDER BY period"
    ).fetchall()
    conn.close()
    return [r["period"] for r in rows]


@app.get("/flux/statements")
def get_statements(period: str):
    conn = get_db(DB_PATH)
    rows = conn.execute(
        "SELECT * FROM financial_statements WHERE period = ? ORDER BY section, line_item",
        (period,),
    ).fetchall()
    conn.close()
    return [dict(r) for r in rows]


@app.get("/flux/analyze")
def analyze_flux(prior: str = "2025-Q2", current: str = "2025-Q3", narratives: bool = False):
    from flux.analyzer import compute_variances, generate_narrative
    from dataclasses import asdict as dc_asdict

    conn = get_db(DB_PATH)
    rows = conn.execute(
        "SELECT * FROM financial_statements WHERE period IN (?, ?)",
        (prior, current),
    ).fetchall()
    conn.close()

    data = [dict(r) for r in rows]
    items = compute_variances(data)

    if narratives:
        for item in items:
            if item.is_material:
                item.narrative = generate_narrative(item)

    material_items = [i for i in items if i.is_material]

    log_action(AuditEntry(
        timestamp=datetime.now(timezone.utc).isoformat(),
        agent="flux_analysis",
        action="analyze",
        input_summary=f"{prior} vs {current}",
        output_summary=f"{len(material_items)} material variances of {len(items)} total",
        confidence=1.0,
    ), DB_PATH)

    return {
        "prior": prior,
        "current": current,
        "items": [dc_asdict(i) for i in items],
        "material_count": len(material_items),
        "total_count": len(items),
    }


# ── Policy Agent ───────────────────────────────────────────────────────────────

_policy_chunks: list[dict] | None = None


def get_policy_chunks() -> list[dict]:
    global _policy_chunks
    if _policy_chunks is None:
        from policy.embeddings import load_policies
        _policy_chunks = load_policies()
    return _policy_chunks


@app.post("/policy/chat")
def policy_chat(body: dict):
    from policy.chat import answer_policy_question
    question = body.get("question", "").strip()
    if not question:
        raise HTTPException(status_code=400, detail="question required")

    try:
        result = answer_policy_question(question, get_policy_chunks())
    except (BadRequestError, AuthenticationError) as e:
        raise HTTPException(status_code=402, detail=str(e))

    log_action(AuditEntry(
        timestamp=datetime.now(timezone.utc).isoformat(),
        agent="policy",
        action="chat",
        input_summary=question[:100],
        output_summary=result.answer[:100],
        confidence=1.0,
    ), DB_PATH)

    return {"answer": result.answer, "sources": result.sources}


@app.post("/policy/chat/stream")
def policy_chat_stream(body: dict):
    from fastapi.responses import StreamingResponse
    from policy.chat import answer_policy_question_stream
    question = body.get("question", "").strip()
    if not question:
        raise HTTPException(status_code=400, detail="question required")

    return StreamingResponse(
        answer_policy_question_stream(question, get_policy_chunks()),
        media_type="text/event-stream",
    )


@app.post("/policy/triage")
def policy_triage(body: dict):
    from policy.triage import triage_email
    from dataclasses import asdict as dc_asdict
    email_body = body.get("email", "").strip()
    if not email_body:
        raise HTTPException(status_code=400, detail="email required")

    try:
        result = triage_email(email_body, get_policy_chunks())
    except (BadRequestError, AuthenticationError) as e:
        raise HTTPException(status_code=402, detail=str(e))

    log_action(AuditEntry(
        timestamp=datetime.now(timezone.utc).isoformat(),
        agent="policy",
        action="triage",
        input_summary=email_body[:100],
        output_summary=f"{result.classification} (conf={result.confidence:.2f}): {result.summary}",
        confidence=result.confidence,
    ), DB_PATH)

    return dc_asdict(result)


@app.get("/policy/sources")
def list_policy_sources():
    chunks = get_policy_chunks()
    sources_map: dict[str, dict] = {}
    for c in chunks:
        src = c["source"]
        if src not in sources_map:
            sources_map[src] = {"source": src, "chunk_count": 0, "preview": c["text"][:150]}
        sources_map[src]["chunk_count"] += 1
    return {"sources": list(sources_map.values()), "total_chunks": len(chunks)}


# ── Audit Log ──────────────────────────────────────────────────────────────────

@app.get("/audit")
def get_audit(limit: int = 100):
    return get_audit_log(limit=limit, db_path=DB_PATH)


@app.patch("/audit/{entry_id}")
def update_audit_entry(entry_id: int, body: dict):
    conn = get_db(DB_PATH)
    conn.execute(
        "UPDATE audit_log SET review_status = ?, reviewed_by = ? WHERE id = ?",
        (body.get("review_status", "approved"), body.get("reviewed_by", ""), entry_id),
    )
    conn.commit()
    conn.close()
    return {"ok": True}
