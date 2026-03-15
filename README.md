# FinOps AI

AI-powered finance automation platform demonstrating agentic workflows for journal entry classification, reconciliation & matching, flux analysis, and policy Q&A.

Built to demonstrate qualification for Opendoor's **AI Solutions Engineer - Accounting** role.

> **Live demo:** [dashboard](https://finops-ai-dashboard.vercel.app) · [build journey](https://finops-ai-journey.vercel.app)

---

## What it does

| Agent | Description | Model |
|-------|-------------|-------|
| **Journal Entry Classifier** | Assigns debit/credit account codes to transactions against a 57-account COA modeled from Opendoor's 10-K | Claude Haiku 4.5 |
| **Reconciliation & Matching** | 3-pass bank↔GL reconciliation + AP invoice three-way match with exception flagging | Rule-based + Claude Haiku 4.5 |
| **Flux Analysis** | QoQ variance analysis with MD&A-quality narrative generation for material variances | Claude Sonnet 4.6 |
| **Policy Agent** | Real-time finance policy Q&A (SSE streaming) + inbound email triage with auto-draft | Claude Haiku 4.5 |

---

## Structure

```
apps/
  dashboard/    # Next.js product app (port 3000)
  journey/      # Build journey + adoption guide (port 3001)
packages/
  agents/       # Python FastAPI backend — 4 AI agents
  data/         # Synthetic data generators + seed scripts
```

---

## Quick Start

### 1. Backend (Python FastAPI)

```bash
cd packages/agents
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt

# Set API key
cp .env.example .env
# Edit .env: ANTHROPIC_API_KEY=sk-ant-...

# Seed the database (required for dashboard to have data)
python3 ../data/seed/seed_all.py

# Start server
uvicorn src.server:app --reload --port 8000
```

### 2. Dashboard

```bash
cd apps/dashboard
npm install
npm run dev   # http://localhost:3000
```

### 3. Journey App

```bash
cd apps/journey
npm install
npm run dev   # http://localhost:3001
```

---

## Tests

```bash
cd packages/agents
source .venv/bin/activate
python3 -m pytest tests/ -v   # 50 tests, all passing
```

---

## Deployment

### Backend → Railway / Render

Deploy `packages/agents` as a Python web service:

```
Start command: uvicorn src.server:app --host 0.0.0.0 --port 8000
Environment: ANTHROPIC_API_KEY=...
```

Copy the deployed URL (e.g. `https://finops-agents.railway.app`).

### Dashboard → Vercel

```bash
cd apps/dashboard
vercel --prod
# Set environment variable: AGENTS_URL=https://finops-agents.railway.app
```

### Journey App → Vercel

```bash
cd apps/journey
vercel --prod
```

---

## Tech Stack

- **Frontend:** Next.js 16, TypeScript, Tailwind CSS v4
- **Backend:** Python 3.11, FastAPI, Anthropic SDK
- **AI:** Claude Haiku 4.5 (high-volume) + Sonnet 4.6 (narratives)
- **Data:** SQLite with 1,597 transactions, synthetic from Opendoor 10-K
- **Deploy:** Vercel (frontend) + Railway (backend)

---

## Design Principles

- **Human-in-the-loop:** AI drafts, humans approve. Every action is logged.
- **SOX audit trail:** Immutable audit log with timestamp, model, confidence, reviewer.
- **Configurable thresholds:** Materiality, confidence, and escalation in `packages/agents/src/config.py`.
- **Realistic data:** Synthetic data modeled from Opendoor 10-K/10-Q filings.
