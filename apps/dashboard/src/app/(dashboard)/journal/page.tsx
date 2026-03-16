"use client";

import { useEffect, useState, useCallback } from "react";
import { CheckCircle, AlertTriangle, Clock, Zap, ChevronRight, X } from "lucide-react";

interface Transaction {
  id: string;
  date: string;
  vendor: string;
  description: string;
  amount: number;
  cost_center: string;
  department: string;
  status: string;
}

interface JEResult {
  debit_account: string;
  credit_account: string;
  confidence: number;
  needs_review: boolean;
  memo: string;
  reasoning: string;
}

interface ClassifiedRow extends Transaction {
  je?: JEResult;
  classifying?: boolean;
  error?: string;
}

function ConfidenceBadge({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  const color =
    value >= 0.9 ? "var(--color-finops-green)" :
    value >= 0.75 ? "var(--color-finops-amber)" :
    "var(--color-finops-red)";
  return (
    <span className="text-xs font-mono font-semibold" style={{ color }}>
      {pct}%
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === "processed") {
    return (
      <span className="flex items-center gap-1 text-xs" style={{ color: "var(--color-finops-green)" }}>
        <CheckCircle size={11} /> Processed
      </span>
    );
  }
  return (
    <span className="flex items-center gap-1 text-xs" style={{ color: "var(--color-finops-text-secondary)" }}>
      <Clock size={11} /> Pending
    </span>
  );
}

function ReviewPanel({ row, onClose, onApprove }: {
  row: ClassifiedRow;
  onClose: () => void;
  onApprove: (id: string) => void;
}) {
  const je = row.je!;
  return (
    <div
      className="rounded-xl border p-5 space-y-4"
      style={{ background: "var(--color-finops-card)", borderColor: "var(--color-finops-border)" }}
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="font-semibold text-sm" style={{ color: "var(--color-finops-text)" }}>
            {row.vendor}
          </div>
          <div className="text-xs mt-0.5" style={{ color: "var(--color-finops-text-secondary)" }}>
            {row.description} · {row.date}
          </div>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
          <X size={16} />
        </button>
      </div>

      <div className="text-2xl font-bold" style={{ color: "var(--color-finops-text)" }}>
        ${row.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div
          className="rounded-lg p-3 border"
          style={{ background: "var(--color-finops-bg)", borderColor: "var(--color-finops-border)" }}
        >
          <div className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: "var(--color-finops-text-secondary)" }}>
            Debit
          </div>
          <div className="font-mono text-sm font-semibold" style={{ color: "var(--color-finops-text)" }}>
            {je.debit_account}
          </div>
        </div>
        <div
          className="rounded-lg p-3 border"
          style={{ background: "var(--color-finops-bg)", borderColor: "var(--color-finops-border)" }}
        >
          <div className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: "var(--color-finops-text-secondary)" }}>
            Credit
          </div>
          <div className="font-mono text-sm font-semibold" style={{ color: "var(--color-finops-text)" }}>
            {je.credit_account}
          </div>
        </div>
      </div>

      <div
        className="rounded-lg p-3 text-xs border"
        style={{ background: "var(--color-finops-bg)", borderColor: "var(--color-finops-border)", color: "var(--color-finops-text-secondary)" }}
      >
        <span className="font-semibold" style={{ color: "var(--color-finops-text)" }}>Memo: </span>
        {je.memo}
      </div>
      {je.reasoning && (
        <div
          className="rounded-lg p-3 text-xs border"
          style={{ background: "var(--color-finops-bg)", borderColor: "var(--color-finops-border)", color: "var(--color-finops-text-secondary)" }}
        >
          <span className="font-semibold" style={{ color: "var(--color-finops-text)" }}>Reasoning: </span>
          {je.reasoning}
        </div>
      )}

      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-2">
          <span className="text-xs" style={{ color: "var(--color-finops-text-secondary)" }}>Confidence:</span>
          <ConfidenceBadge value={je.confidence} />
        </div>
        {je.needs_review && (
          <span className="flex items-center gap-1 text-xs" style={{ color: "var(--color-finops-amber)" }}>
            <AlertTriangle size={11} /> Review required
          </span>
        )}
      </div>

      <button
        onClick={() => onApprove(row.id)}
        className="w-full py-2 rounded-lg text-sm font-semibold text-white transition-opacity hover:opacity-90"
        style={{ background: "var(--color-finops-blue)" }}
      >
        Approve & Post
      </button>
    </div>
  );
}

export default function JournalPage() {
  const [rows, setRows] = useState<ClassifiedRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<ClassifiedRow | null>(null);
  const [classifyingAll, setClassifyingAll] = useState(false);
  const [stats, setStats] = useState({ total: 0, classified: 0, needsReview: 0 });

  const fetchTransactions = useCallback(async () => {
    try {
      const res = await fetch("/api/agents/je/transactions?limit=30&status=unprocessed");
      if (!res.ok) throw new Error("Failed to load");
      const data: Transaction[] = await res.json();
      setRows(data.map((t) => ({ ...t })));
      setStats((s) => ({ ...s, total: data.length }));
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchTransactions(); }, [fetchTransactions]);

  const classifyOne = useCallback(async (row: ClassifiedRow) => {
    setRows((prev) => prev.map((r) => r.id === row.id ? { ...r, classifying: true } : r));
    try {
      const res = await fetch("/api/agents/je/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: row.id,
          date: row.date,
          vendor: row.vendor,
          description: row.description,
          amount: row.amount,
          cost_center: row.cost_center,
          department: row.department,
        }),
      });
      if (!res.ok) throw new Error("Classification failed");
      const je: JEResult = await res.json();
      setRows((prev) =>
        prev.map((r) => r.id === row.id ? { ...r, classifying: false, je } : r)
      );
      setStats((s) => ({
        ...s,
        classified: s.classified + 1,
        needsReview: s.needsReview + (je.needs_review ? 1 : 0),
      }));
      setSelected((prev) => prev?.id === row.id ? { ...prev, je } : prev);
    } catch {
      setRows((prev) =>
        prev.map((r) => r.id === row.id ? { ...r, classifying: false, error: "Failed" } : r)
      );
    }
  }, []);

  const classifyAll = useCallback(async () => {
    setClassifyingAll(true);
    const unclassified = rows.filter((r) => !r.je && !r.classifying);
    for (const row of unclassified) {
      await classifyOne(row);
    }
    setClassifyingAll(false);
  }, [rows, classifyOne]);

  const approveRow = useCallback(async (id: string) => {
    await fetch(`/api/agents/je/transactions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "processed" }),
    });
    setRows((prev) => prev.map((r) => r.id === id ? { ...r, status: "processed" } : r));
    if (selected?.id === id) setSelected(null);
  }, [selected]);

  const classified = rows.filter((r) => r.je);
  const needsReview = classified.filter((r) => r.je?.needs_review);

  return (
    <div className="flex gap-5 h-full">
      {/* Main table */}
      <div className="flex-1 min-w-0 space-y-4">
        {/* Stats bar */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Unprocessed", value: rows.length, color: "var(--color-finops-text)" },
            { label: "Classified", value: classified.length, color: "var(--color-finops-blue)" },
            { label: "Needs Review", value: needsReview.length, color: "var(--color-finops-amber)" },
          ].map(({ label, value, color }) => (
            <div
              key={label}
              className="rounded-xl border p-4"
              style={{ background: "var(--color-finops-card)", borderColor: "var(--color-finops-border)" }}
            >
              <div className="text-2xl font-bold" style={{ color }}>{value}</div>
              <div className="text-xs mt-0.5" style={{ color: "var(--color-finops-text-secondary)" }}>{label}</div>
            </div>
          ))}
        </div>

        {/* Table header + batch button */}
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold" style={{ color: "var(--color-finops-text)" }}>
            Unprocessed Transactions
          </h2>
          <button
            onClick={classifyAll}
            disabled={classifyingAll || rows.every((r) => !!r.je)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white disabled:opacity-50 transition-opacity hover:opacity-90"
            style={{ background: "var(--color-finops-blue)" }}
          >
            <Zap size={12} />
            {classifyingAll ? "Classifying…" : "Classify All"}
          </button>
        </div>

        {/* Table */}
        <div
          className="rounded-xl border overflow-hidden"
          style={{ background: "var(--color-finops-card)", borderColor: "var(--color-finops-border)" }}
        >
          {loading ? (
            <div className="p-8 text-center text-sm" style={{ color: "var(--color-finops-text-secondary)" }}>
              Loading transactions…
            </div>
          ) : rows.length === 0 ? (
            <div className="p-8 text-center text-sm" style={{ color: "var(--color-finops-text-secondary)" }}>
              No unprocessed transactions
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: `1px solid var(--color-finops-border)` }}>
                  {["Date", "Vendor", "Amount", "Department", "Status", "Confidence", ""].map((h) => (
                    <th
                      key={h}
                      className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wide"
                      style={{ color: "var(--color-finops-text-secondary)" }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr
                    key={row.id}
                    className="cursor-pointer transition-colors hover:bg-slate-50"
                    style={selected?.id === row.id ? { background: "#EFF6FF" } : {}}
                    onClick={() => row.je && setSelected(row)}
                  >
                    <td className="px-4 py-3 font-mono text-xs" style={{ color: "var(--color-finops-text-secondary)" }}>
                      {row.date}
                    </td>
                    <td className="px-4 py-3 font-medium" style={{ color: "var(--color-finops-text)" }}>
                      {row.vendor}
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold" style={{ color: "var(--color-finops-text)" }}>
                      ${row.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-3 text-xs" style={{ color: "var(--color-finops-text-secondary)" }}>
                      {row.department}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={row.status} />
                    </td>
                    <td className="px-4 py-3">
                      {row.classifying ? (
                        <span className="text-xs animate-pulse" style={{ color: "var(--color-finops-text-secondary)" }}>…</span>
                      ) : row.je ? (
                        <div className="flex items-center gap-1.5">
                          <ConfidenceBadge value={row.je.confidence} />
                          {row.je.needs_review && <AlertTriangle size={11} style={{ color: "var(--color-finops-amber)" }} />}
                        </div>
                      ) : (
                        <span className="text-xs" style={{ color: "var(--color-finops-text-secondary)" }}>—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {!row.je ? (
                        <button
                          onClick={(e) => { e.stopPropagation(); classifyOne(row); }}
                          disabled={row.classifying}
                          className="text-xs px-2 py-1 rounded border transition-colors hover:bg-blue-50 disabled:opacity-40"
                          style={{ borderColor: "var(--color-finops-blue)", color: "var(--color-finops-blue)" }}
                        >
                          Classify
                        </button>
                      ) : (
                        <ChevronRight size={14} style={{ color: "var(--color-finops-text-secondary)" }} />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Review panel */}
      <div className="w-72 flex-shrink-0">
        {selected && selected.je ? (
          <ReviewPanel
            row={selected}
            onClose={() => setSelected(null)}
            onApprove={approveRow}
          />
        ) : (
          <div
            className="rounded-xl border p-6 text-center"
            style={{ background: "var(--color-finops-card)", borderColor: "var(--color-finops-border)" }}
          >
            <div className="text-xs" style={{ color: "var(--color-finops-text-secondary)" }}>
              Classify a transaction and click a row to review the AI-generated journal entry
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
