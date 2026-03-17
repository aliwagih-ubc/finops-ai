"use client";

import { useEffect, useState, useCallback } from "react";
import { CheckCircle, AlertTriangle, Play, ChevronDown, ChevronUp, Upload, FileText } from "lucide-react";
import IntroCard from "@/components/shared/IntroCard";
import DemoNote from "@/components/shared/DemoNote";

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
    exact: { label: "Exact", color: "var(--color-od-success)" },
    fuzzy: { label: "Fuzzy", color: "var(--color-od-amber)" },
    unmatched_bank: { label: "Bank Only", color: "var(--color-od-error)" },
    unmatched_gl: { label: "GL Only", color: "var(--color-od-error)" },
    unmatched_invoice: { label: "No PO Match", color: "var(--color-od-error)" },
  };
  const cfg = map[type] ?? { label: type, color: "var(--color-od-text-secondary)" };
  return (
    <span className="text-xs font-semibold" style={{ color: cfg.color }}>
      {cfg.label}
    </span>
  );
}

function StatCard({ label, value, sub, color }: { label: string; value: string | number; sub?: string; color?: string }) {
  return (
    <div
      className="rounded-2xl border p-4"
      style={{ background: "var(--color-od-bg-primary)", borderColor: "var(--color-od-bg-tertiary)" }}
    >
      <div className="text-2xl font-bold" style={{ color: color ?? "var(--color-od-text-primary)" }}>{value}</div>
      <div className="text-xs font-medium mt-0.5" style={{ color: "var(--color-od-text-secondary)" }}>{label}</div>
      {sub && <div className="text-xs mt-0.5" style={{ color: "var(--color-od-text-secondary)" }}>{sub}</div>}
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
  const [preview, setPreview] = useState<{ bank: Record<string, unknown>[]; gl: Record<string, unknown>[] } | null>(null);

  useEffect(() => {
    fetch("/api/agents/recon/preview")
      .then((r) => r.json())
      .then(setPreview)
      .catch(() => {});
  }, []);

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
      <IntroCard
        id="recon"
        title="What this agent does"
        description="The Reconciliation Agent matches transactions across multiple data sources — bank statements against the general ledger, and invoices against purchase orders. It identifies exact matches, fuzzy matches (within tolerance), and exceptions that need human attention, replacing hours of manual spreadsheet reconciliation."
        bullets={[
          "Source data preview showing bank statements (Ramp-style) alongside GL entries (NetSuite-style)",
          "Match visualization with color-coded confidence: green for exact, amber for fuzzy, red for unmatched",
          "Three-way invoice match detail showing raw invoice and PO data side-by-side"
        ]}
        demoNote="Bank and GL data are mock records modelled from Ramp exports and NetSuite GL extracts. In production, these would be pulled directly from Ramp (banking/cards) and NetSuite (GL) via API."
      />

      {preview && (
        <div className="grid grid-cols-2 gap-4 mb-5">
          {/* Bank Statement */}
          <div className="rounded-2xl border overflow-hidden"
            style={{ background: "var(--color-od-bg-primary)", borderColor: "var(--color-od-bg-tertiary)" }}
          >
            <div className="px-4 py-3 flex items-center justify-between"
              style={{ borderBottom: "1px solid var(--color-od-bg-tertiary)" }}
            >
              <div>
                <div className="text-xs font-semibold tracking-tight" style={{ color: "var(--color-od-text-primary)" }}>
                  Bank Statement (Ramp)
                </div>
                <div className="text-[10px] mt-0.5" style={{ color: "var(--color-od-text-tertiary)" }}>
                  First 10 entries
                </div>
              </div>
            </div>
            <div className="px-3 py-1">
              <DemoNote>Mock data modelled from Ramp exports. In production: live Ramp API integration.</DemoNote>
            </div>
            <table className="w-full text-xs">
              <thead>
                <tr style={{ borderBottom: "1px solid var(--color-od-bg-tertiary)" }}>
                  {["Date", "Description", "Amount", "Ref"].map((h) => (
                    <th key={h} className="text-left px-3 py-2 font-semibold uppercase tracking-wide"
                      style={{ color: "var(--color-od-text-tertiary)", fontSize: "10px" }}
                    >{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {preview.bank.map((b: Record<string, unknown>, i: number) => (
                  <tr key={i} className="border-b last:border-b-0" style={{ borderColor: "var(--color-od-bg-tertiary)" }}>
                    <td className="px-3 py-2 font-mono" style={{ color: "var(--color-od-text-secondary)" }}>
                      {String(b.date ?? "")}
                    </td>
                    <td className="px-3 py-2 max-w-32 truncate" style={{ color: "var(--color-od-text-primary)" }}>
                      {String(b.description ?? "")}
                    </td>
                    <td className="px-3 py-2 font-mono text-right" style={{ color: "var(--color-od-text-primary)" }}>
                      ${Number(b.amount ?? 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-3 py-2 font-mono" style={{ color: "var(--color-od-text-tertiary)" }}>
                      {String(b.reference ?? "—")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* GL Entries */}
          <div className="rounded-2xl border overflow-hidden"
            style={{ background: "var(--color-od-bg-primary)", borderColor: "var(--color-od-bg-tertiary)" }}
          >
            <div className="px-4 py-3 flex items-center justify-between"
              style={{ borderBottom: "1px solid var(--color-od-bg-tertiary)" }}
            >
              <div>
                <div className="text-xs font-semibold tracking-tight" style={{ color: "var(--color-od-text-primary)" }}>
                  General Ledger (Acct 1000 — Cash)
                </div>
                <div className="text-[10px] mt-0.5" style={{ color: "var(--color-od-text-tertiary)" }}>
                  First 10 entries
                </div>
              </div>
            </div>
            <div className="px-3 py-1">
              <DemoNote>Mock data modelled from NetSuite GL extract. In production: live NetSuite API.</DemoNote>
            </div>
            <table className="w-full text-xs">
              <thead>
                <tr style={{ borderBottom: "1px solid var(--color-od-bg-tertiary)" }}>
                  {["Date", "Description", "Debit", "Credit", "Ref"].map((h) => (
                    <th key={h} className="text-left px-3 py-2 font-semibold uppercase tracking-wide"
                      style={{ color: "var(--color-od-text-tertiary)", fontSize: "10px" }}
                    >{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {preview.gl.map((g: Record<string, unknown>, i: number) => (
                  <tr key={i} className="border-b last:border-b-0" style={{ borderColor: "var(--color-od-bg-tertiary)" }}>
                    <td className="px-3 py-2 font-mono" style={{ color: "var(--color-od-text-secondary)" }}>
                      {String(g.date ?? "")}
                    </td>
                    <td className="px-3 py-2 max-w-32 truncate" style={{ color: "var(--color-od-text-primary)" }}>
                      {String(g.description ?? "")}
                    </td>
                    <td className="px-3 py-2 font-mono text-right" style={{ color: "var(--color-od-text-primary)" }}>
                      {Number(g.debit ?? 0) > 0 ? `$${Number(g.debit).toLocaleString("en-US", { minimumFractionDigits: 2 })}` : "—"}
                    </td>
                    <td className="px-3 py-2 font-mono text-right" style={{ color: "var(--color-od-text-primary)" }}>
                      {Number(g.credit ?? 0) > 0 ? `$${Number(g.credit).toLocaleString("en-US", { minimumFractionDigits: 2 })}` : "—"}
                    </td>
                    <td className="px-3 py-2 font-mono" style={{ color: "var(--color-od-text-tertiary)" }}>
                      {String(g.reference ?? "—")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Bank↔GL Recon */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold" style={{ color: "var(--color-od-text-primary)" }}>
            Bank ↔ GL Reconciliation
          </h2>
          <button
            onClick={runRecon}
            disabled={running}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-white disabled:opacity-50 hover:opacity-90 transition-opacity"
            style={{ background: "var(--color-od-blue)" }}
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
                color="var(--color-od-success)"
                sub={`${(result.summary.match_rate * 100).toFixed(1)}% rate`}
              />
              <StatCard
                label="Exceptions"
                value={result.summary.exception_count}
                color={result.summary.exception_count > 0 ? "var(--color-od-error)" : "var(--color-od-success)"}
              />
            </div>

            {/* Matched / Unmatched sections */}
            {(["unmatched", "matched"] as const).map((section) => {
              const items = result[section];
              const isOpen = expandedSection === section;
              return (
                <div
                  key={section}
                  className="rounded-2xl border mb-2"
                  style={{ background: "var(--color-od-bg-primary)", borderColor: "var(--color-od-bg-tertiary)" }}
                >
                  <button
                    className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold"
                    style={{ color: "var(--color-od-text-primary)" }}
                    onClick={() => setExpandedSection(isOpen ? null : section)}
                  >
                    <span className="flex items-center gap-2">
                      {section === "unmatched"
                        ? <AlertTriangle size={14} style={{ color: "var(--color-od-amber)" }} />
                        : <CheckCircle size={14} style={{ color: "var(--color-od-success)" }} />}
                      {section === "unmatched" ? "Exceptions" : "Matched"} ({items.length})
                    </span>
                    {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </button>
                  {isOpen && (
                    <div style={{ borderTop: "1px solid var(--color-od-bg-tertiary)" }}>
                      <table className="w-full text-xs">
                        <thead>
                          <tr style={{ borderBottom: "1px solid var(--color-od-bg-tertiary)" }}>
                            {["Bank Entry", "GL Entry", "Notes", "Amt Diff", "Type", "Confidence"].map((h) => (
                              <th key={h} className="text-left px-4 py-2 font-semibold uppercase tracking-wide" style={{ color: "var(--color-od-text-secondary)" }}>
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {items.slice(0, 30).map((m, i) => (
                            <tr key={i} className="border-b last:border-b-0" style={{ borderColor: "var(--color-od-bg-tertiary)" }}>
                              <td className="px-4 py-2.5 font-mono text-xs" style={{ color: "var(--color-od-text-secondary)" }}>{m.source_a_id || "—"}</td>
                              <td className="px-4 py-2.5 font-mono text-xs" style={{ color: "var(--color-od-text-secondary)" }}>{m.source_b_id || "—"}</td>
                              <td className="px-4 py-2.5 text-xs" style={{ color: "var(--color-od-text-primary)" }}>{m.notes}</td>
                              <td className="px-4 py-2.5 font-mono text-xs" style={{ color: m.amount_diff > 0 ? "var(--color-od-error)" : "var(--color-od-success)" }}>
                                {m.amount_diff > 0 ? `$${m.amount_diff.toFixed(2)}` : "—"}
                              </td>
                              <td className="px-4 py-2.5"><MatchTypeBadge type={m.match_type} /></td>
                              <td className="px-4 py-2.5 font-mono text-xs" style={{ color: "var(--color-od-text-secondary)" }}>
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
            className="rounded-2xl border p-8 text-center text-sm"
            style={{ background: "var(--color-od-bg-primary)", borderColor: "var(--color-od-bg-tertiary)", color: "var(--color-od-text-secondary)" }}
          >
            Click "Run Reconciliation" to match bank statements against the GL
          </div>
        )}
      </section>

      {/* AP Invoice Matching */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold" style={{ color: "var(--color-od-text-primary)" }}>
            AP Invoice Three-Way Match
          </h2>
          <button
            onClick={matchAll}
            disabled={invoices.every((inv) => !!matchResults[inv.id])}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-white disabled:opacity-50 hover:opacity-90 transition-opacity"
            style={{ background: "var(--color-od-blue)" }}
          >
            <Play size={12} />
            Match All Invoices
          </button>
        </div>

        <div className="mb-3">
          <DemoNote>Mock invoices and POs modelled from Deel payment records. In production: pulled from Deel (payroll/contractor invoices) and NetSuite (POs) via API.</DemoNote>
        </div>

        <div
          className="rounded-2xl border overflow-hidden"
          style={{ background: "var(--color-od-bg-primary)", borderColor: "var(--color-od-bg-tertiary)" }}
        >
          {invoices.length === 0 ? (
            <div className="p-8 text-center text-sm" style={{ color: "var(--color-od-text-secondary)" }}>
              No unmatched invoices
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: "1px solid var(--color-od-bg-tertiary)" }}>
                  {["Vendor", "Invoice #", "Date", "Amount", "PO #", "Match Result", ""].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--color-od-text-secondary)" }}>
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
                    <tr key={inv.id} className="border-b last:border-b-0" style={{ borderColor: "var(--color-od-bg-tertiary)" }}>
                      <td className="px-4 py-3 font-medium" style={{ color: "var(--color-od-text-primary)" }}>{inv.vendor}</td>
                      <td className="px-4 py-3 font-mono text-xs" style={{ color: "var(--color-od-text-secondary)" }}>{inv.invoice_number}</td>
                      <td className="px-4 py-3 font-mono text-xs" style={{ color: "var(--color-od-text-secondary)" }}>{inv.invoice_date}</td>
                      <td className="px-4 py-3 font-mono font-semibold" style={{ color: "var(--color-od-text-primary)" }}>
                        ${inv.total_amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-4 py-3 text-xs" style={{ color: "var(--color-od-text-secondary)" }}>
                        {inv.po_number ?? <span style={{ color: "var(--color-od-error)" }}>Missing</span>}
                      </td>
                      <td className="px-4 py-3">
                        {isMatching ? (
                          <span className="text-xs animate-pulse" style={{ color: "var(--color-od-text-secondary)" }}>Matching…</span>
                        ) : mr ? (
                          <div className="space-y-0.5">
                            <MatchTypeBadge type={mr.match_type} />
                            {mr.amount_diff > 0 && (
                              <div className="text-xs" style={{ color: "var(--color-od-amber)" }}>
                                Δ${mr.amount_diff.toFixed(2)}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs" style={{ color: "var(--color-od-text-secondary)" }}>—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {!mr && (
                          <button
                            onClick={() => matchInvoice(inv.id)}
                            disabled={isMatching}
                            className="text-xs px-2 py-1 rounded border disabled:opacity-40 hover:bg-[#E0E9FF] transition-colors"
                            style={{ borderColor: "var(--color-od-blue)", color: "var(--color-od-blue)" }}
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
          <h2 className="text-sm font-semibold" style={{ color: "var(--color-od-text-primary)" }}>
            PDF Invoice Parser &amp; Match
          </h2>
        </div>
        <div
          className="rounded-2xl border p-5 space-y-4"
          style={{ background: "var(--color-od-bg-primary)", borderColor: "var(--color-od-bg-tertiary)" }}
        >
          <div className="flex items-center gap-3">
            <label
              className="flex items-center gap-2 px-4 py-2 rounded-lg border text-sm cursor-pointer hover:opacity-80 transition-opacity"
              style={{ borderColor: "var(--color-od-bg-tertiary)", color: "var(--color-od-text-primary)" }}
            >
              <FileText size={14} />
              {pdfFile ? pdfFile.name : "Choose PDF invoice…"}
              <input type="file" accept=".pdf" className="hidden" onChange={(e) => { setPdfFile(e.target.files?.[0] ?? null); setPdfResult(null); }} />
            </label>
            <button
              onClick={uploadPdf}
              disabled={!pdfFile || pdfUploading}
              className="flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold text-white disabled:opacity-50 hover:opacity-90 transition-opacity"
              style={{ background: "var(--color-od-blue)" }}
            >
              <Upload size={12} />
              {pdfUploading ? "Parsing…" : "Parse & Match"}
            </button>
          </div>

          {pdfResult && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="text-xs font-semibold mb-2" style={{ color: "var(--color-od-text-secondary)" }}>EXTRACTED FROM PDF</div>
                  <div className="space-y-1 text-xs" style={{ color: "var(--color-od-text-primary)" }}>
                    {(["vendor","invoice_number","date","po_number","total"] as const).map((k) => (
                      <div key={k} className="flex gap-2">
                        <span className="w-24 shrink-0" style={{ color: "var(--color-od-text-secondary)" }}>{k.replace(/_/g," ")}</span>
                        <span className="font-mono">{String(pdfResult.extracted[k] ?? "—")}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-semibold mb-2" style={{ color: "var(--color-od-text-secondary)" }}>MATCH RESULT</div>
                  <div className="space-y-1 text-xs" style={{ color: "var(--color-od-text-primary)" }}>
                    <div className="flex gap-2">
                      <span className="w-24 shrink-0" style={{ color: "var(--color-od-text-secondary)" }}>type</span>
                      <MatchTypeBadge type={pdfResult.match.match_type} />
                    </div>
                    <div className="flex gap-2">
                      <span className="w-24 shrink-0" style={{ color: "var(--color-od-text-secondary)" }}>confidence</span>
                      <span className="font-mono">{Math.round(pdfResult.match.confidence * 100)}%</span>
                    </div>
                    <div className="flex gap-2">
                      <span className="w-24 shrink-0" style={{ color: "var(--color-od-text-secondary)" }}>matched PO</span>
                      <span className="font-mono">{pdfResult.match.source_b_id || "—"}</span>
                    </div>
                    <div className="flex gap-2">
                      <span className="w-24 shrink-0" style={{ color: "var(--color-od-text-secondary)" }}>notes</span>
                      <span>{pdfResult.match.notes}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {!pdfFile && (
            <p className="text-xs" style={{ color: "var(--color-od-text-secondary)" }}>
              Upload a vendor PDF invoice — the agent extracts vendor, amount, and PO number, then matches against open purchase orders.
            </p>
          )}
          <DemoNote>Mock invoices and POs modelled from Deel payment records. In production: pulled from Deel (payroll/contractor invoices) and NetSuite (POs) via API.</DemoNote>
        </div>
      </section>
    </div>
  );
}
