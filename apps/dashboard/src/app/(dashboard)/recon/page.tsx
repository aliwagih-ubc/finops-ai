"use client";

import { useEffect, useState, useCallback } from "react";
import { CheckCircle, AlertTriangle, Play, ChevronDown, ChevronUp, Upload, FileText } from "lucide-react";

interface ReconMatch {
  source_a_id: string;
  source_b_id: string;
  match_type: string;
  confidence: number;
  amount_diff: number;
  notes: string;
}

interface ReconSummary {
  total_bank: number;
  total_gl: number;
  matched_count: number;
  exception_count: number;
  match_rate: number;
}

interface ReconResult {
  matched: ReconMatch[];
  unmatched: ReconMatch[];
  summary: ReconSummary;
}

interface Invoice {
  id: string;
  vendor: string;
  invoice_number: string;
  invoice_date: string;
  total_amount: number;
  po_number: string | null;
  status: string;
}

interface InvoiceMatchResult {
  source_a_id: string;
  source_b_id: string;
  match_type: string;
  confidence: number;
  amount_diff: number;
  notes: string;
}

function MatchTypeBadge({ type }: { type: string }) {
  const map: Record<string, { label: string; color: string }> = {
    exact: { label: "Exact", color: "var(--color-finops-green)" },
    fuzzy: { label: "Fuzzy", color: "var(--color-finops-amber)" },
    unmatched_bank: { label: "Bank Only", color: "var(--color-finops-red)" },
    unmatched_gl: { label: "GL Only", color: "var(--color-finops-red)" },
    unmatched_invoice: { label: "No PO Match", color: "var(--color-finops-red)" },
  };
  const cfg = map[type] ?? { label: type, color: "var(--color-finops-text-secondary)" };
  return (
    <span className="text-xs font-semibold" style={{ color: cfg.color }}>
      {cfg.label}
    </span>
  );
}

function StatCard({ label, value, sub, color }: { label: string; value: string | number; sub?: string; color?: string }) {
  return (
    <div
      className="rounded-xl border p-4"
      style={{ background: "var(--color-finops-card)", borderColor: "var(--color-finops-border)" }}
    >
      <div className="text-2xl font-bold" style={{ color: color ?? "var(--color-finops-text)" }}>{value}</div>
      <div className="text-xs font-medium mt-0.5" style={{ color: "var(--color-finops-text-secondary)" }}>{label}</div>
      {sub && <div className="text-xs mt-0.5" style={{ color: "var(--color-finops-text-secondary)" }}>{sub}</div>}
    </div>
  );
}

export default function ReconPage() {
  const [result, setResult] = useState<ReconResult | null>(null);
  const [running, setRunning] = useState(false);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [matchResults, setMatchResults] = useState<Record<string, InvoiceMatchResult>>({});
  const [matchingId, setMatchingId] = useState<string | null>(null);
  const [expandedSection, setExpandedSection] = useState<"matched" | "unmatched" | null>("unmatched");
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfUploading, setPdfUploading] = useState(false);
  const [pdfResult, setPdfResult] = useState<{ extracted: Record<string, unknown>; match: InvoiceMatchResult } | null>(null);

  const loadInvoices = useCallback(async () => {
    try {
      const res = await fetch("/api/agents/recon/invoices?status=unmatched&limit=20");
      if (res.ok) setInvoices(await res.json());
    } catch { /* ignore */ }
  }, []);

  useEffect(() => { loadInvoices(); }, [loadInvoices]);

  const runRecon = useCallback(async () => {
    setRunning(true);
    try {
      const res = await fetch("/api/agents/recon/run", { method: "POST" });
      if (res.ok) setResult(await res.json());
    } finally {
      setRunning(false);
    }
  }, []);

  const matchInvoice = useCallback(async (invoiceId: string) => {
    setMatchingId(invoiceId);
    try {
      const res = await fetch(`/api/agents/recon/match-invoice/${invoiceId}`, { method: "POST" });
      if (res.ok) {
        const data: InvoiceMatchResult = await res.json();
        setMatchResults((prev) => ({ ...prev, [invoiceId]: data }));
      }
    } finally {
      setMatchingId(null);
    }
  }, []);

  const uploadPdf = useCallback(async () => {
    if (!pdfFile) return;
    setPdfUploading(true);
    setPdfResult(null);
    try {
      const form = new FormData();
      form.append("file", pdfFile);
      const res = await fetch("/api/agents/recon/upload-invoice-pdf", { method: "POST", body: form });
      if (res.ok) setPdfResult(await res.json());
    } finally {
      setPdfUploading(false);
    }
  }, [pdfFile]);

  const matchAll = useCallback(async () => {
    const unmatched = invoices.filter((inv) => !matchResults[inv.id]);
    for (const inv of unmatched) await matchInvoice(inv.id);
  }, [invoices, matchResults, matchInvoice]);

  return (
    <div className="space-y-5">
      {/* Bank↔GL Recon */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold" style={{ color: "var(--color-finops-text)" }}>
            Bank ↔ GL Reconciliation
          </h2>
          <button
            onClick={runRecon}
            disabled={running}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white disabled:opacity-50 hover:opacity-90 transition-opacity"
            style={{ background: "var(--color-finops-blue)" }}
          >
            <Play size={12} />
            {running ? "Running…" : "Run Reconciliation"}
          </button>
        </div>

        {result && (
          <>
            <div className="grid grid-cols-4 gap-3 mb-4">
              <StatCard label="Bank Entries" value={result.summary.total_bank} />
              <StatCard label="GL Entries" value={result.summary.total_gl} />
              <StatCard
                label="Matched"
                value={result.summary.matched_count}
                color="var(--color-finops-green)"
                sub={`${(result.summary.match_rate * 100).toFixed(1)}% rate`}
              />
              <StatCard
                label="Exceptions"
                value={result.summary.exception_count}
                color={result.summary.exception_count > 0 ? "var(--color-finops-red)" : "var(--color-finops-green)"}
              />
            </div>

            {/* Matched / Unmatched sections */}
            {(["unmatched", "matched"] as const).map((section) => {
              const items = result[section];
              const isOpen = expandedSection === section;
              return (
                <div
                  key={section}
                  className="rounded-xl border mb-2"
                  style={{ background: "var(--color-finops-card)", borderColor: "var(--color-finops-border)" }}
                >
                  <button
                    className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold"
                    style={{ color: "var(--color-finops-text)" }}
                    onClick={() => setExpandedSection(isOpen ? null : section)}
                  >
                    <span className="flex items-center gap-2">
                      {section === "unmatched"
                        ? <AlertTriangle size={14} style={{ color: "var(--color-finops-amber)" }} />
                        : <CheckCircle size={14} style={{ color: "var(--color-finops-green)" }} />}
                      {section === "unmatched" ? "Exceptions" : "Matched"} ({items.length})
                    </span>
                    {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </button>
                  {isOpen && (
                    <div style={{ borderTop: "1px solid var(--color-finops-border)" }}>
                      <table className="w-full text-xs">
                        <thead>
                          <tr style={{ borderBottom: "1px solid var(--color-finops-border)" }}>
                            {["Bank Entry", "GL Entry", "Notes", "Amt Diff", "Type", "Confidence"].map((h) => (
                              <th key={h} className="text-left px-4 py-2 font-semibold uppercase tracking-wide" style={{ color: "var(--color-finops-text-secondary)" }}>
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {items.slice(0, 30).map((m, i) => (
                            <tr key={i} className="border-b last:border-b-0" style={{ borderColor: "var(--color-finops-border)" }}>
                              <td className="px-4 py-2.5 font-mono text-xs" style={{ color: "var(--color-finops-text-secondary)" }}>{m.source_a_id || "—"}</td>
                              <td className="px-4 py-2.5 font-mono text-xs" style={{ color: "var(--color-finops-text-secondary)" }}>{m.source_b_id || "—"}</td>
                              <td className="px-4 py-2.5 text-xs" style={{ color: "var(--color-finops-text)" }}>{m.notes}</td>
                              <td className="px-4 py-2.5 font-mono text-xs" style={{ color: m.amount_diff > 0 ? "var(--color-finops-red)" : "var(--color-finops-green)" }}>
                                {m.amount_diff > 0 ? `$${m.amount_diff.toFixed(2)}` : "—"}
                              </td>
                              <td className="px-4 py-2.5"><MatchTypeBadge type={m.match_type} /></td>
                              <td className="px-4 py-2.5 font-mono text-xs" style={{ color: "var(--color-finops-text-secondary)" }}>
                                {Math.round(m.confidence * 100)}%
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })}
          </>
        )}

        {!result && !running && (
          <div
            className="rounded-xl border p-8 text-center text-sm"
            style={{ background: "var(--color-finops-card)", borderColor: "var(--color-finops-border)", color: "var(--color-finops-text-secondary)" }}
          >
            Click "Run Reconciliation" to match bank statements against the GL
          </div>
        )}
      </section>

      {/* AP Invoice Matching */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold" style={{ color: "var(--color-finops-text)" }}>
            AP Invoice Three-Way Match
          </h2>
          <button
            onClick={matchAll}
            disabled={invoices.every((inv) => !!matchResults[inv.id])}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white disabled:opacity-50 hover:opacity-90 transition-opacity"
            style={{ background: "var(--color-finops-blue)" }}
          >
            <Play size={12} />
            Match All Invoices
          </button>
        </div>

        <div
          className="rounded-xl border overflow-hidden"
          style={{ background: "var(--color-finops-card)", borderColor: "var(--color-finops-border)" }}
        >
          {invoices.length === 0 ? (
            <div className="p-8 text-center text-sm" style={{ color: "var(--color-finops-text-secondary)" }}>
              No unmatched invoices
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: "1px solid var(--color-finops-border)" }}>
                  {["Vendor", "Invoice #", "Date", "Amount", "PO #", "Match Result", ""].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--color-finops-text-secondary)" }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => {
                  const mr = matchResults[inv.id];
                  const isMatching = matchingId === inv.id;
                  return (
                    <tr key={inv.id} className="border-b last:border-b-0" style={{ borderColor: "var(--color-finops-border)" }}>
                      <td className="px-4 py-3 font-medium" style={{ color: "var(--color-finops-text)" }}>{inv.vendor}</td>
                      <td className="px-4 py-3 font-mono text-xs" style={{ color: "var(--color-finops-text-secondary)" }}>{inv.invoice_number}</td>
                      <td className="px-4 py-3 font-mono text-xs" style={{ color: "var(--color-finops-text-secondary)" }}>{inv.invoice_date}</td>
                      <td className="px-4 py-3 font-mono font-semibold" style={{ color: "var(--color-finops-text)" }}>
                        ${inv.total_amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-4 py-3 text-xs" style={{ color: "var(--color-finops-text-secondary)" }}>
                        {inv.po_number ?? <span style={{ color: "var(--color-finops-red)" }}>Missing</span>}
                      </td>
                      <td className="px-4 py-3">
                        {isMatching ? (
                          <span className="text-xs animate-pulse" style={{ color: "var(--color-finops-text-secondary)" }}>Matching…</span>
                        ) : mr ? (
                          <div className="space-y-0.5">
                            <MatchTypeBadge type={mr.match_type} />
                            {mr.amount_diff > 0 && (
                              <div className="text-xs" style={{ color: "var(--color-finops-amber)" }}>
                                Δ${mr.amount_diff.toFixed(2)}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs" style={{ color: "var(--color-finops-text-secondary)" }}>—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {!mr && (
                          <button
                            onClick={() => matchInvoice(inv.id)}
                            disabled={isMatching}
                            className="text-xs px-2 py-1 rounded border disabled:opacity-40 hover:bg-blue-50 transition-colors"
                            style={{ borderColor: "var(--color-finops-blue)", color: "var(--color-finops-blue)" }}
                          >
                            Match
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* PDF Invoice Upload */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold" style={{ color: "var(--color-finops-text)" }}>
            PDF Invoice Parser &amp; Match
          </h2>
        </div>
        <div
          className="rounded-xl border p-5 space-y-4"
          style={{ background: "var(--color-finops-card)", borderColor: "var(--color-finops-border)" }}
        >
          <div className="flex items-center gap-3">
            <label
              className="flex items-center gap-2 px-4 py-2 rounded-lg border text-sm cursor-pointer hover:opacity-80 transition-opacity"
              style={{ borderColor: "var(--color-finops-border)", color: "var(--color-finops-text)" }}
            >
              <FileText size={14} />
              {pdfFile ? pdfFile.name : "Choose PDF invoice…"}
              <input type="file" accept=".pdf" className="hidden" onChange={(e) => { setPdfFile(e.target.files?.[0] ?? null); setPdfResult(null); }} />
            </label>
            <button
              onClick={uploadPdf}
              disabled={!pdfFile || pdfUploading}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-white disabled:opacity-50 hover:opacity-90 transition-opacity"
              style={{ background: "var(--color-finops-blue)" }}
            >
              <Upload size={12} />
              {pdfUploading ? "Parsing…" : "Parse & Match"}
            </button>
          </div>

          {pdfResult && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="text-xs font-semibold mb-2" style={{ color: "var(--color-finops-text-secondary)" }}>EXTRACTED FROM PDF</div>
                  <div className="space-y-1 text-xs" style={{ color: "var(--color-finops-text)" }}>
                    {(["vendor","invoice_number","date","po_number","total"] as const).map((k) => (
                      <div key={k} className="flex gap-2">
                        <span className="w-24 shrink-0" style={{ color: "var(--color-finops-text-secondary)" }}>{k.replace(/_/g," ")}</span>
                        <span className="font-mono">{String(pdfResult.extracted[k] ?? "—")}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-semibold mb-2" style={{ color: "var(--color-finops-text-secondary)" }}>MATCH RESULT</div>
                  <div className="space-y-1 text-xs" style={{ color: "var(--color-finops-text)" }}>
                    <div className="flex gap-2">
                      <span className="w-24 shrink-0" style={{ color: "var(--color-finops-text-secondary)" }}>type</span>
                      <MatchTypeBadge type={pdfResult.match.match_type} />
                    </div>
                    <div className="flex gap-2">
                      <span className="w-24 shrink-0" style={{ color: "var(--color-finops-text-secondary)" }}>confidence</span>
                      <span className="font-mono">{Math.round(pdfResult.match.confidence * 100)}%</span>
                    </div>
                    <div className="flex gap-2">
                      <span className="w-24 shrink-0" style={{ color: "var(--color-finops-text-secondary)" }}>matched PO</span>
                      <span className="font-mono">{pdfResult.match.source_b_id || "—"}</span>
                    </div>
                    <div className="flex gap-2">
                      <span className="w-24 shrink-0" style={{ color: "var(--color-finops-text-secondary)" }}>notes</span>
                      <span>{pdfResult.match.notes}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {!pdfFile && (
            <p className="text-xs" style={{ color: "var(--color-finops-text-secondary)" }}>
              Upload a vendor PDF invoice — the agent extracts vendor, amount, and PO number, then matches against open purchase orders.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
