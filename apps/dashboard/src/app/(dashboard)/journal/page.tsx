"use client";

import { useEffect, useState, useCallback } from "react";
import { CheckCircle, AlertTriangle, Clock, Zap, ChevronRight, X, FileText } from "lucide-react";
import IntroCard from "@/components/shared/IntroCard";
import PipelineSteps from "@/components/shared/PipelineSteps";
import DemoNote from "@/components/shared/DemoNote";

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
    value >= 0.9 ? "var(--color-od-success)" :
    value >= 0.75 ? "var(--color-od-amber)" :
    "var(--color-od-error)";
  return (
    <span className="text-xs font-mono font-semibold" style={{ color }}>
      {pct}%
    </span>
  );
}

function ConfidenceTag({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  const bg =
    value >= 0.9 ? "var(--color-od-tag-green)" :
    value >= 0.75 ? "var(--color-od-tag-amber)" :
    "#FFE0E0";
  const fg =
    value >= 0.9 ? "var(--color-od-success)" :
    value >= 0.75 ? "var(--color-od-amber)" :
    "var(--color-od-error)";
  return (
    <span
      className="rounded-full px-3 py-1 text-xs font-semibold uppercase"
      style={{ background: bg, color: fg }}
    >
      {pct}% confidence
    </span>
  );
}

function StatusBadge({ status, classified }: { status: string; classified: boolean }) {
  if (status === "processed") {
    return (
      <span className="flex items-center gap-1 text-xs" style={{ color: "var(--color-od-success)" }}>
        <CheckCircle size={11} /> Posted
      </span>
    );
  }
  if (classified) {
    return (
      <span className="flex items-center gap-1 text-xs" style={{ color: "var(--color-od-blue)" }}>
        <CheckCircle size={11} /> Classified
      </span>
    );
  }
  return (
    <span className="flex items-center gap-1 text-xs" style={{ color: "var(--color-od-text-tertiary)" }}>
      <Clock size={11} /> Unprocessed
    </span>
  );
}

function TransactionDetail({ row }: { row: ClassifiedRow }) {
  const fields = [
    { label: "Date", value: row.date },
    { label: "Vendor", value: row.vendor },
    { label: "Description", value: row.description },
    { label: "Cost Center", value: row.cost_center },
    { label: "Department", value: row.department },
  ];
  return (
    <div
      className="rounded-2xl border p-5 space-y-4"
      style={{ background: "var(--color-od-bg-primary)", borderColor: "var(--color-od-bg-tertiary)" }}
    >
      <div className="flex items-center gap-2">
        <FileText size={14} style={{ color: "var(--color-od-blue)" }} />
        <h3 className="text-sm font-semibold tracking-tight" style={{ color: "var(--color-od-text-primary)" }}>
          Transaction Record
        </h3>
      </div>
      <DemoNote>Mock data modelled from NetSuite transaction records</DemoNote>
      <div className="space-y-3">
        {fields.map(({ label, value }) => (
          <div key={label} className="flex justify-between items-baseline">
            <span
              className="text-xs font-semibold uppercase tracking-wide"
              style={{ color: "var(--color-od-text-tertiary)" }}
            >
              {label}
            </span>
            <span className="text-sm leading-relaxed" style={{ color: "var(--color-od-text-primary)" }}>
              {value}
            </span>
          </div>
        ))}
        <div className="flex justify-between items-baseline">
          <span
            className="text-xs font-semibold uppercase tracking-wide"
            style={{ color: "var(--color-od-text-tertiary)" }}
          >
            Amount
          </span>
          <span className="text-sm font-mono font-semibold text-right" style={{ color: "var(--color-od-text-primary)" }}>
            ${row.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </span>
        </div>
      </div>
    </div>
  );
}

function LedgerView({ row }: { row: ClassifiedRow }) {
  const je = row.je!;
  return (
    <div className="space-y-3">
      <h4 className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--color-od-text-tertiary)" }}>
        Ledger Preview
      </h4>
      <div className="grid grid-cols-2 gap-3">
        <div
          className="rounded-2xl border p-4 space-y-2"
          style={{ background: "var(--color-od-bg-secondary)", borderColor: "var(--color-od-bg-tertiary)" }}
        >
          <div className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--color-od-text-tertiary)" }}>
            Before (Unposted)
          </div>
          <div className="text-xs leading-relaxed" style={{ color: "var(--color-od-text-placeholder)" }}>
            No journal entry posted
          </div>
        </div>
        <div
          className="rounded-2xl border p-4 space-y-3"
          style={{ background: "var(--color-od-bg-primary)", borderColor: "var(--color-od-blue)" }}
        >
          <div className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--color-od-blue)" }}>
            After (AI Draft)
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-baseline">
              <span className="text-xs" style={{ color: "var(--color-od-text-tertiary)" }}>DR</span>
              <span className="text-xs font-mono font-semibold" style={{ color: "var(--color-od-text-primary)" }}>
                {je.debit_account}
              </span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-xs" style={{ color: "var(--color-od-text-tertiary)" }}>CR</span>
              <span className="text-xs font-mono font-semibold" style={{ color: "var(--color-od-text-primary)" }}>
                {je.credit_account}
              </span>
            </div>
            <div className="text-xs font-mono" style={{ color: "var(--color-od-text-secondary)" }}>
              ${row.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </div>
          </div>
          <div className="text-xs leading-relaxed" style={{ color: "var(--color-od-text-secondary)" }}>
            {je.memo}
          </div>
          <ConfidenceTag value={je.confidence} />
        </div>
      </div>
      <DemoNote>In production, approved entries would post directly to NetSuite GL via API/MCP integration</DemoNote>
    </div>
  );
}

function ReviewPanel({ row, onClose, onApprove, onClassify }: {
  row: ClassifiedRow;
  onClose: () => void;
  onApprove: (id: string) => void;
  onClassify: (row: ClassifiedRow) => void;
}) {
  const je = row.je;
  const isClassifying = row.classifying;

  const steps = [
    { label: "Transaction Loaded", status: "complete" as const },
    {
      label: "AI Classification",
      status: isClassifying ? "active" as const : je ? "complete" as const : "pending" as const,
    },
    {
      label: "Journal Entry Draft",
      status: je ? "complete" as const : "pending" as const,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <h3 className="text-sm font-semibold tracking-tight" style={{ color: "var(--color-od-text-primary)" }}>
          Review
        </h3>
        <button
          onClick={onClose}
          className="p-1 rounded-lg hover:bg-[#F3F2F0] transition-colors"
          style={{ color: "var(--color-od-text-tertiary)" }}
        >
          <X size={14} />
        </button>
      </div>

      <TransactionDetail row={row} />

      <div
        className="rounded-2xl border p-4"
        style={{ background: "var(--color-od-bg-primary)", borderColor: "var(--color-od-bg-tertiary)" }}
      >
        <PipelineSteps steps={steps} vertical />
      </div>

      {!je && !isClassifying && (
        <button
          onClick={() => onClassify(row)}
          className="w-full rounded-full px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
          style={{ background: "var(--color-od-blue)" }}
        >
          Classify This Transaction
        </button>
      )}

      {je && (
        <>
          <LedgerView row={row} />

          {je.reasoning && (
            <div
              className="rounded-2xl border p-4 text-xs leading-relaxed"
              style={{ background: "var(--color-od-bg-secondary)", borderColor: "var(--color-od-bg-tertiary)", color: "var(--color-od-text-secondary)" }}
            >
              <span className="font-semibold" style={{ color: "var(--color-od-text-primary)" }}>AI Reasoning: </span>
              {je.reasoning}
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ConfidenceTag value={je.confidence} />
            </div>
            {je.needs_review && (
              <span className="flex items-center gap-1 text-xs font-semibold" style={{ color: "var(--color-od-amber)" }}>
                <AlertTriangle size={11} /> Review required
              </span>
            )}
          </div>

          <button
            onClick={() => onApprove(row.id)}
            className="w-full rounded-full px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            style={{ background: "var(--color-od-blue)" }}
          >
            Approve & Post
          </button>
        </>
      )}
    </div>
  );
}

export default function JournalPage() {
  const [rows, setRows] = useState<ClassifiedRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<ClassifiedRow | null>(null);
  const [classifyingAll, setClassifyingAll] = useState(false);

  const fetchTransactions = useCallback(async () => {
    try {
      const res = await fetch("/api/agents/je/transactions?limit=30&status=unprocessed");
      if (!res.ok) throw new Error("Failed to load");
      const data: Transaction[] = await res.json();
      setRows(data.map((t) => ({ ...t })));
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchTransactions(); }, [fetchTransactions]);

  const classifyOne = useCallback(async (row: ClassifiedRow) => {
    setRows((prev) => prev.map((r) => r.id === row.id ? { ...r, classifying: true } : r));
    setSelected((prev) => prev?.id === row.id ? { ...prev, classifying: true } : prev);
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
      setSelected((prev) => prev?.id === row.id ? { ...prev, classifying: false, je } : prev);
    } catch {
      setRows((prev) =>
        prev.map((r) => r.id === row.id ? { ...r, classifying: false, error: "Failed" } : r)
      );
      setSelected((prev) => prev?.id === row.id ? { ...prev, classifying: false, error: "Failed" } : prev);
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
    setRows((prev) => prev.filter((r) => r.id !== id));
    if (selected?.id === id) setSelected(null);
  }, [selected]);

  const classified = rows.filter((r) => r.je);
  const needsReview = classified.filter((r) => r.je?.needs_review);

  return (
    <div className="space-y-5">
      <IntroCard
        id="journal"
        title="What this agent does"
        description="The Journal Entry Agent automatically classifies raw transactions into the correct general ledger accounts. Instead of an accountant manually coding each transaction against a 57-account chart of accounts, the AI reads the transaction details, identifies the appropriate debit and credit accounts, and flags low-confidence or high-dollar entries for human review."
        bullets={[
          "Raw transaction data styled as a NetSuite export -- click any row to inspect",
          "AI classification pipeline with step-by-step progress indicator",
          "Before/after ledger view showing the journal entry that would be posted",
        ]}
        demoNote="Transaction data modelled from a NetSuite export. In production, transactions would be pulled directly from NetSuite via API or MCP integration."
      />

      <div className="flex gap-5">
        <div className="flex-1 min-w-0 space-y-4">
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Unprocessed", value: rows.length, color: "var(--color-od-text-primary)" },
              { label: "Classified", value: classified.length, color: "var(--color-od-blue)" },
              { label: "Needs Review", value: needsReview.length, color: "var(--color-od-amber)" },
            ].map(({ label, value, color }) => (
              <div
                key={label}
                className="rounded-2xl border p-4"
                style={{ background: "var(--color-od-bg-primary)", borderColor: "var(--color-od-bg-tertiary)" }}
              >
                <div className="text-2xl font-bold tracking-tight" style={{ color }}>{value}</div>
                <div className="text-xs mt-0.5 leading-relaxed" style={{ color: "var(--color-od-text-secondary)" }}>{label}</div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold tracking-tight" style={{ color: "var(--color-od-text-primary)" }}>
              Unprocessed Transactions
            </h2>
            <button
              onClick={classifyAll}
              disabled={classifyingAll || rows.every((r) => !!r.je)}
              className="flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white disabled:opacity-50 transition-opacity hover:opacity-90"
              style={{ background: "var(--color-od-blue)" }}
            >
              <Zap size={12} />
              {classifyingAll ? "Classifying..." : "Classify All"}
            </button>
          </div>

          <div
            className="rounded-2xl border overflow-x-auto"
            style={{ background: "var(--color-od-bg-primary)", borderColor: "var(--color-od-bg-tertiary)" }}
          >
            {loading ? (
              <div className="p-8 text-center text-sm leading-relaxed" style={{ color: "var(--color-od-text-secondary)" }}>
                Loading transactions...
              </div>
            ) : rows.length === 0 ? (
              <div className="p-8 text-center text-sm leading-relaxed" style={{ color: "var(--color-od-text-secondary)" }}>
                No unprocessed transactions
              </div>
            ) : (
              <table className="w-full text-sm" style={{ minWidth: "700px" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--color-od-bg-tertiary)" }}>
                    {["Date", "Vendor", "Amount", "Department", "Status", "Confidence", ""].map((h) => (
                      <th
                        key={h}
                        className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wide"
                        style={{ color: "var(--color-od-text-tertiary)" }}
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
                      className="cursor-pointer transition-colors hover:bg-[#F9F8F8]"
                      style={selected?.id === row.id ? { background: "#E0E9FF" } : {}}
                      onClick={() => setSelected(row)}
                    >
                      <td className="px-4 py-3 font-mono text-xs" style={{ color: "var(--color-od-text-secondary)" }}>
                        {row.date}
                      </td>
                      <td className="px-4 py-3 font-medium" style={{ color: "var(--color-od-text-primary)" }}>
                        {row.vendor}
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold" style={{ color: "var(--color-od-text-primary)" }}>
                        ${row.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-4 py-3 text-xs" style={{ color: "var(--color-od-text-secondary)" }}>
                        {row.department}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={row.status} classified={!!row.je} />
                      </td>
                      <td className="px-4 py-3">
                        {row.classifying ? (
                          <span className="text-xs animate-pulse" style={{ color: "var(--color-od-text-secondary)" }}>...</span>
                        ) : row.je ? (
                          <div className="flex items-center gap-1.5">
                            <ConfidenceBadge value={row.je.confidence} />
                            {row.je.needs_review && <AlertTriangle size={11} style={{ color: "var(--color-od-amber)" }} />}
                          </div>
                        ) : (
                          <span className="text-xs" style={{ color: "var(--color-od-text-secondary)" }}>--</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {!row.je ? (
                          <button
                            onClick={(e) => { e.stopPropagation(); setSelected(row); classifyOne(row); }}
                            disabled={row.classifying}
                            className="text-xs rounded-full px-3 py-1 border transition-colors hover:bg-[#E0E9FF] disabled:opacity-40"
                            style={{ borderColor: "var(--color-od-blue)", color: "var(--color-od-blue)" }}
                          >
                            Classify
                          </button>
                        ) : (
                          <ChevronRight size={14} style={{ color: "var(--color-od-text-secondary)" }} />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="w-96 flex-shrink-0">
          {selected ? (
            <ReviewPanel
              row={selected}
              onClose={() => setSelected(null)}
              onApprove={approveRow}
              onClassify={classifyOne}
            />
          ) : (
            <div
              className="rounded-2xl border p-6 text-center"
              style={{ background: "var(--color-od-bg-primary)", borderColor: "var(--color-od-bg-tertiary)" }}
            >
              <div className="text-xs leading-relaxed" style={{ color: "var(--color-od-text-secondary)" }}>
                Click any row to inspect the transaction and review the AI-generated journal entry
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
