import sys
import os
from datetime import datetime, timezone
from dataclasses import asdict

sys.path.insert(0, os.path.dirname(__file__))

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from common.audit import log_action, get_audit_log, get_db
from common.models import AuditEntry
from config import DB_PATH

app = FastAPI(title="FinOps AI Agents", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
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

    result = classify_transaction(txn, coa)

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
