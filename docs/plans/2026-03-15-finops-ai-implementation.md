# FinOps AI Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build an agentic finance automation platform with 4 AI agents (Journal Entry, Reconciliation & Matching, Flux Analysis, Policy) demonstrating qualification for Opendoor's AI Solutions Engineer - Accounting role.

**Architecture:** Monorepo with two independently deployed Next.js apps (dashboard + journey) and a Python FastAPI backend serving 4 Claude-powered agents. SQLite for structured data, pre-computed embeddings for policy search, SSE streaming for chat.

**Tech Stack:** Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Python 3.11, FastAPI, Claude API (Anthropic SDK), SQLite, Vercel

**Reference projects:**
- `ODprojects/help-center-2.0/` — chat widget, embeddings, SSE streaming patterns
- `ODprojects/ops-anomaly-monitor/` — Python pipeline, synthetic data, config patterns

---

## Phase 1: Foundation

### Task 1: Monorepo Scaffolding

**Files:**
- Create: `apps/dashboard/package.json`
- Create: `apps/dashboard/tsconfig.json`
- Create: `apps/dashboard/next.config.ts`
- Create: `apps/dashboard/src/app/layout.tsx`
- Create: `apps/dashboard/src/app/page.tsx`
- Create: `apps/dashboard/src/app/globals.css`
- Create: `apps/journey/package.json`
- Create: `apps/journey/tsconfig.json`
- Create: `apps/journey/next.config.ts`
- Create: `apps/journey/src/app/layout.tsx`
- Create: `apps/journey/src/app/page.tsx`
- Create: `apps/journey/src/app/globals.css`
- Create: `packages/agents/requirements.txt`
- Create: `packages/agents/pyproject.toml`
- Create: `packages/data/.gitkeep`
- Create: `packages/shared/.gitkeep`
- Create: `.gitignore`
- Create: `README.md`

**Step 1: Create root `.gitignore`**

```gitignore
node_modules/
.next/
dist/
__pycache__/
*.pyc
.env
.env.local
*.db
*.sqlite
venv/
.venv/
```

**Step 2: Create dashboard Next.js app**

```bash
cd ODprojects/finops-ai && mkdir -p apps/dashboard/src/app
```

`apps/dashboard/package.json`:
```json
{
  "name": "finops-ai-dashboard",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev --port 3000",
    "build": "next build",
    "start": "next start"
  },
  "dependencies": {
    "next": "^16.1.6",
    "react": "^19.2.3",
    "react-dom": "^19.2.3",
    "lucide-react": "^0.575.0"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "^4",
    "tailwindcss": "^4",
    "typescript": "^5",
    "@types/react": "^19",
    "@types/node": "^20"
  }
}
```

`apps/dashboard/next.config.ts`:
```typescript
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/agents/:path*",
        destination: "http://localhost:8000/:path*",
      },
    ];
  },
};

export default nextConfig;
```

`apps/dashboard/tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx"],
  "exclude": ["node_modules"]
}
```

`apps/dashboard/postcss.config.mjs`:
```javascript
/** @type {import('postcss-load-config').Config} */
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};
export default config;
```

`apps/dashboard/src/app/globals.css`:
```css
@import "tailwindcss";

@theme inline {
  --color-finops-blue: #0042E6;
  --color-finops-blue-dark: #0035B8;
  --color-finops-green: #16A34A;
  --color-finops-amber: #D97706;
  --color-finops-red: #DC2626;
  --color-finops-bg: #F8FAFC;
  --color-finops-card: #FFFFFF;
  --color-finops-text: #1E293B;
  --color-finops-text-secondary: #64748B;
  --color-finops-border: #E2E8F0;
  --font-family-sans: 'Inter', system-ui, sans-serif;
  --font-family-mono: 'JetBrains Mono', 'Fira Code', monospace;
}

body {
  font-family: var(--font-family-sans);
  color: var(--color-finops-text);
  background: var(--color-finops-bg);
}
```

`apps/dashboard/src/app/layout.tsx`:
```typescript
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FinOps AI — Finance Automation Platform",
  description: "AI-powered finance workflow automation for enterprise teams",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

`apps/dashboard/src/app/page.tsx`:
```typescript
export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center">
      <h1 className="text-3xl font-bold">FinOps AI Dashboard</h1>
    </main>
  );
}
```

**Step 3: Create journey Next.js app**

```bash
mkdir -p apps/journey/src/app
```

`apps/journey/package.json`:
```json
{
  "name": "finops-ai-journey",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev --port 3001",
    "build": "next build",
    "start": "next start"
  },
  "dependencies": {
    "next": "^16.1.6",
    "react": "^19.2.3",
    "react-dom": "^19.2.3",
    "lucide-react": "^0.575.0"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "^4",
    "tailwindcss": "^4",
    "typescript": "^5",
    "@types/react": "^19",
    "@types/node": "^20"
  }
}
```

Journey app uses the same `tsconfig.json`, `postcss.config.mjs`, and `globals.css` as dashboard. Copy them.

`apps/journey/src/app/layout.tsx`:
```typescript
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FinOps AI — Build Journey & Adoption Guide",
  description: "How we built an AI-powered finance automation platform",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

`apps/journey/src/app/page.tsx`:
```typescript
export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center">
      <h1 className="text-3xl font-bold">FinOps AI — Build Journey</h1>
    </main>
  );
}
```

**Step 4: Create Python backend**

```bash
mkdir -p packages/agents/src/{je,recon,flux,policy,common}
mkdir -p packages/agents/tests
```

`packages/agents/requirements.txt`:
```
anthropic>=0.49.0
fastapi>=0.115.0
uvicorn>=0.34.0
python-dotenv>=1.0.0
pandas>=2.0.0
numpy>=1.24.0
pdfplumber>=0.11.0
pytest>=8.0.0
pytest-mock>=3.12.0
httpx>=0.28.0
```

`packages/agents/pyproject.toml`:
```toml
[project]
name = "finops-ai-agents"
version = "0.1.0"
requires-python = ">=3.11"

[tool.pytest.ini_options]
testpaths = ["tests"]
pythonpath = ["src"]
```

`packages/agents/.env.example`:
```
ANTHROPIC_API_KEY=sk-ant-...
```

**Step 5: Create package directories**

```bash
mkdir -p packages/data/{seed,pdfs,policies}
mkdir -p packages/shared
```

**Step 6: Verify both apps start**

```bash
cd apps/dashboard && npm install && npm run dev &
cd apps/journey && npm install && npm run dev &
# Verify http://localhost:3000 and http://localhost:3001 load
```

**Step 7: Init git and commit**

```bash
cd ODprojects/finops-ai
git init
git add .
git commit -m "chore: monorepo scaffolding — dashboard, journey, agents"
```

---

### Task 2: Python Backend — FastAPI Server + Config

**Files:**
- Create: `packages/agents/src/config.py`
- Create: `packages/agents/src/server.py`
- Create: `packages/agents/src/common/audit.py`
- Create: `packages/agents/src/common/models.py`
- Test: `packages/agents/tests/test_server.py`

**Step 1: Write config module**

`packages/agents/src/config.py`:
```python
import os
from dotenv import load_dotenv

load_dotenv()

ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY", "")

# Model selection: Haiku for high-volume, Sonnet for narratives
MODEL_FAST = "claude-haiku-4-5-20251001"
MODEL_SMART = "claude-sonnet-4-6-20250514"

# Journal Entry thresholds
JE_CONFIDENCE_THRESHOLD = 0.85
JE_MATERIALITY_THRESHOLD = 10_000

# Reconciliation tolerances
RECON_AMOUNT_TOLERANCE = 0.01  # $0.01
RECON_DATE_WINDOW_DAYS = 3

# Flux Analysis thresholds
FLUX_DOLLAR_THRESHOLD = 10_000
FLUX_PERCENT_THRESHOLD = 0.05  # 5%

# Database
DB_PATH = os.getenv("DB_PATH", "finops.db")
```

**Step 2: Write shared models**

`packages/agents/src/common/__init__.py`: empty

`packages/agents/src/common/models.py`:
```python
from dataclasses import dataclass, field, asdict
from datetime import datetime
from enum import Enum


class Severity(Enum):
    INFO = "info"
    WARNING = "warning"
    CRITICAL = "critical"


class ReviewStatus(Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"
    EDITED = "edited"


@dataclass
class AuditEntry:
    timestamp: str
    agent: str
    action: str
    input_summary: str
    output_summary: str
    confidence: float
    review_status: str = ReviewStatus.PENDING.value
    reviewed_by: str = ""

    def to_dict(self):
        return asdict(self)


@dataclass
class JournalEntry:
    date: str
    description: str
    debit_account: str
    debit_amount: float
    credit_account: str
    credit_amount: float
    memo: str
    confidence: float
    reasoning: str
    needs_review: bool
    source_transaction_id: str


@dataclass
class ReconMatch:
    source_a_id: str
    source_b_id: str
    match_type: str  # "exact", "fuzzy", "unmatched"
    confidence: float
    amount_diff: float
    notes: str


@dataclass
class FluxItem:
    line_item: str
    section: str  # Revenue, COGS, OpEx, Other
    current_period: float
    prior_period: float
    variance_dollar: float
    variance_percent: float
    is_material: bool
    narrative: str = ""


@dataclass
class PolicyResult:
    answer: str
    sources: list[dict] = field(default_factory=list)
    draft_email: str = ""


@dataclass
class EmailTriage:
    classification: str  # "policy", "vendor", "escalation", "other"
    confidence: float
    summary: str
    draft_response: str = ""
    policy_sources: list[dict] = field(default_factory=list)
```

**Step 3: Write audit logger**

`packages/agents/src/common/audit.py`:
```python
import json
import sqlite3
from datetime import datetime, timezone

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
```

**Step 4: Write FastAPI server shell**

`packages/agents/src/server.py`:
```python
import sys
import os

sys.path.insert(0, os.path.dirname(__file__))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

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
```

**Step 5: Write server test**

`packages/agents/tests/__init__.py`: empty

`packages/agents/tests/test_server.py`:
```python
from fastapi.testclient import TestClient
from server import app

client = TestClient(app)


def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
```

**Step 6: Run test**

```bash
cd packages/agents
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
pytest tests/test_server.py -v
```
Expected: PASS

**Step 7: Commit**

```bash
git add packages/agents/
git commit -m "feat: FastAPI server shell, config, shared models, audit logger"
```

---

### Task 3: SQLite Schema + Synthetic Data — Chart of Accounts

**Files:**
- Create: `packages/data/seed/schema.sql`
- Create: `packages/data/seed/chart_of_accounts.py`
- Create: `packages/data/seed/seed_all.py`
- Test: `packages/agents/tests/test_seed.py`

**Step 1: Write SQLite schema**

`packages/data/seed/schema.sql`:
```sql
-- Chart of Accounts (modeled after Opendoor 10-K structure)
CREATE TABLE IF NOT EXISTS chart_of_accounts (
    account_code TEXT PRIMARY KEY,
    account_name TEXT NOT NULL,
    account_type TEXT NOT NULL,  -- Asset, Liability, Equity, Revenue, Expense
    category TEXT NOT NULL,      -- Cash, AR, Inventory, COGS, OpEx, etc.
    parent_code TEXT,
    is_active INTEGER DEFAULT 1
);

-- Raw transactions (ERP export simulation)
CREATE TABLE IF NOT EXISTS transactions (
    id TEXT PRIMARY KEY,
    date TEXT NOT NULL,
    vendor TEXT,
    description TEXT NOT NULL,
    amount REAL NOT NULL,
    cost_center TEXT,
    department TEXT,
    reference TEXT,
    status TEXT DEFAULT 'unprocessed'
);

-- Draft journal entries (agent output)
CREATE TABLE IF NOT EXISTS journal_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    transaction_id TEXT REFERENCES transactions(id),
    date TEXT NOT NULL,
    debit_account TEXT REFERENCES chart_of_accounts(account_code),
    debit_amount REAL NOT NULL,
    credit_account TEXT REFERENCES chart_of_accounts(account_code),
    credit_amount REAL NOT NULL,
    memo TEXT,
    confidence REAL,
    reasoning TEXT,
    needs_review INTEGER DEFAULT 1,
    review_status TEXT DEFAULT 'pending',
    reviewed_by TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now'))
);

-- Bank statements (for reconciliation)
CREATE TABLE IF NOT EXISTS bank_statements (
    id TEXT PRIMARY KEY,
    date TEXT NOT NULL,
    description TEXT NOT NULL,
    amount REAL NOT NULL,
    balance REAL,
    reference TEXT,
    bank_name TEXT DEFAULT 'Chase'
);

-- GL extract (for reconciliation — other side)
CREATE TABLE IF NOT EXISTS gl_entries (
    id TEXT PRIMARY KEY,
    date TEXT NOT NULL,
    account_code TEXT,
    description TEXT NOT NULL,
    debit REAL DEFAULT 0,
    credit REAL DEFAULT 0,
    reference TEXT
);

-- Reconciliation results
CREATE TABLE IF NOT EXISTS recon_matches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    source_a_id TEXT,
    source_a_type TEXT,  -- 'bank' or 'invoice'
    source_b_id TEXT,
    source_b_type TEXT,  -- 'gl' or 'po'
    match_type TEXT,     -- 'exact', 'fuzzy', 'unmatched_a', 'unmatched_b'
    confidence REAL,
    amount_diff REAL,
    notes TEXT,
    review_status TEXT DEFAULT 'pending',
    created_at TEXT DEFAULT (datetime('now'))
);

-- Financial statements (for flux analysis)
CREATE TABLE IF NOT EXISTS financial_statements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    period TEXT NOT NULL,        -- '2025-Q3', '2025-Q2'
    line_item TEXT NOT NULL,
    section TEXT NOT NULL,       -- 'Revenue', 'COGS', 'OpEx', 'Other'
    amount REAL NOT NULL,
    entity TEXT DEFAULT 'Opendoor'
);

-- Invoices (for matching)
CREATE TABLE IF NOT EXISTS invoices (
    id TEXT PRIMARY KEY,
    vendor TEXT NOT NULL,
    invoice_number TEXT,
    date TEXT NOT NULL,
    total_amount REAL NOT NULL,
    tax_amount REAL DEFAULT 0,
    po_number TEXT,
    line_items TEXT,  -- JSON array
    pdf_path TEXT,
    status TEXT DEFAULT 'unmatched'
);

-- Purchase orders (for three-way match)
CREATE TABLE IF NOT EXISTS purchase_orders (
    id TEXT PRIMARY KEY,
    vendor TEXT NOT NULL,
    po_number TEXT NOT NULL,
    date TEXT NOT NULL,
    total_amount REAL NOT NULL,
    line_items TEXT,  -- JSON array
    status TEXT DEFAULT 'open'
);
```

**Step 2: Write chart of accounts generator**

The chart of accounts is modeled from Opendoor's 10-K/10-Q filings. This is a real estate technology company, so accounts reflect: home inventory, revenue from home sales, cost of homes sold, technology costs, marketing, G&A.

`packages/data/seed/chart_of_accounts.py`:
```python
"""
Chart of accounts modeled after a publicly traded real estate technology company.
Account structure derived from Opendoor's SEC filings (10-K, 10-Q).

References:
- Revenue recognition: ASC 606 (home sales recognized at closing)
- Inventory: ASC 330 (homes valued at lower of cost or NRV)
- General structure follows GAAP classification standards
"""

CHART_OF_ACCOUNTS = [
    # Assets
    ("1000", "Cash and Cash Equivalents", "Asset", "Cash", None),
    ("1010", "Restricted Cash", "Asset", "Cash", "1000"),
    ("1100", "Accounts Receivable", "Asset", "AR", None),
    ("1110", "AR - Home Sales", "Asset", "AR", "1100"),
    ("1120", "AR - Other", "Asset", "AR", "1100"),
    ("1200", "Real Estate Inventory", "Asset", "Inventory", None),
    ("1210", "Homes - Acquisition Cost", "Asset", "Inventory", "1200"),
    ("1220", "Homes - Renovation Cost", "Asset", "Inventory", "1200"),
    ("1230", "Homes - Holding Cost", "Asset", "Inventory", "1200"),
    ("1240", "Inventory Valuation Allowance", "Asset", "Inventory", "1200"),
    ("1300", "Prepaid Expenses", "Asset", "Prepaid", None),
    ("1400", "Property and Equipment, Net", "Asset", "Fixed Assets", None),
    ("1500", "Intangible Assets", "Asset", "Intangibles", None),
    ("1600", "Goodwill", "Asset", "Goodwill", None),

    # Liabilities
    ("2000", "Accounts Payable", "Liability", "AP", None),
    ("2010", "AP - Trade", "Liability", "AP", "2000"),
    ("2020", "AP - Renovation Vendors", "Liability", "AP", "2000"),
    ("2100", "Accrued Expenses", "Liability", "Accrued", None),
    ("2110", "Accrued Compensation", "Liability", "Accrued", "2100"),
    ("2120", "Accrued Property Taxes", "Liability", "Accrued", "2100"),
    ("2130", "Accrued Closing Costs", "Liability", "Accrued", "2100"),
    ("2200", "Credit Facilities", "Liability", "Debt", None),
    ("2210", "Senior Revolving Credit", "Liability", "Debt", "2200"),
    ("2220", "Asset-Backed Facility", "Liability", "Debt", "2200"),
    ("2300", "Deferred Revenue", "Liability", "Deferred", None),

    # Equity
    ("3000", "Common Stock", "Equity", "Equity", None),
    ("3100", "Additional Paid-In Capital", "Equity", "Equity", None),
    ("3200", "Retained Earnings", "Equity", "Equity", None),
    ("3300", "Treasury Stock", "Equity", "Equity", None),

    # Revenue
    ("4000", "Revenue", "Revenue", "Revenue", None),
    ("4010", "Home Sales Revenue", "Revenue", "Revenue", "4000"),
    ("4020", "Service Revenue", "Revenue", "Revenue", "4000"),
    ("4030", "Marketplace Revenue", "Revenue", "Revenue", "4000"),

    # Cost of Revenue
    ("5000", "Cost of Revenue", "Expense", "COGS", None),
    ("5010", "Cost of Homes Sold", "Expense", "COGS", "5000"),
    ("5020", "Renovation and Repair Costs", "Expense", "COGS", "5000"),
    ("5030", "Closing and Transaction Costs", "Expense", "COGS", "5000"),
    ("5040", "Holding Costs", "Expense", "COGS", "5000"),
    ("5050", "Inventory Valuation Adjustments", "Expense", "COGS", "5000"),

    # Operating Expenses
    ("6000", "Operating Expenses", "Expense", "OpEx", None),
    ("6100", "Sales and Marketing", "Expense", "OpEx", "6000"),
    ("6110", "Marketing and Advertising", "Expense", "OpEx", "6100"),
    ("6120", "Sales Compensation", "Expense", "OpEx", "6100"),
    ("6200", "Technology and Development", "Expense", "OpEx", "6000"),
    ("6210", "Engineering Salaries", "Expense", "OpEx", "6200"),
    ("6220", "Cloud Infrastructure", "Expense", "OpEx", "6200"),
    ("6230", "Software Licenses", "Expense", "OpEx", "6200"),
    ("6300", "General and Administrative", "Expense", "OpEx", "6000"),
    ("6310", "Executive Compensation", "Expense", "OpEx", "6300"),
    ("6320", "Legal and Professional Fees", "Expense", "OpEx", "6300"),
    ("6330", "Insurance", "Expense", "OpEx", "6300"),
    ("6340", "Office and Facilities", "Expense", "OpEx", "6300"),
    ("6350", "Depreciation and Amortization", "Expense", "OpEx", "6300"),

    # Other
    ("7000", "Interest Expense", "Expense", "Other", None),
    ("7010", "Interest on Credit Facilities", "Expense", "Other", "7000"),
    ("7100", "Other Income (Expense)", "Expense", "Other", None),
    ("8000", "Income Tax Expense", "Expense", "Tax", None),
]
```

**Step 3: Write seed script**

`packages/data/seed/seed_all.py`:
```python
"""
Seed the SQLite database with schema + chart of accounts.
Run: python3 packages/data/seed/seed_all.py
"""
import sqlite3
import os

from chart_of_accounts import CHART_OF_ACCOUNTS

DB_PATH = os.getenv("DB_PATH", os.path.join(os.path.dirname(__file__), "..", "..", "agents", "finops.db"))
SCHEMA_PATH = os.path.join(os.path.dirname(__file__), "schema.sql")


def seed():
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = sqlite3.connect(DB_PATH)

    # Apply schema
    with open(SCHEMA_PATH) as f:
        conn.executescript(f.read())

    # Seed chart of accounts
    conn.executemany(
        "INSERT OR IGNORE INTO chart_of_accounts (account_code, account_name, account_type, category, parent_code) VALUES (?, ?, ?, ?, ?)",
        CHART_OF_ACCOUNTS,
    )

    conn.commit()
    print(f"Seeded {len(CHART_OF_ACCOUNTS)} accounts into {DB_PATH}")
    conn.close()


if __name__ == "__main__":
    seed()
```

**Step 4: Write seed test**

`packages/agents/tests/test_seed.py`:
```python
import sqlite3
import tempfile
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "data", "seed"))
from chart_of_accounts import CHART_OF_ACCOUNTS


def test_chart_of_accounts_has_all_types():
    types = {row[2] for row in CHART_OF_ACCOUNTS}
    assert types == {"Asset", "Liability", "Equity", "Revenue", "Expense"}


def test_chart_of_accounts_codes_unique():
    codes = [row[0] for row in CHART_OF_ACCOUNTS]
    assert len(codes) == len(set(codes))


def test_seed_creates_tables():
    schema_path = os.path.join(
        os.path.dirname(__file__), "..", "..", "data", "seed", "schema.sql"
    )
    with tempfile.NamedTemporaryFile(suffix=".db", delete=False) as f:
        db_path = f.name

    try:
        conn = sqlite3.connect(db_path)
        with open(schema_path) as f:
            conn.executescript(f.read())

        tables = conn.execute(
            "SELECT name FROM sqlite_master WHERE type='table'"
        ).fetchall()
        table_names = {t[0] for t in tables}
        assert "chart_of_accounts" in table_names
        assert "transactions" in table_names
        assert "journal_entries" in table_names
        assert "bank_statements" in table_names
        assert "financial_statements" in table_names
        assert "invoices" in table_names
        conn.close()
    finally:
        os.unlink(db_path)
```

**Step 5: Run tests**

```bash
cd packages/agents && pytest tests/test_seed.py -v
```
Expected: 3 PASS

**Step 6: Run seed**

```bash
cd packages/data/seed && python3 seed_all.py
```
Expected: "Seeded 54 accounts into ..."

**Step 7: Commit**

```bash
git add packages/data/ packages/agents/tests/test_seed.py
git commit -m "feat: SQLite schema + chart of accounts seeded from Opendoor 10-K structure"
```

---

### Task 4: Synthetic Transaction Generator

**Files:**
- Create: `packages/data/seed/generate_transactions.py`
- Test: `packages/agents/tests/test_transactions.py`

**Step 1: Write transaction generator**

This generates 3 months of realistic transactions (~2,000/month) across the chart of accounts. Patterns modeled after a real estate tech company: home purchases, renovation costs, vendor payments, payroll, SaaS subscriptions, marketing spend.

`packages/data/seed/generate_transactions.py`:
```python
"""
Generate synthetic transactions for a real estate technology company.
Produces ~2,000 transactions/month across 3 months.

Pattern sources:
- Home acquisition/sale cycle: Opendoor 10-K (average holding period ~100 days)
- Vendor categories: renovation, title, inspection, utilities
- OpEx: cloud infra (AWS/GCP), SaaS, marketing, legal, payroll
"""
import json
import random
import sqlite3
import os
import uuid
from datetime import date, timedelta

SEED = 42
random.seed(SEED)

VENDORS = {
    "home_acquisition": [
        ("HomeSource LLC", "1210", "Home purchase — {city}"),
        ("PropDeal Inc.", "1210", "Home acquisition — {city}"),
        ("RealBuy Partners", "1210", "Property purchase — {city}"),
    ],
    "renovation": [
        ("ProReno Contractors", "5020", "Renovation — {scope}"),
        ("QualityFix Inc.", "5020", "Repair work — {scope}"),
        ("SwiftBuild Co.", "5020", "Home improvement — {scope}"),
    ],
    "closing_costs": [
        ("TitleOne Corp.", "5030", "Title and closing — {ref}"),
        ("EscrowFirst LLC", "5030", "Escrow services — {ref}"),
    ],
    "cloud_infra": [
        ("AWS", "6220", "Cloud infrastructure — {month}"),
        ("Google Cloud", "6220", "GCP services — {month}"),
        ("Snowflake Inc.", "6220", "Data warehouse — {month}"),
    ],
    "saas": [
        ("Slack Technologies", "6230", "SaaS subscription — Slack"),
        ("Atlassian", "6230", "SaaS subscription — Jira/Confluence"),
        ("NetSuite (Oracle)", "6230", "ERP license — NetSuite"),
        ("Ramp Financial", "6230", "Expense management — Ramp"),
    ],
    "marketing": [
        ("Google Ads", "6110", "Digital advertising — search"),
        ("Meta Platforms", "6110", "Digital advertising — social"),
        ("Zillow Group", "6110", "Listing fees — Zillow"),
    ],
    "legal": [
        ("Cooley LLP", "6320", "Legal services — {matter}"),
        ("Wilson Sonsini", "6320", "Legal advisory — {matter}"),
    ],
    "insurance": [
        ("State Farm", "6330", "Property insurance — portfolio"),
        ("Travelers", "6330", "General liability insurance"),
    ],
    "utilities": [
        ("PG&E", "5040", "Utilities — holding cost"),
        ("City Water Authority", "5040", "Water — holding cost"),
    ],
    "payroll": [
        ("ADP Payroll", "2110", "Payroll — bi-weekly"),
    ],
}

CITIES = ["Phoenix", "Dallas", "Atlanta", "Raleigh", "Nashville", "Austin", "Tampa", "Charlotte"]
SCOPES = ["kitchen remodel", "HVAC replacement", "roof repair", "flooring", "paint + fixtures", "bathroom update"]
MATTERS = ["SEC filing review", "employment matter", "IP advisory", "contract review"]
DEPARTMENTS = ["Operations", "Engineering", "Marketing", "G&A", "Sales", "Finance"]
COST_CENTERS = ["PHX-OPS", "DFW-OPS", "ATL-OPS", "RAL-OPS", "NSH-OPS", "HQ-ENG", "HQ-MKT", "HQ-GA"]

# Amount ranges by category (min, max)
AMOUNT_RANGES = {
    "home_acquisition": (180_000, 420_000),
    "renovation": (5_000, 45_000),
    "closing_costs": (3_000, 12_000),
    "cloud_infra": (80_000, 250_000),
    "saas": (2_000, 35_000),
    "marketing": (50_000, 300_000),
    "legal": (15_000, 80_000),
    "insurance": (8_000, 25_000),
    "utilities": (200, 800),
    "payroll": (800_000, 1_200_000),
}

# Monthly frequency (how many transactions of each type per month)
MONTHLY_FREQ = {
    "home_acquisition": (150, 250),
    "renovation": (100, 180),
    "closing_costs": (80, 150),
    "cloud_infra": (3, 5),
    "saas": (4, 8),
    "marketing": (5, 10),
    "legal": (2, 5),
    "insurance": (2, 3),
    "utilities": (40, 80),
    "payroll": (2, 2),
}


def generate_transactions(
    start_date: date = date(2025, 7, 1),
    months: int = 3,
) -> list[dict]:
    transactions = []

    for month_offset in range(months):
        month_start = date(
            start_date.year,
            start_date.month + month_offset,
            1,
        )
        if month_start.month > 12:
            month_start = date(month_start.year + 1, month_start.month - 12, 1)

        # Days in this month
        if month_start.month == 12:
            month_end = date(month_start.year + 1, 1, 1) - timedelta(days=1)
        else:
            month_end = date(month_start.year, month_start.month + 1, 1) - timedelta(days=1)
        days_in_month = (month_end - month_start).days + 1

        month_str = month_start.strftime("%B %Y")

        for category, vendors in VENDORS.items():
            freq_min, freq_max = MONTHLY_FREQ[category]
            count = random.randint(freq_min, freq_max)
            amt_min, amt_max = AMOUNT_RANGES[category]

            for _ in range(count):
                vendor_name, account_code, desc_template = random.choice(vendors)
                day = random.randint(1, days_in_month)
                tx_date = date(month_start.year, month_start.month, day)
                amount = round(random.uniform(amt_min, amt_max), 2)

                desc = desc_template.format(
                    city=random.choice(CITIES),
                    scope=random.choice(SCOPES),
                    ref=f"TX-{uuid.uuid4().hex[:8].upper()}",
                    month=month_str,
                    matter=random.choice(MATTERS),
                )

                transactions.append({
                    "id": f"TXN-{uuid.uuid4().hex[:12].upper()}",
                    "date": tx_date.isoformat(),
                    "vendor": vendor_name,
                    "description": desc,
                    "amount": amount,
                    "cost_center": random.choice(COST_CENTERS),
                    "department": random.choice(DEPARTMENTS),
                    "reference": f"REF-{uuid.uuid4().hex[:8].upper()}",
                    "status": "unprocessed",
                })

    transactions.sort(key=lambda t: t["date"])
    return transactions


def seed_transactions(db_path: str):
    conn = sqlite3.connect(db_path)
    txns = generate_transactions()
    conn.executemany(
        """INSERT OR IGNORE INTO transactions
           (id, date, vendor, description, amount, cost_center, department, reference, status)
           VALUES (:id, :date, :vendor, :description, :amount, :cost_center, :department, :reference, :status)""",
        txns,
    )
    conn.commit()
    print(f"Seeded {len(txns)} transactions into {db_path}")
    conn.close()
    return txns


if __name__ == "__main__":
    db_path = os.getenv(
        "DB_PATH",
        os.path.join(os.path.dirname(__file__), "..", "..", "agents", "finops.db"),
    )
    seed_transactions(db_path)
```

**Step 2: Write test**

`packages/agents/tests/test_transactions.py`:
```python
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "data", "seed"))

from generate_transactions import generate_transactions


def test_generates_realistic_volume():
    txns = generate_transactions(months=1)
    # Should produce ~500-1000 transactions per month
    assert len(txns) > 400
    assert len(txns) < 1500


def test_all_transactions_have_required_fields():
    txns = generate_transactions(months=1)
    for t in txns:
        assert t["id"].startswith("TXN-")
        assert t["date"]
        assert t["vendor"]
        assert t["amount"] > 0
        assert t["cost_center"]


def test_transactions_sorted_by_date():
    txns = generate_transactions(months=3)
    dates = [t["date"] for t in txns]
    assert dates == sorted(dates)


def test_three_months_spans_correctly():
    txns = generate_transactions(months=3)
    months = {t["date"][:7] for t in txns}
    assert len(months) == 3
```

**Step 3: Run tests**

```bash
cd packages/agents && pytest tests/test_transactions.py -v
```
Expected: 4 PASS

**Step 4: Commit**

```bash
git add packages/data/seed/generate_transactions.py packages/agents/tests/test_transactions.py
git commit -m "feat: synthetic transaction generator — ~2K/month, real estate tech patterns"
```

---

### Task 5: Synthetic Data — Bank Statements, GL Entries, Financial Statements

**Files:**
- Create: `packages/data/seed/generate_bank_gl.py`
- Create: `packages/data/seed/generate_financials.py`
- Modify: `packages/data/seed/seed_all.py` — call all generators
- Test: `packages/agents/tests/test_financials.py`

**Step 1: Write bank statement + GL generator**

`packages/data/seed/generate_bank_gl.py`:
```python
"""
Generate matching bank statements and GL entries for reconciliation testing.
Deliberately introduces ~5% discrepancies for the recon agent to find:
- Amount mismatches (rounding, fees)
- Date mismatches (cleared vs. posted)
- Missing entries (one side only)
- Duplicate entries
"""
import random
import sqlite3
import os
import uuid
from datetime import date, timedelta

SEED = 43
random.seed(SEED)


def generate_bank_gl_pairs(
    start_date: date = date(2025, 9, 1),
    days: int = 30,
    entries_per_day: int = 15,
) -> tuple[list[dict], list[dict]]:
    bank = []
    gl = []
    running_balance = 2_500_000.00

    for day_offset in range(days):
        current_date = start_date + timedelta(days=day_offset)
        if current_date.weekday() >= 5:
            continue  # skip weekends

        for _ in range(entries_per_day):
            entry_id = uuid.uuid4().hex[:10].upper()
            is_debit = random.random() < 0.6
            amount = round(random.uniform(500, 150_000), 2)
            if is_debit:
                amount = -amount

            desc_pool = [
                "Wire transfer", "ACH payment", "Check deposit",
                "Vendor payment", "Payroll", "Tax payment",
                "Interest income", "Service fee", "Refund",
                "Home purchase", "Renovation disbursement",
            ]
            desc = random.choice(desc_pool)

            running_balance += amount
            roll = random.random()

            # 95% normal match, 5% introduce discrepancies
            if roll < 0.02:
                # Amount mismatch (bank fee not in GL)
                bank.append({
                    "id": f"BNK-{entry_id}",
                    "date": current_date.isoformat(),
                    "description": desc,
                    "amount": round(amount - random.uniform(5, 50), 2),
                    "balance": round(running_balance, 2),
                    "reference": f"REF-{entry_id}",
                    "bank_name": "Chase",
                })
                gl.append({
                    "id": f"GL-{entry_id}",
                    "date": current_date.isoformat(),
                    "account_code": "1000",
                    "description": desc,
                    "debit": abs(amount) if amount > 0 else 0,
                    "credit": abs(amount) if amount < 0 else 0,
                    "reference": f"REF-{entry_id}",
                })
            elif roll < 0.035:
                # Date mismatch (bank clears 1-2 days later)
                bank_date = current_date + timedelta(days=random.randint(1, 2))
                bank.append({
                    "id": f"BNK-{entry_id}",
                    "date": bank_date.isoformat(),
                    "description": desc,
                    "amount": amount,
                    "balance": round(running_balance, 2),
                    "reference": f"REF-{entry_id}",
                    "bank_name": "Chase",
                })
                gl.append({
                    "id": f"GL-{entry_id}",
                    "date": current_date.isoformat(),
                    "account_code": "1000",
                    "description": desc,
                    "debit": abs(amount) if amount > 0 else 0,
                    "credit": abs(amount) if amount < 0 else 0,
                    "reference": f"REF-{entry_id}",
                })
            elif roll < 0.04:
                # Missing from GL (bank only)
                bank.append({
                    "id": f"BNK-{entry_id}",
                    "date": current_date.isoformat(),
                    "description": desc,
                    "amount": amount,
                    "balance": round(running_balance, 2),
                    "reference": f"REF-{entry_id}",
                    "bank_name": "Chase",
                })
            elif roll < 0.05:
                # Missing from bank (GL only)
                gl.append({
                    "id": f"GL-{entry_id}",
                    "date": current_date.isoformat(),
                    "account_code": "1000",
                    "description": desc,
                    "debit": abs(amount) if amount > 0 else 0,
                    "credit": abs(amount) if amount < 0 else 0,
                    "reference": f"REF-{entry_id}",
                })
            else:
                # Normal matching pair
                bank.append({
                    "id": f"BNK-{entry_id}",
                    "date": current_date.isoformat(),
                    "description": desc,
                    "amount": amount,
                    "balance": round(running_balance, 2),
                    "reference": f"REF-{entry_id}",
                    "bank_name": "Chase",
                })
                gl.append({
                    "id": f"GL-{entry_id}",
                    "date": current_date.isoformat(),
                    "account_code": "1000",
                    "description": desc,
                    "debit": abs(amount) if amount > 0 else 0,
                    "credit": abs(amount) if amount < 0 else 0,
                    "reference": f"REF-{entry_id}",
                })

    return bank, gl


def seed_bank_gl(db_path: str):
    conn = sqlite3.connect(db_path)
    bank, gl = generate_bank_gl_pairs()

    conn.executemany(
        """INSERT OR IGNORE INTO bank_statements
           (id, date, description, amount, balance, reference, bank_name)
           VALUES (:id, :date, :description, :amount, :balance, :reference, :bank_name)""",
        bank,
    )
    conn.executemany(
        """INSERT OR IGNORE INTO gl_entries
           (id, date, account_code, description, debit, credit, reference)
           VALUES (:id, :date, :account_code, :description, :debit, :credit, :reference)""",
        gl,
    )
    conn.commit()
    print(f"Seeded {len(bank)} bank entries + {len(gl)} GL entries into {db_path}")
    conn.close()
```

**Step 2: Write financial statement generator**

`packages/data/seed/generate_financials.py`:
```python
"""
Generate two periods of financial statements for flux analysis.
Amounts modeled on Opendoor's public 10-Q (scaled for demo).

Deliberately introduces material variances:
- Revenue decline (market softening)
- COGS increase (renovation cost inflation)
- Marketing spend decrease (budget cuts)
- Cloud infra increase (new platform features)
"""
import random
import sqlite3
import os

SEED = 44
random.seed(SEED)

# Base amounts (Q2) and variance multipliers (Q3)
# Format: (line_item, section, q2_base, q3_multiplier_range)
LINE_ITEMS = [
    # Revenue
    ("Home Sales Revenue", "Revenue", 450_000_000, (0.82, 0.88)),   # Market softening
    ("Service Revenue", "Revenue", 15_000_000, (1.05, 1.15)),       # Growing
    ("Marketplace Revenue", "Revenue", 8_000_000, (1.10, 1.20)),    # Growing

    # COGS
    ("Cost of Homes Sold", "COGS", 380_000_000, (0.85, 0.90)),     # Tracks revenue
    ("Renovation and Repair Costs", "COGS", 35_000_000, (1.15, 1.30)),  # Inflation
    ("Closing and Transaction Costs", "COGS", 18_000_000, (0.85, 0.92)),
    ("Holding Costs", "COGS", 12_000_000, (1.05, 1.15)),           # Longer holds
    ("Inventory Valuation Adjustments", "COGS", 8_000_000, (1.20, 1.80)),  # Big variance

    # OpEx
    ("Marketing and Advertising", "OpEx", 25_000_000, (0.60, 0.75)),  # Budget cuts
    ("Sales Compensation", "OpEx", 18_000_000, (0.90, 1.00)),
    ("Engineering Salaries", "OpEx", 22_000_000, (1.02, 1.08)),
    ("Cloud Infrastructure", "OpEx", 8_000_000, (1.25, 1.45)),      # Platform growth
    ("Software Licenses", "OpEx", 3_500_000, (1.00, 1.10)),
    ("Executive Compensation", "OpEx", 5_000_000, (1.00, 1.05)),
    ("Legal and Professional Fees", "OpEx", 6_000_000, (0.80, 1.40)),  # Lumpy
    ("Insurance", "OpEx", 4_000_000, (1.05, 1.15)),
    ("Office and Facilities", "OpEx", 3_000_000, (0.95, 1.05)),
    ("Depreciation and Amortization", "OpEx", 7_000_000, (1.02, 1.08)),

    # Other
    ("Interest on Credit Facilities", "Other", 15_000_000, (1.10, 1.25)),  # Rate increases
    ("Other Income (Expense)", "Other", -2_000_000, (0.50, 1.50)),
    ("Income Tax Expense", "Other", 1_000_000, (0.80, 1.20)),
]


def generate_financial_statements() -> list[dict]:
    rows = []
    for line_item, section, q2_base, (mult_low, mult_high) in LINE_ITEMS:
        q2_amount = round(q2_base * random.uniform(0.95, 1.05), 2)
        q3_amount = round(q2_amount * random.uniform(mult_low, mult_high), 2)

        rows.append({
            "period": "2025-Q2",
            "line_item": line_item,
            "section": section,
            "amount": q2_amount,
            "entity": "Opendoor",
        })
        rows.append({
            "period": "2025-Q3",
            "line_item": line_item,
            "section": section,
            "amount": q3_amount,
            "entity": "Opendoor",
        })

    return rows


def seed_financials(db_path: str):
    conn = sqlite3.connect(db_path)
    rows = generate_financial_statements()
    conn.executemany(
        """INSERT INTO financial_statements (period, line_item, section, amount, entity)
           VALUES (:period, :line_item, :section, :amount, :entity)""",
        rows,
    )
    conn.commit()
    print(f"Seeded {len(rows)} financial statement rows into {db_path}")
    conn.close()
```

**Step 3: Write test**

`packages/agents/tests/test_financials.py`:
```python
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "data", "seed"))

from generate_bank_gl import generate_bank_gl_pairs
from generate_financials import generate_financial_statements


def test_bank_gl_has_discrepancies():
    bank, gl = generate_bank_gl_pairs()
    bank_refs = {b["reference"] for b in bank}
    gl_refs = {g["reference"] for g in gl}
    # Should have some entries in one but not the other
    bank_only = bank_refs - gl_refs
    gl_only = gl_refs - bank_refs
    assert len(bank_only) > 0 or len(gl_only) > 0


def test_bank_gl_mostly_matches():
    bank, gl = generate_bank_gl_pairs()
    bank_refs = {b["reference"] for b in bank}
    gl_refs = {g["reference"] for g in gl}
    overlap = bank_refs & gl_refs
    # >90% should match
    assert len(overlap) / max(len(bank_refs), len(gl_refs)) > 0.90


def test_financial_statements_two_periods():
    rows = generate_financial_statements()
    periods = {r["period"] for r in rows}
    assert periods == {"2025-Q2", "2025-Q3"}


def test_financial_statements_all_sections():
    rows = generate_financial_statements()
    sections = {r["section"] for r in rows}
    assert sections == {"Revenue", "COGS", "OpEx", "Other"}


def test_financial_statements_have_material_variances():
    rows = generate_financial_statements()
    by_item = {}
    for r in rows:
        by_item.setdefault(r["line_item"], {})[r["period"]] = r["amount"]

    material_count = 0
    for item, periods in by_item.items():
        q2 = periods["2025-Q2"]
        q3 = periods["2025-Q3"]
        if q2 != 0:
            pct = abs(q3 - q2) / abs(q2)
            if pct > 0.05 and abs(q3 - q2) > 10_000:
                material_count += 1

    # Should have several material variances for flux analysis to find
    assert material_count >= 5
```

**Step 4: Run tests**

```bash
cd packages/agents && pytest tests/test_financials.py -v
```
Expected: 5 PASS

**Step 5: Update seed_all.py to call all generators**

Update `packages/data/seed/seed_all.py` to import and call `seed_transactions`, `seed_bank_gl`, `seed_financials`.

**Step 6: Commit**

```bash
git add packages/data/seed/ packages/agents/tests/test_financials.py
git commit -m "feat: synthetic bank/GL pairs with 5% discrepancies + financial statements with material variances"
```

---

### Task 6: Synthetic Data — Invoice PDFs + POs

**Files:**
- Create: `packages/data/seed/generate_invoices.py`
- Create: `packages/data/pdfs/` (generated PDF invoices)
- Test: `packages/agents/tests/test_invoices.py`

**Step 1: Write invoice + PO generator**

`packages/data/seed/generate_invoices.py`:
```python
"""
Generate synthetic invoices and matching POs for three-way matching.
Creates simple text-based PDFs using reportlab (or plain text files as fallback).
Introduces ~8% discrepancies: amount mismatches, missing POs, duplicate invoices.
"""
import json
import random
import sqlite3
import os
import uuid
from datetime import date, timedelta

SEED = 45
random.seed(SEED)

VENDORS = [
    ("ProReno Contractors", ["Kitchen remodel", "Bathroom update", "Flooring install"]),
    ("QualityFix Inc.", ["HVAC repair", "Roof patch", "Plumbing fix"]),
    ("SwiftBuild Co.", ["Paint + fixtures", "Deck repair", "Window replacement"]),
    ("TitleOne Corp.", ["Title search", "Closing services", "Document prep"]),
    ("City Landscaping", ["Lawn care", "Tree removal", "Fence install"]),
]


def generate_invoices_and_pos(count: int = 50) -> tuple[list[dict], list[dict]]:
    invoices = []
    pos = []

    for i in range(count):
        vendor_name, services = random.choice(VENDORS)
        po_number = f"PO-{2025}-{i+1:04d}"
        inv_number = f"INV-{uuid.uuid4().hex[:8].upper()}"
        inv_date = date(2025, 9, 1) + timedelta(days=random.randint(0, 29))

        num_lines = random.randint(1, 4)
        line_items = []
        for _ in range(num_lines):
            service = random.choice(services)
            qty = random.randint(1, 10)
            unit_price = round(random.uniform(200, 5000), 2)
            line_items.append({
                "description": service,
                "quantity": qty,
                "unit_price": unit_price,
                "total": round(qty * unit_price, 2),
            })

        subtotal = sum(li["total"] for li in line_items)
        tax = round(subtotal * 0.08, 2)
        total = round(subtotal + tax, 2)

        roll = random.random()

        if roll < 0.03:
            # Amount mismatch: invoice total differs from PO
            po_total = round(total * random.uniform(0.95, 0.99), 2)
        elif roll < 0.05:
            # Missing PO
            invoices.append({
                "id": f"INV-{uuid.uuid4().hex[:12].upper()}",
                "vendor": vendor_name,
                "invoice_number": inv_number,
                "date": inv_date.isoformat(),
                "total_amount": total,
                "tax_amount": tax,
                "po_number": "",
                "line_items": json.dumps(line_items),
                "pdf_path": "",
                "status": "unmatched",
            })
            continue
        elif roll < 0.08:
            # Duplicate invoice (same vendor, same amount, different number)
            invoices.append({
                "id": f"INV-{uuid.uuid4().hex[:12].upper()}",
                "vendor": vendor_name,
                "invoice_number": inv_number,
                "date": inv_date.isoformat(),
                "total_amount": total,
                "tax_amount": tax,
                "po_number": po_number,
                "line_items": json.dumps(line_items),
                "pdf_path": "",
                "status": "unmatched",
            })
            dup_number = f"INV-{uuid.uuid4().hex[:8].upper()}"
            invoices.append({
                "id": f"INV-{uuid.uuid4().hex[:12].upper()}",
                "vendor": vendor_name,
                "invoice_number": dup_number,
                "date": (inv_date + timedelta(days=1)).isoformat(),
                "total_amount": total,
                "tax_amount": tax,
                "po_number": po_number,
                "line_items": json.dumps(line_items),
                "pdf_path": "",
                "status": "unmatched",
            })
            pos.append({
                "id": f"PO-{uuid.uuid4().hex[:12].upper()}",
                "vendor": vendor_name,
                "po_number": po_number,
                "date": (inv_date - timedelta(days=random.randint(5, 15))).isoformat(),
                "total_amount": total,
                "line_items": json.dumps(line_items),
                "status": "open",
            })
            continue
        else:
            po_total = total

        invoices.append({
            "id": f"INV-{uuid.uuid4().hex[:12].upper()}",
            "vendor": vendor_name,
            "invoice_number": inv_number,
            "date": inv_date.isoformat(),
            "total_amount": total,
            "tax_amount": tax,
            "po_number": po_number,
            "line_items": json.dumps(line_items),
            "pdf_path": "",
            "status": "unmatched",
        })
        pos.append({
            "id": f"PO-{uuid.uuid4().hex[:12].upper()}",
            "vendor": vendor_name,
            "po_number": po_number,
            "date": (inv_date - timedelta(days=random.randint(5, 15))).isoformat(),
            "total_amount": po_total,
            "line_items": json.dumps(line_items),
            "status": "open",
        })

    return invoices, pos


def seed_invoices(db_path: str):
    conn = sqlite3.connect(db_path)
    invoices, pos = generate_invoices_and_pos()
    conn.executemany(
        """INSERT OR IGNORE INTO invoices
           (id, vendor, invoice_number, date, total_amount, tax_amount, po_number, line_items, pdf_path, status)
           VALUES (:id, :vendor, :invoice_number, :date, :total_amount, :tax_amount, :po_number, :line_items, :pdf_path, :status)""",
        invoices,
    )
    conn.executemany(
        """INSERT OR IGNORE INTO purchase_orders
           (id, vendor, po_number, date, total_amount, line_items, status)
           VALUES (:id, :vendor, :po_number, :date, :total_amount, :line_items, :status)""",
        pos,
    )
    conn.commit()
    print(f"Seeded {len(invoices)} invoices + {len(pos)} POs into {db_path}")
    conn.close()
```

**Step 2: Write test**

`packages/agents/tests/test_invoices.py`:
```python
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "data", "seed"))
from generate_invoices import generate_invoices_and_pos


def test_generates_invoices_and_pos():
    invoices, pos = generate_invoices_and_pos(count=50)
    assert len(invoices) > 40
    assert len(pos) > 35


def test_some_invoices_missing_po():
    invoices, pos = generate_invoices_and_pos(count=100)
    missing = [i for i in invoices if not i["po_number"]]
    assert len(missing) > 0


def test_invoice_amounts_positive():
    invoices, _ = generate_invoices_and_pos(count=50)
    for inv in invoices:
        assert inv["total_amount"] > 0
```

**Step 3: Run tests, commit**

```bash
pytest tests/test_invoices.py -v
git add packages/data/ packages/agents/tests/test_invoices.py
git commit -m "feat: synthetic invoice + PO generator with 8% discrepancies"
```

---

### Task 7: Policy Knowledge Base

**Files:**
- Create: `packages/data/policies/expense-policy.md`
- Create: `packages/data/policies/ap-procedures.md`
- Create: `packages/data/policies/travel-policy.md`
- Create: `packages/data/policies/vendor-management.md`
- Create: `packages/data/policies/close-procedures.md`

**Step 1: Write 5 synthetic finance policy documents**

These should read like real corporate finance policies — formal, specific, with approval thresholds, escalation paths, and compliance references. Each ~500-800 words. Content synthesized from standard corporate finance policy templates adapted for a real estate tech company.

Topics:
1. **Expense Policy** — approval thresholds ($500 manager, $5K director, $25K VP, $100K+ CFO), receipt requirements, prohibited expenses
2. **AP Procedures** — invoice intake, three-way match, payment terms (Net 30/45/60), exception handling
3. **Travel Policy** — booking requirements, per diem rates, expense reporting timeline
4. **Vendor Management** — onboarding, insurance requirements, W-9 collection, annual review
5. **Month-End Close Procedures** — timeline (close by WD+5), reconciliation checklist, flux analysis thresholds, sign-off chain

**Step 2: Commit**

```bash
git add packages/data/policies/
git commit -m "feat: synthetic finance policy knowledge base — 5 documents"
```

---

## Phase 2: Journal Entry Agent

### Task 8: JE Classification Agent — Backend

**Files:**
- Create: `packages/agents/src/je/__init__.py`
- Create: `packages/agents/src/je/classifier.py`
- Test: `packages/agents/tests/test_je.py`

**Step 1: Write failing test**

`packages/agents/tests/test_je.py`:
```python
import pytest
from unittest.mock import patch, MagicMock
from je.classifier import classify_transaction, build_je_prompt


def test_build_je_prompt_includes_transaction():
    txn = {
        "id": "TXN-001",
        "date": "2025-09-15",
        "vendor": "AWS",
        "description": "Cloud infrastructure — September 2025",
        "amount": 150000.00,
        "cost_center": "HQ-ENG",
    }
    prompt = build_je_prompt(txn, chart_of_accounts=[
        ("6220", "Cloud Infrastructure", "Expense", "OpEx"),
    ])
    assert "AWS" in prompt
    assert "150000" in prompt or "150,000" in prompt
    assert "6220" in prompt


@patch("je.classifier.get_client")
def test_classify_transaction_returns_journal_entry(mock_get_client):
    mock_client = MagicMock()
    mock_get_client.return_value = mock_client
    mock_client.messages.create.return_value = MagicMock(
        content=[MagicMock(text='{"debit_account":"6220","debit_name":"Cloud Infrastructure","credit_account":"2010","credit_name":"AP - Trade","memo":"Monthly AWS cloud infrastructure charges","confidence":0.95,"reasoning":"AWS is a cloud provider, maps to Cloud Infrastructure expense"}')]
    )

    txn = {
        "id": "TXN-001",
        "date": "2025-09-15",
        "vendor": "AWS",
        "description": "Cloud infrastructure — September 2025",
        "amount": 150000.00,
        "cost_center": "HQ-ENG",
        "department": "Engineering",
    }
    result = classify_transaction(txn, [("6220", "Cloud Infrastructure", "Expense", "OpEx")])
    assert result.debit_account == "6220"
    assert result.credit_account == "2010"
    assert result.confidence >= 0.9
    assert result.needs_review is False  # high confidence, below materiality not tested here


@patch("je.classifier.get_client")
def test_low_confidence_flags_review(mock_get_client):
    mock_client = MagicMock()
    mock_get_client.return_value = mock_client
    mock_client.messages.create.return_value = MagicMock(
        content=[MagicMock(text='{"debit_account":"7100","debit_name":"Other Income","credit_account":"1000","credit_name":"Cash","memo":"Unclear transaction","confidence":0.6,"reasoning":"Cannot determine exact classification"}')]
    )

    txn = {
        "id": "TXN-002",
        "date": "2025-09-15",
        "vendor": "Unknown Corp",
        "description": "Payment ref XYZ",
        "amount": 5000.00,
        "cost_center": "HQ-GA",
        "department": "G&A",
    }
    result = classify_transaction(txn, [])
    assert result.needs_review is True
```

**Step 2: Run test to verify it fails**

```bash
pytest tests/test_je.py -v
```
Expected: FAIL — `ModuleNotFoundError: No module named 'je'`

**Step 3: Implement classifier**

`packages/agents/src/je/__init__.py`: empty

`packages/agents/src/je/classifier.py`:
```python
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


def build_je_prompt(txn: dict, chart_of_accounts: list[tuple]) -> str:
    coa_str = "\n".join(
        f"  {code} — {name} ({acct_type}/{category})"
        for code, name, acct_type, category in chart_of_accounts
    )
    return f"""You are a senior accountant at a publicly traded real estate technology company.
Classify this transaction into a journal entry using the chart of accounts below.

TRANSACTION:
- Date: {txn['date']}
- Vendor: {txn['vendor']}
- Description: {txn['description']}
- Amount: ${txn['amount']:,.2f}
- Cost Center: {txn.get('cost_center', 'N/A')}
- Department: {txn.get('department', 'N/A')}

CHART OF ACCOUNTS:
{coa_str}

Respond with ONLY valid JSON:
{{
  "debit_account": "<account_code>",
  "debit_name": "<account_name>",
  "credit_account": "<account_code>",
  "credit_name": "<account_name>",
  "memo": "<1-2 sentence explanation>",
  "confidence": <0.0-1.0>,
  "reasoning": "<why this classification>"
}}"""


def classify_transaction(
    txn: dict, chart_of_accounts: list[tuple]
) -> JournalEntry:
    prompt = build_je_prompt(txn, chart_of_accounts)
    client = get_client()

    response = client.messages.create(
        model=MODEL_FAST,
        max_tokens=500,
        messages=[{"role": "user", "content": prompt}],
    )

    raw = response.content[0].text
    parsed = json.loads(raw)

    confidence = parsed["confidence"]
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
        source_transaction_id=txn["id"],
    )
```

**Step 4: Run tests**

```bash
pytest tests/test_je.py -v
```
Expected: 3 PASS

**Step 5: Commit**

```bash
git add packages/agents/src/je/ packages/agents/tests/test_je.py
git commit -m "feat: journal entry classifier agent with Claude API"
```

---

### Task 9: JE Agent — FastAPI Endpoint

**Files:**
- Modify: `packages/agents/src/server.py` — add JE routes
- Test: `packages/agents/tests/test_je_api.py`

**Step 1: Write failing test**

`packages/agents/tests/test_je_api.py`:
```python
from unittest.mock import patch, MagicMock
from fastapi.testclient import TestClient
from server import app

client = TestClient(app)


@patch("je.classifier.get_client")
def test_classify_endpoint(mock_get_client):
    mock_client = MagicMock()
    mock_get_client.return_value = mock_client
    mock_client.messages.create.return_value = MagicMock(
        content=[MagicMock(text='{"debit_account":"6220","debit_name":"Cloud Infrastructure","credit_account":"2010","credit_name":"AP - Trade","memo":"Cloud charges","confidence":0.92,"reasoning":"Cloud vendor"}')]
    )

    response = client.post("/je/classify", json={
        "id": "TXN-001",
        "date": "2025-09-15",
        "vendor": "AWS",
        "description": "Cloud infrastructure",
        "amount": 150000.0,
        "cost_center": "HQ-ENG",
        "department": "Engineering",
    })
    assert response.status_code == 200
    data = response.json()
    assert data["debit_account"] == "6220"
    assert "confidence" in data


def test_list_transactions():
    response = client.get("/je/transactions?limit=10")
    assert response.status_code == 200
    assert isinstance(response.json(), list)
```

**Step 2: Run to verify failure, then implement routes in server.py**

Add JE router to `server.py`:
```python
from je.classifier import classify_transaction
from common.audit import log_action, get_db
from common.models import AuditEntry
from config import DB_PATH

# ... inside server.py, add routes:

@app.post("/je/classify")
def classify_je(txn: dict):
    # Load chart of accounts from DB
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
        input_summary=f"{txn['vendor']}: ${txn['amount']:,.2f}",
        output_summary=f"DR {result.debit_account} / CR {result.credit_account}",
        confidence=result.confidence,
    ))

    return result.__dict__


@app.get("/je/transactions")
def list_transactions(limit: int = 50, status: str = "unprocessed"):
    conn = get_db(DB_PATH)
    rows = conn.execute(
        "SELECT * FROM transactions WHERE status = ? ORDER BY date DESC LIMIT ?",
        (status, limit),
    ).fetchall()
    conn.close()
    return [dict(r) for r in rows]
```

**Step 3: Run tests, commit**

```bash
pytest tests/test_je_api.py -v
git add packages/agents/src/server.py packages/agents/tests/test_je_api.py
git commit -m "feat: JE classify + list transactions API endpoints"
```

---

### Task 10: Reconciliation Agent — Backend

**Files:**
- Create: `packages/agents/src/recon/__init__.py`
- Create: `packages/agents/src/recon/matcher.py`
- Test: `packages/agents/tests/test_recon.py`

**Step 1: Write tests**

```python
# tests/test_recon.py
from recon.matcher import exact_match, fuzzy_match, reconcile


def test_exact_match_by_reference_and_amount():
    bank = [{"id": "B1", "reference": "REF-001", "amount": -500.0, "date": "2025-09-01", "description": "Payment"}]
    gl = [{"id": "G1", "reference": "REF-001", "debit": 0, "credit": 500.0, "date": "2025-09-01", "description": "Payment"}]
    matches = exact_match(bank, gl)
    assert len(matches) == 1
    assert matches[0].match_type == "exact"
    assert matches[0].confidence == 1.0


def test_fuzzy_match_date_tolerance():
    bank = [{"id": "B2", "reference": "REF-002", "amount": -1000.0, "date": "2025-09-03", "description": "Wire"}]
    gl = [{"id": "G2", "reference": "REF-002", "debit": 0, "credit": 1000.0, "date": "2025-09-01", "description": "Wire"}]
    matches = fuzzy_match(bank, gl, date_window=3, amount_tolerance=0.01)
    assert len(matches) == 1
    assert matches[0].match_type == "fuzzy"


def test_reconcile_finds_unmatched():
    bank = [
        {"id": "B1", "reference": "REF-001", "amount": -500.0, "date": "2025-09-01", "description": "A"},
        {"id": "B2", "reference": "REF-ORPHAN", "amount": -200.0, "date": "2025-09-01", "description": "B"},
    ]
    gl = [
        {"id": "G1", "reference": "REF-001", "debit": 0, "credit": 500.0, "date": "2025-09-01", "description": "A"},
    ]
    result = reconcile(bank, gl)
    assert any(m.match_type == "exact" for m in result)
    unmatched = [m for m in result if "unmatched" in m.match_type]
    assert len(unmatched) > 0
```

**Step 2: Implement matcher**

`packages/agents/src/recon/matcher.py`:
```python
from datetime import datetime, timedelta
from common.models import ReconMatch
from config import RECON_AMOUNT_TOLERANCE, RECON_DATE_WINDOW_DAYS


def exact_match(bank: list[dict], gl: list[dict]) -> list[ReconMatch]:
    matches = []
    gl_by_ref = {g["reference"]: g for g in gl}
    matched_gl = set()

    for b in bank:
        ref = b["reference"]
        if ref in gl_by_ref and ref not in matched_gl:
            g = gl_by_ref[ref]
            gl_amount = g["credit"] - g["debit"]
            bank_amount = b["amount"]
            if abs(abs(bank_amount) - abs(gl_amount)) <= RECON_AMOUNT_TOLERANCE and b["date"] == g["date"]:
                matches.append(ReconMatch(
                    source_a_id=b["id"],
                    source_b_id=g["id"],
                    match_type="exact",
                    confidence=1.0,
                    amount_diff=0.0,
                    notes="Exact match on reference, amount, and date",
                ))
                matched_gl.add(ref)

    return matches


def fuzzy_match(
    bank: list[dict], gl: list[dict],
    date_window: int = RECON_DATE_WINDOW_DAYS,
    amount_tolerance: float = RECON_AMOUNT_TOLERANCE,
    already_matched_bank: set | None = None,
    already_matched_gl: set | None = None,
) -> list[ReconMatch]:
    matches = []
    matched_b = already_matched_bank or set()
    matched_g = already_matched_gl or set()

    for b in bank:
        if b["id"] in matched_b:
            continue
        b_date = datetime.fromisoformat(b["date"])
        b_amt = abs(b["amount"])

        best = None
        best_score = 0

        for g in gl:
            if g["id"] in matched_g:
                continue
            g_date = datetime.fromisoformat(g["date"])
            g_amt = abs(g["credit"] - g["debit"])

            date_diff = abs((b_date - g_date).days)
            amt_diff = abs(b_amt - g_amt)

            if date_diff <= date_window and (amt_diff <= amount_tolerance or amt_diff / max(b_amt, 1) < 0.01):
                # Score: prefer closer dates and amounts
                score = 1.0 - (date_diff / (date_window + 1)) * 0.3 - min(amt_diff / max(b_amt, 1), 0.1) * 0.7
                if score > best_score:
                    best_score = score
                    best = (g, amt_diff, date_diff)

        if best:
            g, amt_diff, date_diff = best
            matches.append(ReconMatch(
                source_a_id=b["id"],
                source_b_id=g["id"],
                match_type="fuzzy",
                confidence=round(best_score, 3),
                amount_diff=round(amt_diff, 2),
                notes=f"Fuzzy: date diff {date_diff}d, amount diff ${amt_diff:.2f}",
            ))
            matched_b.add(b["id"])
            matched_g.add(g["id"])

    return matches


def reconcile(bank: list[dict], gl: list[dict]) -> list[ReconMatch]:
    # Pass 1: exact match
    exact = exact_match(bank, gl)
    matched_bank = {m.source_a_id for m in exact}
    matched_gl = {m.source_b_id for m in exact}

    # Pass 2: fuzzy match on remaining
    remaining_bank = [b for b in bank if b["id"] not in matched_bank]
    remaining_gl = [g for g in gl if g["id"] not in matched_gl]
    fuzzy = fuzzy_match(remaining_bank, remaining_gl,
                        already_matched_bank=set(), already_matched_gl=set())
    matched_bank.update(m.source_a_id for m in fuzzy)
    matched_gl.update(m.source_b_id for m in fuzzy)

    # Pass 3: unmatched
    unmatched = []
    for b in bank:
        if b["id"] not in matched_bank:
            unmatched.append(ReconMatch(
                source_a_id=b["id"], source_b_id="",
                match_type="unmatched_bank", confidence=0.0,
                amount_diff=abs(b["amount"]),
                notes=f"No GL match: {b['description']}",
            ))
    for g in gl:
        if g["id"] not in matched_gl:
            unmatched.append(ReconMatch(
                source_a_id="", source_b_id=g["id"],
                match_type="unmatched_gl", confidence=0.0,
                amount_diff=abs(g["credit"] - g["debit"]),
                notes=f"No bank match: {g['description']}",
            ))

    return exact + fuzzy + unmatched
```

**Step 3: Run tests, commit**

```bash
pytest tests/test_recon.py -v
git add packages/agents/src/recon/ packages/agents/tests/test_recon.py
git commit -m "feat: reconciliation matching engine — exact, fuzzy, unmatched detection"
```

---

### Task 11: Recon Agent — API Endpoint + Invoice Matching

**Files:**
- Modify: `packages/agents/src/server.py` — add recon routes
- Create: `packages/agents/src/recon/invoice_matcher.py`
- Test: `packages/agents/tests/test_recon_api.py`

Follow the same TDD pattern as Task 9. Add:
- `POST /recon/run` — runs bank↔GL reconciliation
- `GET /recon/results` — returns match results
- `POST /recon/match-invoice` — matches a single invoice against POs
- `GET /recon/invoices` — lists invoices by status

The invoice matcher uses Claude to extract data from invoice text (simulating PDF extraction) and matches against POs by vendor + PO number + amount tolerance.

**Commit:** `"feat: reconciliation + invoice matching API endpoints"`

---

### Task 12: Flux Analysis Agent — Backend

**Files:**
- Create: `packages/agents/src/flux/__init__.py`
- Create: `packages/agents/src/flux/analyzer.py`
- Test: `packages/agents/tests/test_flux.py`

**Step 1: Write tests**

```python
# tests/test_flux.py
from unittest.mock import patch, MagicMock
from flux.analyzer import compute_variances, generate_narrative, FluxItem


def test_compute_variances_finds_material():
    data = [
        {"line_item": "Revenue", "section": "Revenue", "period": "2025-Q2", "amount": 100_000_000},
        {"line_item": "Revenue", "section": "Revenue", "period": "2025-Q3", "amount": 85_000_000},
        {"line_item": "Office", "section": "OpEx", "period": "2025-Q2", "amount": 100_000},
        {"line_item": "Office", "section": "OpEx", "period": "2025-Q3", "amount": 102_000},
    ]
    items = compute_variances(data, dollar_threshold=10_000, pct_threshold=0.05)
    material = [i for i in items if i.is_material]
    assert len(material) == 1
    assert material[0].line_item == "Revenue"
    assert material[0].variance_dollar == -15_000_000


def test_variance_percent_calculation():
    data = [
        {"line_item": "X", "section": "OpEx", "period": "2025-Q2", "amount": 200},
        {"line_item": "X", "section": "OpEx", "period": "2025-Q3", "amount": 300},
    ]
    items = compute_variances(data, dollar_threshold=0, pct_threshold=0)
    assert abs(items[0].variance_percent - 0.50) < 0.001
```

**Step 2: Implement**

`packages/agents/src/flux/analyzer.py`:
```python
import json
from anthropic import Anthropic
from common.models import FluxItem
from config import ANTHROPIC_API_KEY, MODEL_SMART, FLUX_DOLLAR_THRESHOLD, FLUX_PERCENT_THRESHOLD

_client = None

def get_client() -> Anthropic:
    global _client
    if _client is None:
        _client = Anthropic(api_key=ANTHROPIC_API_KEY)
    return _client


def compute_variances(
    data: list[dict],
    dollar_threshold: float = FLUX_DOLLAR_THRESHOLD,
    pct_threshold: float = FLUX_PERCENT_THRESHOLD,
) -> list[FluxItem]:
    by_item = {}
    for row in data:
        by_item.setdefault(row["line_item"], {})[row["period"]] = row

    periods = sorted({row["period"] for row in data})
    if len(periods) < 2:
        return []
    prior, current = periods[0], periods[1]

    items = []
    for line_item, period_data in by_item.items():
        if prior not in period_data or current not in period_data:
            continue
        prior_amt = period_data[prior]["amount"]
        current_amt = period_data[current]["amount"]
        section = period_data[current]["section"]

        var_dollar = current_amt - prior_amt
        var_pct = var_dollar / prior_amt if prior_amt != 0 else 0

        is_material = abs(var_dollar) >= dollar_threshold and abs(var_pct) >= pct_threshold

        items.append(FluxItem(
            line_item=line_item,
            section=section,
            current_period=current_amt,
            prior_period=prior_amt,
            variance_dollar=var_dollar,
            variance_percent=round(var_pct, 4),
            is_material=is_material,
        ))

    return sorted(items, key=lambda x: abs(x.variance_dollar), reverse=True)


def generate_narrative(item: FluxItem) -> str:
    client = get_client()
    direction = "increased" if item.variance_dollar > 0 else "decreased"
    response = client.messages.create(
        model=MODEL_SMART,
        max_tokens=300,
        messages=[{"role": "user", "content": f"""You are writing the MD&A section of a 10-Q filing for a real estate technology company.
Write a 2-3 sentence narrative explaining this variance:

Line item: {item.line_item} ({item.section})
Prior period: ${item.prior_period:,.0f}
Current period: ${item.current_period:,.0f}
Variance: ${item.variance_dollar:,.0f} ({item.variance_percent:.1%}) — {direction}

Write in formal SEC filing style. Focus on likely business drivers. Do not speculate wildly."""}],
    )
    return response.content[0].text
```

**Step 3: Run tests, commit**

```bash
pytest tests/test_flux.py -v
git add packages/agents/src/flux/ packages/agents/tests/test_flux.py
git commit -m "feat: flux analysis agent — variance computation + SEC-style narratives"
```

---

### Task 13: Flux Agent — API Endpoint

**Files:**
- Modify: `packages/agents/src/server.py` — add flux routes
- Test: `packages/agents/tests/test_flux_api.py`

Add:
- `GET /flux/analyze?prior=2025-Q2&current=2025-Q3` — compute variances, generate narratives for material items
- `GET /flux/periods` — list available periods

**Commit:** `"feat: flux analysis API endpoints"`

---

### Task 14: Policy Agent — Embeddings + Chat

**Files:**
- Create: `packages/agents/src/policy/__init__.py`
- Create: `packages/agents/src/policy/embeddings.py`
- Create: `packages/agents/src/policy/chat.py`
- Create: `packages/agents/src/policy/triage.py`
- Test: `packages/agents/tests/test_policy.py`

**Step 1: Write embeddings module**

Follow the Help Center 2.0 pattern: chunk policy documents, pre-compute embeddings, cosine similarity search.

```python
# policy/embeddings.py
import json
import os
import hashlib
from anthropic import Anthropic
from config import ANTHROPIC_API_KEY

CHUNK_SIZE = 500  # chars per chunk
OVERLAP = 100

_client = None

def get_client():
    global _client
    if _client is None:
        _client = Anthropic(api_key=ANTHROPIC_API_KEY)
    return _client


def chunk_document(text: str, source: str) -> list[dict]:
    chunks = []
    for i in range(0, len(text), CHUNK_SIZE - OVERLAP):
        chunk_text = text[i:i + CHUNK_SIZE]
        if len(chunk_text.strip()) < 50:
            continue
        chunks.append({"text": chunk_text, "source": source, "offset": i})
    return chunks


def load_policies(policy_dir: str) -> list[dict]:
    chunks = []
    for fname in os.listdir(policy_dir):
        if fname.endswith(".md"):
            with open(os.path.join(policy_dir, fname)) as f:
                text = f.read()
            chunks.extend(chunk_document(text, fname))
    return chunks


def cosine_similarity(a: list[float], b: list[float]) -> float:
    dot = sum(x * y for x, y in zip(a, b))
    norm_a = sum(x * x for x in a) ** 0.5
    norm_b = sum(x * x for x in b) ** 0.5
    if norm_a == 0 or norm_b == 0:
        return 0.0
    return dot / (norm_a * norm_b)


def search_policies(query: str, embeddings_data: list[dict], top_k: int = 5) -> list[dict]:
    # For the demo, use keyword search as primary (embedding computation is expensive)
    # In production, pre-compute embeddings and use cosine similarity
    query_lower = query.lower()
    scored = []
    for chunk in embeddings_data:
        text_lower = chunk["text"].lower()
        score = sum(1 for word in query_lower.split() if word in text_lower) / max(len(query_lower.split()), 1)
        if score > 0:
            scored.append({**chunk, "score": score})
    scored.sort(key=lambda x: x["score"], reverse=True)
    return scored[:top_k]
```

**Step 2: Write chat module**

```python
# policy/chat.py
from anthropic import Anthropic
from common.models import PolicyResult
from config import ANTHROPIC_API_KEY, MODEL_FAST
from policy.embeddings import search_policies

_client = None

def get_client():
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
        max_tokens=500,
        system="You are a finance policy expert. Answer questions by citing specific policy sections. If unsure, say so. Optionally draft a brief email reply.",
        messages=[{"role": "user", "content": f"POLICY CONTEXT:\n{context}\n\nQUESTION: {question}"}],
    )

    return PolicyResult(
        answer=response.content[0].text,
        sources=[{"source": r["source"], "text": r["text"][:200]} for r in relevant],
    )
```

**Step 3: Write email triage module**

```python
# policy/triage.py
import json
from anthropic import Anthropic
from common.models import EmailTriage
from config import ANTHROPIC_API_KEY, MODEL_FAST
from policy.chat import answer_policy_question

_client = None

def get_client():
    global _client
    if _client is None:
        _client = Anthropic(api_key=ANTHROPIC_API_KEY)
    return _client


def triage_email(email_body: str, policy_chunks: list[dict]) -> EmailTriage:
    client = get_client()
    response = client.messages.create(
        model=MODEL_FAST,
        max_tokens=300,
        messages=[{"role": "user", "content": f"""Classify this inbound finance email into one of:
- "policy" — asking about company policy or procedures
- "vendor" — vendor inquiry (invoice status, payment, onboarding)
- "escalation" — complaint or urgent issue requiring management
- "other" — doesn't fit above categories

EMAIL:
{email_body}

Respond with JSON only:
{{"classification": "...", "confidence": 0.0-1.0, "summary": "one sentence"}}"""}],
    )

    parsed = json.loads(response.content[0].text)

    result = EmailTriage(
        classification=parsed["classification"],
        confidence=parsed["confidence"],
        summary=parsed["summary"],
    )

    # If policy-related, auto-draft a response
    if result.classification == "policy" and result.confidence >= 0.7:
        policy_result = answer_policy_question(email_body, policy_chunks)
        result.draft_response = policy_result.answer
        result.policy_sources = policy_result.sources

    return result
```

**Step 4: Write tests**

```python
# tests/test_policy.py
from policy.embeddings import chunk_document, search_policies


def test_chunk_document():
    text = "A" * 1200
    chunks = chunk_document(text, "test.md")
    assert len(chunks) >= 2
    assert all(c["source"] == "test.md" for c in chunks)


def test_search_policies_keyword():
    chunks = [
        {"text": "Expenses over $500 require manager approval", "source": "expense.md"},
        {"text": "Travel booking must be done 14 days in advance", "source": "travel.md"},
        {"text": "Vendor onboarding requires W-9 form", "source": "vendor.md"},
    ]
    results = search_policies("expense approval threshold", chunks, top_k=2)
    assert len(results) > 0
    assert results[0]["source"] == "expense.md"
```

**Step 5: Run tests, commit**

```bash
pytest tests/test_policy.py -v
git add packages/agents/src/policy/ packages/agents/tests/test_policy.py
git commit -m "feat: policy agent — embeddings search, chat, email triage"
```

---

### Task 15: Policy Agent — API Endpoints + Streaming Chat

**Files:**
- Modify: `packages/agents/src/server.py` — add policy routes
- Test: `packages/agents/tests/test_policy_api.py`

Add:
- `POST /policy/chat` — streaming SSE response (follow Help Center 2.0 pattern)
- `POST /policy/triage` — classify email + draft response
- `GET /policy/sources` — list available policy documents

**Commit:** `"feat: policy chat (SSE streaming) + email triage API endpoints"`

---

### Task 16: Audit Log — API Endpoint

**Files:**
- Modify: `packages/agents/src/server.py` — add audit routes

Add:
- `GET /audit?limit=100` — return audit log entries
- `PATCH /audit/{id}` — update review status (approve/reject)

**Commit:** `"feat: audit log API — list + review status updates"`

---

## Phase 3: Dashboard Frontend

### Task 17: Dashboard Layout + Navigation

**Files:**
- Create: `apps/dashboard/src/components/Sidebar.tsx`
- Create: `apps/dashboard/src/components/Header.tsx`
- Create: `apps/dashboard/src/components/TabNav.tsx`
- Modify: `apps/dashboard/src/app/layout.tsx`
- Modify: `apps/dashboard/src/app/page.tsx`

Build the shell: sidebar with FinOps AI branding, top header, tab navigation (Journal Entries | Recon & Match | Flux Analysis | Policy Agent | Audit Log).

Follow the Opendoor design language (blues, clean, enterprise). Reference IbexIQ for the sidebar pattern (dark sidebar, light content area).

**Commit:** `"feat: dashboard layout — sidebar, header, tab navigation"`

---

### Task 18: Journal Entry Tab

**Files:**
- Create: `apps/dashboard/src/components/je/TransactionTable.tsx`
- Create: `apps/dashboard/src/components/je/JEReviewPanel.tsx`
- Create: `apps/dashboard/src/components/je/BatchClassifyButton.tsx`
- Create: `apps/dashboard/src/app/api/je/route.ts` (proxy to FastAPI)

UI elements:
- Table of unprocessed transactions (paginated, sortable)
- "Classify" button per row → calls agent → shows draft JE with confidence badge
- Batch classify button for processing multiple
- Review panel: approve/reject/edit with inline editing
- Color-coded confidence: green (>0.9), amber (0.7-0.9), red (<0.7)

**Commit:** `"feat: journal entry tab — transaction table, classification, review panel"`

---

### Task 19: Reconciliation Tab

**Files:**
- Create: `apps/dashboard/src/components/recon/ReconDashboard.tsx`
- Create: `apps/dashboard/src/components/recon/MatchViewer.tsx`
- Create: `apps/dashboard/src/components/recon/InvoiceUpload.tsx`
- Create: `apps/dashboard/src/app/api/recon/route.ts`

UI elements:
- "Run Reconciliation" button → calls agent → shows results
- Side-by-side view: bank entries (left) ↔ GL entries (right)
- Color-coded matches: green (exact), amber (fuzzy), red (unmatched)
- Exception list with suggested actions
- Invoice upload section: drag-and-drop area → extraction preview → PO match results
- Summary stats: matched count, exception count, net difference

**Commit:** `"feat: reconciliation tab — side-by-side view, invoice matching, exceptions"`

---

### Task 20: Flux Analysis Tab

**Files:**
- Create: `apps/dashboard/src/components/flux/FluxDashboard.tsx`
- Create: `apps/dashboard/src/components/flux/WaterfallChart.tsx`
- Create: `apps/dashboard/src/components/flux/NarrativePanel.tsx`
- Create: `apps/dashboard/src/app/api/flux/route.ts`

UI elements:
- Period selector (dropdown for prior and current period)
- Waterfall chart showing variances by section (SVG-based, follow the playground SVG conventions from memory-tools)
- Expandable rows: click line item → see AI narrative
- Material items highlighted
- "Export Report" button → formatted text output
- "Generate All Narratives" → batch AI call for all material items

**Commit:** `"feat: flux analysis tab — waterfall chart, AI narratives, export"`

---

### Task 21: Policy Agent Tab + Chat Widget

**Files:**
- Create: `apps/dashboard/src/components/policy/PolicyDashboard.tsx`
- Create: `apps/dashboard/src/components/policy/EmailTriage.tsx`
- Create: `apps/dashboard/src/components/chat/ChatWidget.tsx`
- Create: `apps/dashboard/src/components/chat/ChatPanel.tsx`
- Create: `apps/dashboard/src/components/chat/useChat.ts`
- Create: `apps/dashboard/src/app/api/policy/route.ts`

UI elements:
- **Policy tab**: email triage interface
  - Text area to paste email content
  - "Triage" button → classification + confidence + summary
  - If policy-related: shows draft response with citations, "Copy to clipboard" button
  - History of triaged emails
- **Floating chat widget** (bottom-right, all tabs):
  - Port from Help Center 2.0 pattern
  - Streaming responses via SSE
  - Source citations inline
  - "Draft email reply" option

**Commit:** `"feat: policy tab + floating chat widget with SSE streaming"`

---

### Task 22: Audit Log Tab

**Files:**
- Create: `apps/dashboard/src/components/audit/AuditLog.tsx`
- Create: `apps/dashboard/src/app/api/audit/route.ts`

UI elements:
- Table: timestamp, agent, action, input, output, confidence, status
- Filter by agent, by status (pending/approved/rejected)
- Inline approve/reject buttons
- Color-coded status badges

**Commit:** `"feat: audit log tab — filterable, reviewable AI action history"`

---

## Phase 4: Journey App

### Task 23: Journey App — Layout + Tab Structure

**Files:**
- Modify: `apps/journey/src/app/page.tsx`
- Create: `apps/journey/src/components/TabSwitcher.tsx`
- Create: `apps/journey/src/components/journey/JourneyLayout.tsx`
- Create: `apps/journey/src/components/adoption/AdoptionLayout.tsx`

Two tabs: "Build Journey" and "Adoption Guide". Follow the Help Center build journey's scrollytelling pattern (split-pane, intersection observer, inline SVG diagrams) but as a React app instead of raw HTML.

**Commit:** `"feat: journey app layout — tabbed build journey + adoption guide"`

---

### Task 24: Build Journey — Chapters 1-3

**Files:**
- Create: `apps/journey/src/components/journey/chapters/Challenge.tsx`
- Create: `apps/journey/src/components/journey/chapters/JournalEntryAgent.tsx`
- Create: `apps/journey/src/components/journey/chapters/ReconAgent.tsx`

**Chapter 1: The Challenge**
- What finance teams at public companies do manually
- The scale problem (thousands of transactions, tight close deadlines)
- Why existing automation falls short (rules-based, brittle, can't handle unstructured data)

**Chapter 2: Journal Entry Agent**
- The problem → the build → the demo (embedded screenshots/GIFs) → the what-if → the rollout

**Chapter 3: Reconciliation & Matching Agent**
- Same structure. Include the Gemini Embeddings 2 what-if for multimodal matching.

**Commit:** `"feat: build journey chapters 1-3 — challenge, JE agent, recon agent"`

---

### Task 25: Build Journey — Chapters 4-6

**Files:**
- Create: `apps/journey/src/components/journey/chapters/FluxAgent.tsx`
- Create: `apps/journey/src/components/journey/chapters/PolicyAgent.tsx`
- Create: `apps/journey/src/components/journey/chapters/Platform.tsx`

**Chapter 4: Flux Analysis Agent**
- SEC filing context, MD&A writing, the what-if with Snowflake

**Chapter 5: Policy Agent**
- Email triage problem, the what-if with Outlook integration

**Chapter 6: The Platform**
- How the pieces connect
- Architecture diagram (SVG)
- What-if: full production deployment diagram (Snowflake → NetSuite → Slack → SOX controls)

**Commit:** `"feat: build journey chapters 4-6 — flux, policy, platform vision"`

---

### Task 26: Adoption Guide

**Files:**
- Create: `apps/journey/src/components/adoption/PhaseTimeline.tsx`
- Create: `apps/journey/src/components/adoption/TrainingGuide.tsx`
- Create: `apps/journey/src/components/adoption/MetricsDashboard.tsx`
- Create: `apps/journey/src/components/adoption/RiskRegister.tsx`

Sections:
1. **Phase timeline** (visual: shadow → draft → autonomous)
2. **Training materials** — per-module guides for accountants
3. **Success metrics** — what to measure, target benchmarks
4. **Risk register** — risks, mitigations, owners

**Commit:** `"feat: adoption guide — phased rollout, training, metrics, risk register"`

---

## Phase 5: Polish + Deploy

### Task 27: End-to-End Integration Test

**Files:**
- Create: `packages/agents/tests/test_e2e.py`

Test the full pipeline: seed data → classify transactions → run recon → compute flux → triage email. All with mocked Claude API calls. Verify audit log captures every action.

**Commit:** `"test: end-to-end pipeline integration test"`

---

### Task 28: Deployment Configuration

**Files:**
- Create: `apps/dashboard/vercel.json`
- Create: `apps/journey/vercel.json`
- Modify: `README.md` — setup instructions

Configure Vercel projects for independent deployment. Document local development setup (start FastAPI + both Next.js apps).

For the Python backend in demo mode: include a `--demo` flag that uses pre-computed agent responses (no API calls needed) so the deployed dashboard works without a running backend.

**Commit:** `"chore: Vercel deployment config + demo mode for dashboard"`

---

### Task 29: Screenshots + Final Polish

- Take screenshots of each tab for the build journey
- Ensure consistent styling across all tabs
- Test all interactive elements
- Final commit + push

**Commit:** `"feat: screenshots, polish, final build journey content"`

---

## Execution Order Summary

| Phase | Tasks | Estimated Commits |
|-------|-------|-------------------|
| 1: Foundation | Tasks 1-7 | 7 |
| 2: Agents (Backend) | Tasks 8-16 | 9 |
| 3: Dashboard (Frontend) | Tasks 17-22 | 6 |
| 4: Journey App | Tasks 23-26 | 4 |
| 5: Polish + Deploy | Tasks 27-29 | 3 |
| **Total** | **29 tasks** | **~29 commits** |
