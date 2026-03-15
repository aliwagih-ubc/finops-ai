import sqlite3
from dataclasses import asdict

from common.models import AuditEntry


def get_db(db_path: str = "finops.db") -> sqlite3.Connection:
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    conn.execute("""
        CREATE TABLE IF NOT EXISTS audit_log (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT NOT NULL,
            agent TEXT NOT NULL,
            action TEXT NOT NULL,
            input_summary TEXT,
            output_summary TEXT,
            confidence REAL,
            review_status TEXT DEFAULT 'pending',
            reviewed_by TEXT DEFAULT ''
        )
    """)
    conn.commit()
    return conn


def log_action(entry: AuditEntry, db_path: str = "finops.db"):
    conn = get_db(db_path)
    conn.execute(
        """INSERT INTO audit_log
           (timestamp, agent, action, input_summary, output_summary,
            confidence, review_status, reviewed_by)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
        (
            entry.timestamp,
            entry.agent,
            entry.action,
            entry.input_summary,
            entry.output_summary,
            entry.confidence,
            entry.review_status,
            entry.reviewed_by,
        ),
    )
    conn.commit()
    conn.close()


def get_audit_log(limit: int = 100, db_path: str = "finops.db") -> list[dict]:
    conn = get_db(db_path)
    rows = conn.execute(
        "SELECT * FROM audit_log ORDER BY id DESC LIMIT ?", (limit,)
    ).fetchall()
    conn.close()
    return [dict(r) for r in rows]
