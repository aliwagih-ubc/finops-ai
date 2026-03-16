"use client";

import { useEffect, useState, useCallback } from "react";
import { RefreshCw, CheckCircle, Clock, AlertTriangle } from "lucide-react";

interface AuditEntry {
  id: number;
  timestamp: string;
  agent: string;
  action: string;
  input_summary: string;
  output_summary: string;
  confidence: number;
  review_status: string;
  reviewed_by: string;
}

const AGENT_LABELS: Record<string, string> = {
  journal_entry: "Journal Entry",
  reconciliation: "Reconciliation",
  flux_analysis: "Flux Analysis",
  policy: "Policy",
};

const ACTION_COLORS: Record<string, string> = {
  classify: "var(--color-finops-blue)",
  run_bank_gl: "var(--color-finops-green)",
  match_invoice: "var(--color-finops-green)",
  analyze: "var(--color-finops-amber)",
  chat: "var(--color-finops-blue)",
  triage: "var(--color-finops-blue)",
};

function ReviewBadge({ status }: { status: string }) {
  if (status === "approved") {
    return (
      <span className="flex items-center gap-1 text-xs" style={{ color: "var(--color-finops-green)" }}>
        <CheckCircle size={11} /> Approved
      </span>
    );
  }
  if (status === "flagged") {
    return (
      <span className="flex items-center gap-1 text-xs" style={{ color: "var(--color-finops-red)" }}>
        <AlertTriangle size={11} /> Flagged
      </span>
    );
  }
  return (
    <span className="flex items-center gap-1 text-xs" style={{ color: "var(--color-finops-text-secondary)" }}>
      <Clock size={11} /> Pending
    </span>
  );
}

export default function AuditPage() {
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [limit, setLimit] = useState(50);
  const [filterAgent, setFilterAgent] = useState("all");
  const [updating, setUpdating] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/agents/audit?limit=${limit}`);
      if (res.ok) setEntries(await res.json());
    } finally {
      setLoading(false);
    }
  }, [limit]);

  useEffect(() => { load(); }, [load]);

  const approveEntry = useCallback(async (id: number) => {
    setUpdating(id);
    try {
      await fetch(`/api/agents/audit/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ review_status: "approved", reviewed_by: "finance-reviewer" }),
      });
      setEntries((prev) => prev.map((e) => e.id === id ? { ...e, review_status: "approved", reviewed_by: "finance-reviewer" } : e));
    } finally {
      setUpdating(null);
    }
  }, []);

  const agents = ["all", ...new Set(entries.map((e) => e.agent))];
  const filtered = filterAgent === "all" ? entries : entries.filter((e) => e.agent === filterAgent);
  const pending = entries.filter((e) => !e.review_status || e.review_status === "pending").length;

  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "Total Actions", value: entries.length, color: "var(--color-finops-text)" },
          { label: "Pending Review", value: pending, color: pending > 0 ? "var(--color-finops-amber)" : "var(--color-finops-green)" },
          { label: "Approved", value: entries.filter((e) => e.review_status === "approved").length, color: "var(--color-finops-green)" },
          { label: "Flagged", value: entries.filter((e) => e.review_status === "flagged").length, color: "var(--color-finops-red)" },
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

      {/* Controls */}
      <div className="flex items-center gap-3">
        <div className="flex gap-1.5 flex-wrap">
          {agents.map((a) => (
            <button
              key={a}
              onClick={() => setFilterAgent(a)}
              className="px-3 py-1 rounded-full text-xs font-semibold capitalize transition-colors"
              style={
                filterAgent === a
                  ? { background: "var(--color-finops-blue)", color: "#fff" }
                  : { background: "var(--color-finops-card)", color: "var(--color-finops-text-secondary)", border: "1px solid var(--color-finops-border)" }
              }
            >
              {a === "all" ? "All Agents" : AGENT_LABELS[a] ?? a}
            </button>
          ))}
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="ml-auto flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border disabled:opacity-40 hover:bg-slate-50 transition-colors"
          style={{ borderColor: "var(--color-finops-border)", color: "var(--color-finops-text-secondary)" }}
        >
          <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Table */}
      <div
        className="rounded-xl border overflow-hidden"
        style={{ background: "var(--color-finops-card)", borderColor: "var(--color-finops-border)" }}
      >
        {loading ? (
          <div className="p-8 text-center text-sm" style={{ color: "var(--color-finops-text-secondary)" }}>
            Loading audit log…
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-sm" style={{ color: "var(--color-finops-text-secondary)" }}>
            No entries yet — run the agents to generate actions
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: "1px solid var(--color-finops-border)" }}>
                {["Timestamp", "Agent", "Action", "Input", "Output", "Confidence", "Review", ""].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--color-finops-text-secondary)" }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((entry) => (
                <tr
                  key={entry.id}
                  className="border-b last:border-b-0"
                  style={{ borderColor: "var(--color-finops-border)" }}
                >
                  <td className="px-4 py-3 font-mono text-xs" style={{ color: "var(--color-finops-text-secondary)" }}>
                    {new Date(entry.timestamp).toLocaleString("en-US", {
                      month: "short", day: "2-digit", hour: "2-digit", minute: "2-digit"
                    })}
                  </td>
                  <td className="px-4 py-3 text-xs" style={{ color: "var(--color-finops-text)" }}>
                    {AGENT_LABELS[entry.agent] ?? entry.agent}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className="text-xs font-semibold"
                      style={{ color: ACTION_COLORS[entry.action] ?? "var(--color-finops-text-secondary)" }}
                    >
                      {entry.action.replace(/_/g, " ")}
                    </span>
                  </td>
                  <td
                    className="px-4 py-3 text-xs max-w-36 truncate"
                    style={{ color: "var(--color-finops-text-secondary)" }}
                    title={entry.input_summary}
                  >
                    {entry.input_summary}
                  </td>
                  <td
                    className="px-4 py-3 text-xs max-w-48 truncate"
                    style={{ color: "var(--color-finops-text)" }}
                    title={entry.output_summary}
                  >
                    {entry.output_summary}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs" style={{ color: "var(--color-finops-text-secondary)" }}>
                    {Math.round((entry.confidence ?? 0) * 100)}%
                  </td>
                  <td className="px-4 py-3">
                    <ReviewBadge status={entry.review_status ?? "pending"} />
                  </td>
                  <td className="px-4 py-3">
                    {(!entry.review_status || entry.review_status === "pending") && (
                      <button
                        onClick={() => approveEntry(entry.id)}
                        disabled={updating === entry.id}
                        className="text-xs px-2 py-1 rounded border disabled:opacity-40 hover:bg-green-50 transition-colors"
                        style={{ borderColor: "var(--color-finops-green)", color: "var(--color-finops-green)" }}
                      >
                        {updating === entry.id ? "…" : "Approve"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
