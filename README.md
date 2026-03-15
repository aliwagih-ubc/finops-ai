# FinOps AI

AI-powered finance automation platform demonstrating agentic workflows for journal entry classification, reconciliation & matching, flux analysis, and policy Q&A.

Built to demonstrate qualification for Opendoor's AI Solutions Engineer - Accounting role.

## Structure

```
apps/
  dashboard/    # Next.js product app (port 3000)
  journey/      # Build journey + adoption guide (port 3001)
packages/
  agents/       # Python FastAPI backend — 4 AI agents
  data/         # Synthetic data generators + seed scripts
  shared/       # Shared types and utilities
```

## Quick Start

### Backend
```bash
cd packages/agents
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env  # add ANTHROPIC_API_KEY
uvicorn src.server:app --reload --port 8000
```

### Dashboard
```bash
cd apps/dashboard
npm install
npm run dev  # http://localhost:3000
```

### Journey
```bash
cd apps/journey
npm install
npm run dev  # http://localhost:3001
```

## Tech Stack

- **Frontend:** Next.js 16, TypeScript, Tailwind CSS v4
- **Backend:** Python 3.11, FastAPI, Claude API (Anthropic)
- **Data:** SQLite, pre-computed embeddings
- **Deploy:** Vercel (dashboard + journey independently)
