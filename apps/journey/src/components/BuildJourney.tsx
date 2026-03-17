"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, CheckCircle, Zap, ArrowRight, ExternalLink } from "lucide-react";

const CHAPTERS = [
  { id: "challenge", num: "01", title: "The Challenge" },
  { id: "journal", num: "02", title: "Journal Entry Agent" },
  { id: "recon", num: "03", title: "Reconciliation & Matching" },
  { id: "flux", num: "04", title: "Flux Analysis" },
  { id: "policy", num: "05", title: "Policy Agent" },
  { id: "vision", num: "06", title: "Platform Vision" },
];

function WhatIf({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div
      className="rounded-2xl p-5 border-l-4 my-6"
      style={{ background: "var(--color-od-tag-blue)", borderLeftColor: "var(--color-od-blue)" }}
    >
      <div className="flex items-center gap-2 mb-2">
        <Zap size={14} style={{ color: "var(--color-od-blue)" }} />
        <span className="text-xs font-bold uppercase tracking-wide" style={{ color: "var(--color-od-blue)" }}>
          In Production: {title}
        </span>
      </div>
      <div className="text-sm leading-relaxed" style={{ color: "var(--color-od-blue)" }}>{children}</div>
    </div>
  );
}

function KeyPoint({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div
      className="rounded-2xl border p-4 flex items-start gap-3"
      style={{ background: "var(--color-od-bg-primary)", borderColor: "var(--color-od-bg-tertiary)" }}
    >
      <div className="mt-0.5 flex-shrink-0">{icon}</div>
      <div>
        <div className="text-xs font-semibold" style={{ color: "var(--color-od-text-secondary)" }}>{label}</div>
        <div className="text-sm font-medium mt-0.5" style={{ color: "var(--color-od-text-primary)" }}>{value}</div>
      </div>
    </div>
  );
}

function CompareTable({ rows }: { rows: Array<{ aspect: string; demo: string; production: string }> }) {
  return (
    <div className="rounded-2xl border overflow-hidden my-6" style={{ borderColor: "var(--color-od-bg-tertiary)" }}>
      <table className="w-full text-sm">
        <thead>
          <tr style={{ background: "var(--color-od-bg-secondary)", borderBottom: "1px solid var(--color-od-bg-tertiary)" }}>
            <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--color-od-text-secondary)" }}>Aspect</th>
            <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--color-od-blue)" }}>Demo (This Project)</th>
            <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--color-od-success)" }}>Production (Opendoor)</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b last:border-b-0" style={{ borderColor: "var(--color-od-bg-tertiary)" }}>
              <td className="px-4 py-3 font-medium text-xs" style={{ color: "var(--color-od-text-secondary)" }}>{r.aspect}</td>
              <td className="px-4 py-3 text-xs" style={{ color: "var(--color-od-text-primary)" }}>{r.demo}</td>
              <td className="px-4 py-3 text-xs" style={{ color: "var(--color-od-success)" }}>{r.production}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// SVG pipeline diagram
function PipelineDiagram({ steps }: { steps: string[] }) {
  const VW = 900, VH = 80, NW = 120, NH = 44, NY = VH / 2;
  const count = steps.length;
  const NGAP = (VW - NW * count) / (count - 1);

  const nx = (i: number) => i * (NW + NGAP);

  return (
    <div className="my-6 overflow-x-auto">
      <svg
        width={VW} height={VH}
        viewBox={`0 0 ${VW} ${VH}`}
        style={{ display: "block", width: "100%", height: "auto", maxWidth: VW }}
      >
        {/* Arrows */}
        {steps.slice(0, -1).map((_, i) => {
          const x1 = nx(i) + NW;
          const x2 = nx(i + 1);
          const midX = (x1 + x2) / 2;
          const y = NY;
          return (
            <g key={i}>
              <line x1={x1} y1={y} x2={midX - 6} y2={y} stroke="#94A3B8" strokeWidth="1.5" />
              <line x1={midX + 6} y1={y} x2={x2 - 4} y2={y} stroke="#94A3B8" strokeWidth="1.5" />
              <polygon
                points={`${x2 - 4},${y} ${x2 - 10},${y - 4} ${x2 - 10},${y + 4}`}
                fill="#64748B"
              />
            </g>
          );
        })}
        {/* Nodes */}
        {steps.map((label, i) => (
          <g key={i}>
            <rect
              x={nx(i)} y={NY - NH / 2}
              width={NW} height={NH}
              rx="8"
              fill="#0042E6"
              opacity="0.9"
            />
            <text
              x={nx(i) + NW / 2} y={NY + 1}
              textAnchor="middle" dominantBaseline="middle"
              fontSize="10" fontWeight="600" fill="#fff"
              fontFamily="system-ui, sans-serif"
            >
              {label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function ChapterHeader({ num, title, subtitle }: { num: string; title: string; subtitle: string }) {
  return (
    <div className="mb-8">
      <div className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: "var(--color-od-blue)" }}>
        Chapter {num}
      </div>
      <h2 className="text-3xl font-bold mb-3" style={{ color: "var(--color-od-text-primary)" }}>{title}</h2>
      <p className="text-lg leading-relaxed" style={{ color: "var(--color-od-text-secondary)" }}>{subtitle}</p>
    </div>
  );
}

function Ch01Challenge() {
  return (
    <section id="challenge" className="py-16 border-b" style={{ borderColor: "var(--color-od-bg-tertiary)" }}>
      <ChapterHeader
        num="01"
        title="The Challenge"
        subtitle="Opendoor processes thousands of transactions per month across home acquisitions, renovations, and operations — all requiring accurate GL coding, reconciliation, and policy compliance."
      />

      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { stat: "~800", label: "Transactions / month", sub: "Home acquisitions, renovations, ops" },
          { stat: "3–5 days", label: "Month-end close", sub: "Manual coding & reconciliation" },
          { stat: "SOX §404", label: "Compliance requirement", sub: "Documented controls & audit trail" },
        ].map(({ stat, label, sub }) => (
          <div key={label} className="rounded-2xl border p-5 text-center" style={{ background: "var(--color-od-bg-primary)", borderColor: "var(--color-od-bg-tertiary)" }}>
            <div className="text-3xl font-bold mb-1" style={{ color: "var(--color-od-blue)" }}>{stat}</div>
            <div className="text-sm font-semibold mb-0.5" style={{ color: "var(--color-od-text-primary)" }}>{label}</div>
            <div className="text-xs" style={{ color: "var(--color-od-text-secondary)" }}>{sub}</div>
          </div>
        ))}
      </div>

      <h3 className="text-lg font-bold mb-4" style={{ color: "var(--color-od-text-primary)" }}>Where time was being lost</h3>
      <div className="grid grid-cols-2 gap-3 mb-8">
        {[
          { pain: "Manual GL coding", detail: "Accountants spend 30–40% of close week manually assigning account codes to transactions" },
          { pain: "PDF invoice matching", detail: "AP team cross-references invoice PDFs against PO records line-by-line, catching ~5% discrepancies after hours of effort" },
          { pain: "Policy email volume", detail: "Finance team fields 50+ repetitive policy questions per month — approval thresholds, payment terms, travel rules" },
          { pain: "QoQ variance explanations", detail: "Writing MD&A narratives for material variances takes 1–2 days during each earnings cycle" },
        ].map(({ pain, detail }) => (
          <div key={pain} className="rounded-2xl border p-4 flex gap-3" style={{ background: "var(--color-od-bg-primary)", borderColor: "var(--color-od-bg-tertiary)" }}>
            <AlertTriangle size={16} className="flex-shrink-0 mt-0.5" style={{ color: "var(--color-od-amber)" }} />
            <div>
              <div className="text-sm font-semibold mb-1" style={{ color: "var(--color-od-text-primary)" }}>{pain}</div>
              <div className="text-xs leading-relaxed" style={{ color: "var(--color-od-text-secondary)" }}>{detail}</div>
            </div>
          </div>
        ))}
      </div>

      <h3 className="text-lg font-bold mb-4" style={{ color: "var(--color-od-text-primary)" }}>Design principles</h3>
      <div className="grid grid-cols-3 gap-3">
        {[
          { title: "Human-in-the-loop", desc: "AI drafts, humans approve. Every action is logged with confidence score and timestamp." },
          { title: "SOX-ready audit trail", desc: "Immutable log of every AI decision, approval, and override. Ready for external auditors." },
          { title: "Configurable thresholds", desc: "Materiality, confidence, and escalation thresholds are defined in config — not hardcoded." },
        ].map(({ title, desc }) => (
          <div key={title} className="rounded-2xl border p-4" style={{ background: "var(--color-od-bg-primary)", borderColor: "var(--color-od-bg-tertiary)" }}>
            <CheckCircle size={16} className="mb-2" style={{ color: "var(--color-od-success)" }} />
            <div className="text-sm font-semibold mb-1" style={{ color: "var(--color-od-text-primary)" }}>{title}</div>
            <div className="text-xs leading-relaxed" style={{ color: "var(--color-od-text-secondary)" }}>{desc}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Ch02Journal() {
  return (
    <section id="journal" className="py-16 border-b" style={{ borderColor: "var(--color-od-bg-tertiary)" }}>
      <ChapterHeader
        num="02"
        title="Journal Entry Agent"
        subtitle="Claude Haiku 4.5 classifies transactions against a 57-account chart of accounts modeled from Opendoor's 10-K, generating debit/credit pairs with confidence scores and MD&A-ready explanations."
      />

      <PipelineDiagram steps={["Transaction", "Build Prompt", "Claude Haiku", "Parse JSON", "Audit Log"]} />

      <div className="grid grid-cols-2 gap-4 mb-8">
        <div>
          <h3 className="text-sm font-bold mb-3" style={{ color: "var(--color-od-text-primary)" }}>How it works</h3>
          <ol className="space-y-3">
            {[
              "Transaction arrives with vendor, amount, category, and description",
              "Agent builds a structured prompt including all 57 COA accounts with their types",
              "Claude Haiku returns a JSON object: debit account, credit account, confidence, explanation",
              "If confidence < 85% OR amount > $10,000 → flagged for human review",
              "Every classification is written to the audit log with timestamp",
            ].map((step, i) => (
              <li key={i} className="flex gap-3 text-sm" style={{ color: "var(--color-od-text-secondary)" }}>
                <span className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold text-white" style={{ background: "var(--color-od-blue)" }}>
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </div>
        <div>
          <h3 className="text-sm font-bold mb-3" style={{ color: "var(--color-od-text-primary)" }}>SOX controls</h3>
          <div className="space-y-2">
            {[
              { label: "Confidence threshold", value: "85% — below this, human review required" },
              { label: "Materiality threshold", value: "$10,000 — large amounts always reviewed" },
              { label: "Dual-key control", value: "AI drafts entry; human posts to GL" },
              { label: "Audit trail", value: "Every classification logged with model, confidence, input/output" },
            ].map(({ label, value }) => (
              <div key={label} className="flex gap-2 text-xs">
                <span className="font-semibold flex-shrink-0" style={{ color: "var(--color-od-text-primary)" }}>{label}:</span>
                <span style={{ color: "var(--color-od-text-secondary)" }}>{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <WhatIf title="NetSuite Integration">
        In production, the COA hierarchy would be fetched live from NetSuite via its REST API, ensuring the agent always uses the current account structure. Account segment validation (subsidiary, class, department) would be enforced before any GL posting. The human approval step maps directly to NetSuite's journal entry approval workflow.
      </WhatIf>

      <CompareTable rows={[
        { aspect: "Chart of Accounts", demo: "57 accounts from 10-K (SQLite)", production: "Live NetSuite COA via REST API or MCP, full segment hierarchy" },
        { aspect: "AI Model", demo: "Claude Haiku 4.5 (fast, cost-efficient)", production: "Same — Haiku 4.5 at ~$0.002/1K tokens" },
        { aspect: "Review workflow", demo: "Approve button in dashboard", production: "NetSuite journal entry approval workflow" },
        { aspect: "Data volume", demo: "~800 synthetic transactions modelled from NetSuite export", production: "~24,000 transactions/year across subsidiaries" },
      ]} />
    </section>
  );
}

function Ch03Recon() {
  return (
    <section id="recon" className="py-16 border-b" style={{ borderColor: "var(--color-od-bg-tertiary)" }}>
      <ChapterHeader
        num="03"
        title="Reconciliation & Matching"
        subtitle="A two-part agent: 3-pass bank↔GL reconciliation using fuzzy scoring, and AP invoice three-way match (invoice ↔ PO ↔ receipt). Realistic discrepancies injected at 5% to demonstrate exception handling."
      />

      <PipelineDiagram steps={["Bank Stmts", "GL Entries", "Exact Match", "Fuzzy Match", "Exceptions"]} />

      <div className="grid grid-cols-2 gap-6 mb-8">
        <div>
          <h3 className="text-sm font-bold mb-3" style={{ color: "var(--color-od-text-primary)" }}>3-Pass Reconciliation</h3>
          <div className="space-y-3">
            {[
              { pass: "Pass 1: Exact", desc: "Amount matches within $0.01 AND date within 1 day", color: "var(--color-od-success)" },
              { pass: "Pass 2: Fuzzy", desc: "Weighted score: 70% amount similarity + 30% date proximity. Threshold: 0.8", color: "var(--color-od-amber)" },
              { pass: "Pass 3: Unmatched", desc: "Remaining entries flagged as bank-only or GL-only exceptions", color: "var(--color-od-error)" },
            ].map(({ pass, desc, color }) => (
              <div key={pass} className="flex gap-3 p-3 rounded-lg border" style={{ background: "var(--color-od-bg-secondary)", borderColor: "var(--color-od-bg-tertiary)" }}>
                <ArrowRight size={14} className="mt-0.5 flex-shrink-0" style={{ color }} />
                <div>
                  <div className="text-xs font-bold" style={{ color }}>{pass}</div>
                  <div className="text-xs mt-0.5" style={{ color: "var(--color-od-text-secondary)" }}>{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h3 className="text-sm font-bold mb-3" style={{ color: "var(--color-od-text-primary)" }}>Invoice Three-Way Match</h3>
          <div className="space-y-2 text-xs" style={{ color: "var(--color-od-text-secondary)" }}>
            <p>Match invoice against PO and receipt in two passes:</p>
            <ol className="space-y-1.5 pl-3">
              <li><strong style={{ color: "var(--color-od-text-primary)" }}>PO# exact:</strong> Invoice PO number matches a known open PO</li>
              <li><strong style={{ color: "var(--color-od-text-primary)" }}>Vendor+Amount fuzzy:</strong> Same vendor within ±$50 or ±0.5%</li>
              <li><strong style={{ color: "var(--color-od-text-primary)" }}>Exceptions:</strong> Missing PO, amount mismatch, duplicate invoice</li>
            </ol>
            <div className="mt-3 p-3 rounded-lg border" style={{ background: "var(--color-od-bg-secondary)", borderColor: "var(--color-od-bg-tertiary)" }}>
              <div className="font-semibold mb-1" style={{ color: "var(--color-od-text-primary)" }}>Synthetic discrepancies (SEED=45)</div>
              <div>Amount mismatch: 3% · Missing PO: 2% · Duplicate: 3%</div>
            </div>
          </div>
        </div>
      </div>

      <WhatIf title="Gemini Embeddings 2 + Vision">
        For PDF invoice matching, production would use Gemini Embeddings 2 to create semantic embeddings of invoice line items, enabling fuzzy matching even when vendor names differ (e.g., "Amazon Web Services" vs "AWS Inc."). Gemini's multimodal capability would extract structured data directly from scanned PDFs — handling handwritten amounts, rotated documents, and multi-currency invoices.
      </WhatIf>

      <CompareTable rows={[
        { aspect: "Invoice input", demo: "Structured fields from SQLite, styled as Deel payment records", production: "PDF extraction via Gemini Vision API" },
        { aspect: "Fuzzy matching", demo: "Amount + date weighted score", production: "Gemini Embeddings 2 cosine similarity on line items" },
        { aspect: "Data source", demo: "~330 bank (Ramp-style) + GL (NetSuite-style) entries", production: "Ramp API (banking/cards) + NetSuite GL export" },
        { aspect: "Exception workflow", demo: "Dashboard review panel", production: "Jira ticket auto-created for exceptions" },
      ]} />
    </section>
  );
}

function Ch04Flux() {
  return (
    <section id="flux" className="py-16 border-b" style={{ borderColor: "var(--color-od-bg-tertiary)" }}>
      <ChapterHeader
        num="04"
        title="Flux Analysis"
        subtitle="Quarter-over-quarter variance analysis across 21 financial statement line items sourced from Opendoor's SEC filings. Material variances trigger Claude Sonnet 4.6 to generate MD&A-ready narratives."
      />

      <PipelineDiagram steps={["Prior Period", "Current Period", "Compute Δ", "Flag Material", "Generate MD&A"]} />

      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: "Dollar threshold", value: "$10,000", desc: "Variance must exceed this amount" },
          { label: "Percent threshold", value: "5%", desc: "AND this percentage change" },
          { label: "Narrative model", value: "Sonnet 4.6", desc: "MD&A quality language generation" },
        ].map(({ label, value, desc }) => (
          <div key={label} className="rounded-2xl border p-4 text-center" style={{ background: "var(--color-od-bg-primary)", borderColor: "var(--color-od-bg-tertiary)" }}>
            <div className="text-2xl font-bold" style={{ color: "var(--color-od-blue)" }}>{value}</div>
            <div className="text-xs font-semibold mt-1" style={{ color: "var(--color-od-text-primary)" }}>{label}</div>
            <div className="text-xs mt-0.5" style={{ color: "var(--color-od-text-secondary)" }}>{desc}</div>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border p-5 mb-6" style={{ background: "var(--color-od-bg-primary)", borderColor: "var(--color-od-bg-tertiary)" }}>
        <h3 className="text-sm font-bold mb-3" style={{ color: "var(--color-od-text-primary)" }}>Synthetic material variances (from Opendoor 10-K patterns)</h3>
        <div className="grid grid-cols-2 gap-3">
          {[
            { line: "Revenue", change: "-15%", driver: "Reduced transaction volume, market slowdown" },
            { line: "Marketing & advertising", change: "+35%", driver: "Increased performance marketing spend" },
            { line: "Cloud infrastructure", change: "+35%", driver: "AI/ML workload scale-up" },
            { line: "Inventory valuation adj.", change: "+50%", driver: "Market value write-down on held homes" },
          ].map(({ line, change, driver }) => (
            <div key={line} className="flex gap-3 text-xs p-3 rounded-lg" style={{ background: "var(--color-od-bg-secondary)" }}>
              <span
                className="font-bold flex-shrink-0"
                style={{ color: change.startsWith("+") ? "var(--color-od-error)" : "var(--color-od-success)" }}
              >
                {change}
              </span>
              <div>
                <div className="font-semibold" style={{ color: "var(--color-od-text-primary)" }}>{line}</div>
                <div style={{ color: "var(--color-od-text-secondary)" }}>{driver}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <WhatIf title="Snowflake + dbt">
        In production, financial statement data would live in Snowflake with dbt models transforming raw GL data into period-comparison marts. The flux agent would query these marts via Snowflake's Python connector, and narratives would be auto-appended to the quarterly earnings report template in Google Docs or PowerPoint — cutting narrative preparation from 2 days to 2 hours.
      </WhatIf>

      <CompareTable rows={[
        { aspect: "Data source", demo: "84 rows across 4 quarters (Q1-Q4 2025) from SEC filings", production: "Snowflake dbt-transformed financial mart" },
        { aspect: "Narrative generation", demo: "Sonnet 4.6 on-demand per material item", production: "Batch job night before earnings call" },
        { aspect: "Output format", demo: "JSON API + dashboard display", production: "Auto-appended to 10-Q MD&A template" },
        { aspect: "Thresholds", demo: "Configurable in config.py", production: "Set by Controller in YAML per entity" },
      ]} />
    </section>
  );
}

function Ch05Policy() {
  return (
    <section id="policy" className="py-16 border-b" style={{ borderColor: "var(--color-od-bg-tertiary)" }}>
      <ChapterHeader
        num="05"
        title="Policy Agent"
        subtitle="A two-part agent: real-time policy Q&A with SSE streaming, and inbound email triage that classifies emails and auto-drafts responses for all classified emails with ≥50% confidence."
      />

      <PipelineDiagram steps={["Policy Docs", "Chunk + Search", "Claude Haiku", "SSE Stream", "Audit Log"]} />

      <div className="grid grid-cols-2 gap-6 mb-8">
        <div>
          <h3 className="text-sm font-bold mb-3" style={{ color: "var(--color-od-text-primary)" }}>Knowledge Base</h3>
          <div className="space-y-2">
            {[
              { doc: "FIN-001 Expense Policy", desc: "$500/$5K/$25K/$100K approval thresholds" },
              { doc: "FIN-002 AP Procedures", desc: "Three-way match, Net 30/45/60 terms" },
              { doc: "FIN-003 Travel Policy", desc: "Navan booking, air class, hotel rate limits" },
              { doc: "FIN-004 Vendor Management", desc: "W-9, insurance, conflict of interest" },
              { doc: "FIN-005 Close Procedures", desc: "Month-end timeline, SOX key controls" },
            ].map(({ doc, desc }) => (
              <div key={doc} className="flex gap-2 text-xs p-2 rounded-lg" style={{ background: "var(--color-od-bg-secondary)" }}>
                <ExternalLink size={11} className="mt-0.5 flex-shrink-0" style={{ color: "var(--color-od-blue)" }} />
                <div>
                  <div className="font-semibold" style={{ color: "var(--color-od-text-primary)" }}>{doc}</div>
                  <div style={{ color: "var(--color-od-text-secondary)" }}>{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h3 className="text-sm font-bold mb-3" style={{ color: "var(--color-od-text-primary)" }}>Email Triage Logic</h3>
          <div className="space-y-3">
            {[
              { category: "policy", action: "Auto-draft response using policy Q&A agent", color: "var(--color-od-blue)" },
              { category: "vendor", action: "Route to AP inbox — no auto-draft (needs system lookup)", color: "var(--color-od-amber)" },
              { category: "escalation", action: "Alert finance manager immediately", color: "var(--color-od-error)" },
              { category: "other", action: "Tag and queue for human review", color: "var(--color-od-text-secondary)" },
            ].map(({ category, action, color }) => (
              <div key={category} className="flex gap-3 text-xs">
                <span className="capitalize font-bold flex-shrink-0 w-20" style={{ color }}>{category}</span>
                <span style={{ color: "var(--color-od-text-secondary)" }}>{action}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 p-3 rounded-lg border text-xs" style={{ background: "var(--color-od-bg-secondary)", borderColor: "var(--color-od-bg-tertiary)", color: "var(--color-od-text-secondary)" }}>
            <strong style={{ color: "var(--color-od-text-primary)" }}>SSE Streaming:</strong> Policy chat uses <code>client.messages.stream()</code> for real-time token streaming — the same pattern that makes ChatGPT feel responsive. Users see the answer form progressively, not all-at-once.
          </div>
        </div>
      </div>

      <WhatIf title="Gemini Embeddings 2 + Outlook API">
        Production would replace keyword search with Gemini Embeddings 2 cosine similarity — enabling semantic matching ("what counts as a business meal?" would still match expense policy). Email triage would integrate directly with Outlook via Microsoft Graph API, reading emails from the finance alias and automatically triaging with suggested routing. Draft responses would be created as Outlook drafts, ready for one-click send.
      </WhatIf>

      <CompareTable rows={[
        { aspect: "Knowledge search", demo: "Keyword matching (TF-IDF style)", production: "Gemini Embeddings 2 cosine similarity" },
        { aspect: "Email source", demo: "Text input in dashboard", production: "Microsoft Graph API (Outlook inbox)" },
        { aspect: "Draft delivery", demo: "Displayed in UI panel", production: "Created as Outlook draft, ready to send" },
        { aspect: "Policy updates", demo: "Markdown files, manual re-chunk", production: "CMS (Confluence/SharePoint), auto-indexed on change" },
      ]} />
    </section>
  );
}

function Ch06Vision() {
  return (
    <section id="vision" className="py-16">
      <ChapterHeader
        num="06"
        title="Platform Vision"
        subtitle="Four agents are just the start. The same architecture scales to cover the full finance function — from procurement to close to reporting — with a phased adoption roadmap that keeps humans in control throughout."
      />

      <div className="mb-8">
        <h3 className="text-sm font-bold mb-4" style={{ color: "var(--color-od-text-primary)" }}>Full production architecture</h3>
        <div className="rounded-2xl border p-5" style={{ background: "var(--color-od-bg-primary)", borderColor: "var(--color-od-bg-tertiary)" }}>
          <div className="grid grid-cols-4 gap-4">
            {[
              { layer: "Data Layer", items: ["Snowflake (financial data)", "NetSuite GL", "Ramp (banking/cards)", "Deel (contractor invoices)", "SharePoint (policy docs)"] },
              { layer: "AI Agents", items: ["Journal Entry (Haiku)", "Reconciliation (Haiku)", "Flux Analysis (Sonnet)", "Policy Chat (Haiku)"] },
              { layer: "Orchestration", items: ["FastAPI gateway", "Audit log (PostgreSQL)", "Human review queue", "Notification webhooks"] },
              { layer: "Integrations", items: ["Outlook (email triage)", "Slack (alerts)", "Jira (exception tickets)", "Tableau (reporting)"] },
            ].map(({ layer, items }) => (
              <div key={layer}>
                <div className="text-xs font-bold mb-2 uppercase tracking-wide" style={{ color: "var(--color-od-blue)" }}>{layer}</div>
                <ul className="space-y-1">
                  {items.map((item) => (
                    <li key={item} className="text-xs p-1.5 rounded" style={{ background: "var(--color-od-bg-secondary)", color: "var(--color-od-text-secondary)" }}>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mb-8">
        <h3 className="text-sm font-bold mb-4" style={{ color: "var(--color-od-text-primary)" }}>Projected impact</h3>
        <div className="grid grid-cols-4 gap-3">
          {[
            { metric: "80%", label: "Reduction in manual GL coding time" },
            { metric: "95%+", label: "Invoice match rate (vs ~80% manual)" },
            { metric: "2 days → 2 hrs", label: "MD&A narrative preparation" },
            { metric: "0 hours", label: "Spent answering policy email FAQs" },
          ].map(({ metric, label }) => (
            <div key={label} className="rounded-2xl border p-4 text-center" style={{ background: "var(--color-od-bg-primary)", borderColor: "var(--color-od-bg-tertiary)" }}>
              <div className="text-xl font-bold" style={{ color: "var(--color-od-success)" }}>{metric}</div>
              <div className="text-xs mt-1" style={{ color: "var(--color-od-text-secondary)" }}>{label}</div>
            </div>
          ))}
        </div>
      </div>

      <WhatIf title="Agentic Workflow (2026+)">
        The next evolution is full agentic close: the system monitors the close calendar, automatically triggers reconciliation at month-end, escalates exceptions via Slack, and generates a draft CFO reporting package — all without human initiation. Humans shift from executing the close to reviewing it.
      </WhatIf>
    </section>
  );
}

export default function BuildJourney() {
  const [activeChapter, setActiveChapter] = useState("challenge");
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveChapter(entry.target.id);
          }
        });
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );
    Object.values(sectionRefs.current).forEach((el) => {
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const setRef = (id: string) => (el: HTMLElement | null) => {
    sectionRefs.current[id] = el;
  };

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="flex">
      {/* Sticky chapter nav */}
      <aside className="w-48 flex-shrink-0 hidden lg:block">
        <div className="sticky top-14 p-4 space-y-1">
          <div className="text-xs font-bold uppercase tracking-widest mb-3 px-2" style={{ color: "var(--color-od-text-secondary)" }}>
            Chapters
          </div>
          {CHAPTERS.map((ch) => (
            <button
              key={ch.id}
              onClick={() => scrollTo(ch.id)}
              className="w-full text-left px-3 py-2 rounded-lg text-xs transition-colors"
              style={
                activeChapter === ch.id
                  ? { background: "var(--color-od-tag-blue)", color: "var(--color-od-blue)", fontWeight: "600" }
                  : { color: "var(--color-od-text-secondary)" }
              }
            >
              <span className="font-mono mr-1.5 opacity-50">{ch.num}</span>
              {ch.title}
            </button>
          ))}
        </div>
      </aside>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="max-w-3xl mx-auto px-6">
          <div ref={setRef("challenge")}><Ch01Challenge /></div>
          <div ref={setRef("journal")}><Ch02Journal /></div>
          <div ref={setRef("recon")}><Ch03Recon /></div>
          <div ref={setRef("flux")}><Ch04Flux /></div>
          <div ref={setRef("policy")}><Ch05Policy /></div>
          <div ref={setRef("vision")}><Ch06Vision /></div>
        </div>
      </div>
    </div>
  );
}
