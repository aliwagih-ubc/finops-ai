# FinOps AI — Design Document

**Date:** 2026-03-15
**Author:** Ali Wagih
**Status:** Approved

---

## Purpose

Demonstrate qualification for the **AI Solutions Engineer - Accounting** role at Opendoor by building a production-grade agentic finance automation platform. The project targets three audiences:

1. The hiring manager for the AI Operations role — proving Ali can cover accounting automation from day one
2. The finance/accounting team leads — proving deep understanding of their pain points
3. Both — shared as a portfolio piece during the interview process

## Quality Bar

This project must speak to the level of a publicly traded company with established processes and smart people already doing significant automation. Specifically:

- **Audit trails on every AI action** — who triggered it, what the AI decided, confidence score, human approval/rejection. SOX compliance requires this.
- **Human-in-the-loop by default** — nothing auto-posts. AI drafts, humans approve.
- **Configurable thresholds** — materiality, confidence, tolerance. Finance teams tune these, not engineers.
- **Error handling for adversarial data** — malformed PDFs, duplicate invoices, partial matches, invalid GL codes. Surface gracefully, never silently fail.
- **Realistic synthetic data** — patterns sourced from SEC EDGAR filings (Opendoor's 10-K/10-Q), GAAP standards, realistic transaction volumes (thousands/month, multiple entities).

---

## Architecture

### Monorepo Structure

```
ODprojects/finops-ai/
├── apps/
│   ├── dashboard/          # Next.js — product (agents + chat + UI)
│   └── journey/            # Next.js — build journey + adoption guide (tabbed)
├── packages/
│   ├── agents/             # Python — all 4 agent implementations
│   ├── data/               # Synthetic data generators + sample PDFs + SQLite seeds
│   └── shared/             # Shared types, constants, config
├── docs/
│   └── plans/              # Design doc + implementation plans
└── README.md
```

### Deployment

| App | Purpose | Deployed independently |
|-----|---------|----------------------|
| `dashboard` | Working product — all 4 agents + chat + UI | Yes (Vercel) |
| `journey` | Build journey (tab 1) + Adoption guide (tab 2) | Yes (Vercel) |

Same repo, separate Vercel projects.

### System Architecture

```
┌─────────────────────────────────────────────────────┐
│                   Next.js Dashboard                  │
│  JE Tab │ Recon Tab │ Flux Tab │ Policy Tab │ Audit  │
│                + Floating Chat Widget                │
└──────────────────────┬──────────────────────────────┘
                       │ API Routes
┌──────────────────────┴──────────────────────────────┐
│              Python Agentic Backend                  │
├────────────┬────────────┬────────────┬──────────────┤
│  Journal   │  Recon &   │    Flux    │   Policy     │
│  Entry     │  Matching  │  Analysis  │   Agent      │
│  Agent     │  Agent     │  Agent     │ (Chat+Email) │
└────────────┴────────────┴────────────┴──────────────┘
                       │
          ┌────────────┴────────────┐
          │  Synthetic Data Layer   │
          │  SQLite + Sample PDFs   │
          │  + Policy Knowledge Base│
          └─────────────────────────┘
```

### AI Model Strategy

| Use case | Model | Rationale |
|----------|-------|-----------|
| High-volume ops (JE classification, invoice extraction, email triage) | Claude Haiku 4.5 | Fast, cost-effective |
| Narrative generation (flux analysis, complex recon reasoning) | Claude Sonnet 4.6 | Higher quality reasoning |
| Policy chat embeddings | Text embeddings | Semantic search (Help Center 2.0 pattern) |

**Production what-if:** In production at Opendoor, the Recon & Matching agent would use Google Gemini Embeddings 2 for multimodal embeddings — encoding invoices, receipts, photos, and system records into the same vector space. This eliminates separate extraction pipelines per document type.

---

## Agent Specifications

### Agent 1: Journal Entry Agent

**Purpose:** Automate transaction classification and journal entry drafting.

**Input:** Raw transaction records (CSV/JSON from synthetic "ERP export")

**Process:**
1. Read transaction — vendor, amount, date, description, cost center
2. Classify to GL accounts using Claude (chart of accounts structure derived from Opendoor's 10-K)
3. Generate debit/credit entry pairs with memo explanations
4. Assign confidence score (0-1)
5. Low confidence (<0.85) or high materiality (>$10K) → flag for human review
6. Log everything to audit trail

**Output:** Draft journal entry — accounts, amounts, memo, confidence, supporting reasoning

**Dashboard UI:** Table of pending entries → click to review → approve/reject/edit → audit log visible

---

### Agent 2: Reconciliation & Matching Agent

**Purpose:** Compare two data sources, find and resolve discrepancies. Handles both GL reconciliation and invoice/PO matching.

**Mode A — GL Reconciliation:**
- Input: Bank statement CSV + GL extract
- Exact match pass (amount + date)
- Fuzzy match pass (amount within tolerance, date within window, description similarity via embeddings)
- Unmatched items surfaced as exceptions with suggested matches ranked by confidence

**Mode B — Invoice/PO Matching:**
- Input: PDF invoices + PO/system records
- Extract structured data from PDF (vendor, invoice #, line items, amounts, tax) using Claude vision/document capabilities
- Three-way match: PO → receipt → invoice
- Flag discrepancies: amount mismatches, missing POs, duplicates, out-of-tolerance variances

**Mode C — Expense Receipt Matching (what-if):**
- Photos of receipts matched against expense reports or card transactions
- In demo: Claude vision extraction. In production: Gemini Embeddings 2 multimodal vector space.

**Output:** Match results, exception list, reconciliation summary report

**Dashboard UI:** Side-by-side view of both sources, matched items linked, exceptions highlighted with suggested actions

---

### Agent 3: Flux Analysis Agent

**Purpose:** Detect material variances between periods and generate narrative explanations suitable for SEC filings.

**Input:** Two periods of financial data (e.g., Q3 vs Q2, or month-over-month)

**Process:**
1. Compute variance for every line item ($ and %)
2. Filter by materiality threshold (configurable — e.g., >$10K and >5%)
3. For each material variance, Claude generates narrative explanation using context from underlying transactions
4. Group narratives by financial statement section (Revenue, COGS, OpEx, Other)
5. Format output in the style of actual 10-Q MD&A disclosures

**Output:** Flux report — line items, variances, AI-generated narratives, waterfall visualization

**Dashboard UI:** Waterfall chart of variances + expandable narrative sections + export to formatted report

---

### Agent 4: Finance Policy Agent

**Purpose:** Answer policy questions and triage inbound finance emails.

**Chat mode (inbound questions):**
- User asks a question via chat widget
- Semantic search over policy knowledge base (chunked + embedded, Help Center 2.0 architecture)
- Claude generates response citing specific policy sections
- Optionally drafts an email reply the user can copy/send
- Tracks common questions for FAQ generation

**Email triage mode (inbound emails):**
- Email content pasted or fed via simulated inbox
- Agent classifies: policy question, vendor inquiry, escalation, or other
- If policy-related → auto-draft response citing relevant policy
- If not policy-related → route to correct category with summary
- Dashboard shows: email in → classification → draft response → human approve/edit/send

**Dashboard UI:** Chat widget (floating, accessible from any tab) + Email triage tab within Policy section showing inbox → classification → draft → approval flow

---

## Synthetic Data Strategy

### Sources of Realism

| Data type | Source | What we extract |
|-----------|--------|----------------|
| Chart of accounts | Opendoor 10-K/10-Q (SEC EDGAR) | Account names, categories, hierarchy |
| Transaction patterns | GAAP standards + real estate industry norms | Proper debit/credit structures, common JE types |
| Financial statements | Opendoor public filings | Revenue/expense categories, line items, realistic magnitudes |
| Policy documents | Synthesized from standard corporate finance policies | Expense policies, AP procedures, approval matrices |
| Invoice PDFs | Generated with realistic vendor names, line items, amounts | Multi-format documents for extraction testing |

### Scale

- Thousands of transactions per month (not dozens)
- Multiple cost centers / business units
- Intercompany transactions where applicable
- Each dataset includes a README explaining what real-world pattern it models

---

## Dashboard Design

### Tab Structure

```
┌─────────────────────────────────────────────────┐
│  FinOps AI                              Ali W.  │
├────────┬────────┬────────┬────────┬─────────────┤
│ Journal│ Recon &│  Flux  │ Policy │   Audit     │
│ Entries│ Match  │Analysis│ Agent  │    Log      │
└────────┴────────┴────────┴────────┴─────────────┘
```

Plus a floating chat widget (bottom-right, same pattern as Help Center 2.0) connected to the Policy Agent chat mode, accessible from any tab.

### Audit Log Tab

Cross-cutting view of every AI action across all agents:
- Timestamp, agent, action, input summary, output summary, confidence, human decision (approved/rejected/edited), user

---

## Journey App Design

### Tab Structure

```
┌─────────────────────────────────────────────────┐
│  FinOps AI                                      │
├──────────────────┬──────────────────────────────┤
│  Build Journey   │   Adoption Guide             │
└──────────────────┴──────────────────────────────┘
```

### Build Journey Chapters

Each chapter follows this structure:
1. **The problem** — what the finance team currently does manually (sourced from real workflows at public companies)
2. **The build** — how the agent was designed, architectural decisions, trade-offs
3. **The demo** — embedded interactive demo or screenshots showing it working with synthetic data
4. **The what-if** — "With access to Opendoor's Snowflake/NetSuite data, this agent could process X thousand transactions per month, reducing Y hours of manual work to Z minutes of review time"
5. **The rollout** — how this specific module would be introduced to the team

Chapters:
- Chapter 1: The Challenge — why finance automation at a public company is hard
- Chapter 2: Journal Entry Agent
- Chapter 3: Reconciliation & Matching Agent
- Chapter 4: Flux Analysis Agent
- Chapter 5: Policy Agent
- Chapter 6: The Platform — how the pieces connect

### What-If Comparisons (per agent)

| Demo (what we show) | Production what-if (what we'd build at OD) |
|---------------------|---------------------------------------------|
| Claude extracts PDF invoices | Gemini Embeddings 2 encodes all doc types into shared vector space |
| SQLite with synthetic data | Snowflake queries against live financial data |
| Manual email paste | Outlook/Gmail API integration with auto-triage |
| Sample chart of accounts | NetSuite GL account hierarchy via API |
| Local audit log table | Compliance-grade audit trail integrated with SOX controls |
| Static policy knowledge base | Living knowledge base synced from internal wiki/SharePoint |

### Adoption Guide Sections

**Phase 1: Shadow mode**
- AI runs alongside humans, outputs compared but not acted on
- Builds trust + catches edge cases
- Duration: 2-4 weeks per module

**Phase 2: Draft mode**
- AI drafts, humans review and approve
- Metrics tracked: approval rate, edit rate, time saved
- Duration: 1-2 months

**Phase 3: Autonomous with exceptions**
- AI handles routine cases, escalates outliers
- Human review on a sampling basis
- Continuous monitoring for model drift

**Training materials:**
- Per-module guides written for accountants, not engineers
- "Here's what the AI does, here's what you check, here's when to escalate"

**Success metrics:**
- Accuracy (approval rate without edits)
- Time savings (hours reclaimed per month)
- Error rates (AI vs. manual baseline)
- Audit findings (should decrease or hold steady)

**Risk register:**
- Model drift — monitor accuracy metrics, retrain/re-prompt as needed
- Data quality — garbage in, garbage out. Input validation at every stage.
- Compliance gaps — SOX controls must be maintained. Audit trail is non-negotiable.
- Change resistance — shadow mode builds trust before requiring behavior change.

---

## What This Demonstrates

Mapping to the job description's requirements:

| JD Requirement | How this project demonstrates it |
|----------------|----------------------------------|
| Transform accounting challenges into system designs | This entire design document |
| Build AI-powered automation for finance | 4 production-grade agents |
| Automate journal entries, reconciliations, flux analysis | Agents 1, 2, 3 — deep, end-to-end |
| SQL, Python, agentic AI | Python agents, SQLite data layer, Claude API |
| Dashboards and controls for compliance | Audit log, human-in-the-loop, configurable thresholds |
| Partner with SOX and auditors | Audit trails, approval workflows, shadow mode rollout |
| Develop AI literacy across finance team | Adoption guide with training materials and phased rollout |
| LLM deployment and context engineering | Multi-model strategy (Haiku/Sonnet), prompt engineering, embedding architecture |
| Systems thinking | End-to-end pipeline design across 4 interconnected agents |
| Communication with technical and non-technical audiences | Build journey (technical) + Adoption guide (business) |
| High agency with experimentation mindset | Built the whole thing proactively as a portfolio piece |
