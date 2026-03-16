-- Chart of Accounts (modeled after Opendoor 10-K structure)
CREATE TABLE IF NOT EXISTS chart_of_accounts (
    account_code TEXT PRIMARY KEY,
    account_name TEXT NOT NULL,
    account_type TEXT NOT NULL,
    category TEXT NOT NULL,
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

-- GL extract (for reconciliation)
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
    source_a_type TEXT,
    source_b_id TEXT,
    source_b_type TEXT,
    match_type TEXT,
    confidence REAL,
    amount_diff REAL,
    notes TEXT,
    review_status TEXT DEFAULT 'pending',
    created_at TEXT DEFAULT (datetime('now'))
);

-- Financial statements (for flux analysis)
CREATE TABLE IF NOT EXISTS financial_statements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    period TEXT NOT NULL,
    line_item TEXT NOT NULL,
    section TEXT NOT NULL,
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
    line_items TEXT,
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
    line_items TEXT,
    status TEXT DEFAULT 'open'
);
