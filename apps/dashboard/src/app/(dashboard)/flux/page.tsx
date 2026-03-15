"use client";

import { useEffect, useState, useCallback } from "react";
import { TrendingUp, TrendingDown, Minus, ChevronDown, ChevronUp } from "lucide-react";

interface FluxItem {
  line_item: string;
  section: string;
  prior_period: number;
  current_period: number;
  variance_dollar: number;
  variance_percent: number;
  is_material: boolean;
  narrative: string;
}

interface FluxResult {
  prior: string;
  current: string;
  items: FluxItem[];
  material_count: number;
  total_count: number;
}

const SECTION_ORDER = ["Revenue", "COGS", "Operating Expenses", "Other Income/Expense"];

function VarianceBar({ value, max }: { value: number; max: number }) {
  const pct = Math.min(Math.abs(value) / max, 1) * 100;
  const color = value >= 0 ? "var(--color-finops-green)" : "var(--color-finops-red)";
  return (
    <div className="flex items-center gap-2">
      <div className="w-24 h-1.5 rounded-full overflow-hidden" style={{ background: "var(--color-finops-border)" }}>
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

function VarIcon({ value }: { value: number }) {
  if (value > 0) return <TrendingUp size={13} style={{ color: "var(--color-finops-green)" }} />;
  if (value < 0) return <TrendingDown size={13} style={{ color: "var(--color-finops-red)" }} />;
  return <Minus size={13} style={{ color: "var(--color-finops-text-secondary)" }} />;
}

export default function FluxPage() {
  const [periods, setPeriods] = useState<string[]>([]);
  const [prior, setPrior] = useState("2025-Q2");
  const [current, setCurrent] = useState("2025-Q3");
  const [withNarratives, setWithNarratives] = useState(false);
  const [result, setResult] = useState<FluxResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [expandedItem, setExpandedItem] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<string>("all");

  useEffect(() => {
    fetch("/api/agents/flux/periods")
      .then((r) => r.json())
      .then((data: string[]) => {
        setPeriods(data);
        if (data.length >= 2) {
          setPrior(data[data.length - 2]);
          setCurrent(data[data.length - 1]);
        }
      })
      .catch(() => {});
  }, []);

  const runAnalysis = useCallback(async () => {
    setLoading(true);
    try {
      const url = `/api/agents/flux/analyze?prior=${prior}&current=${current}&narratives=${withNarratives}`;
      const res = await fetch(url);
      if (res.ok) setResult(await res.json());
    } finally {
      setLoading(false);
    }
  }, [prior, current, withNarratives]);

  const items = result?.items ?? [];
  const maxVariance = Math.max(...items.map((i) => Math.abs(i.variance_dollar)), 1);
  const filtered = activeSection === "all" ? items : items.filter((i) => i.section === activeSection);
  const material = filtered.filter((i) => i.is_material);
  const nonMaterial = filtered.filter((i) => !i.is_material);

  const sections = ["all", ...SECTION_ORDER.filter((s) => items.some((i) => i.section === s))];

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div
        className="rounded-xl border p-4 flex flex-wrap items-end gap-4"
        style={{ background: "var(--color-finops-card)", borderColor: "var(--color-finops-border)" }}
      >
        {[
          { label: "Prior Period", value: prior, set: setPrior },
          { label: "Current Period", value: current, set: setCurrent },
        ].map(({ label, value, set }) => (
          <div key={label}>
            <label className="block text-xs font-semibold mb-1" style={{ color: "var(--color-finops-text-secondary)" }}>
              {label}
            </label>
            <select
              value={value}
              onChange={(e) => set(e.target.value)}
              className="border rounded-lg px-3 py-1.5 text-sm"
              style={{ borderColor: "var(--color-finops-border)", color: "var(--color-finops-text)", background: "var(--color-finops-bg)" }}
            >
              {periods.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        ))}
        <label className="flex items-center gap-2 text-sm cursor-pointer" style={{ color: "var(--color-finops-text)" }}>
          <input
            type="checkbox"
            checked={withNarratives}
            onChange={(e) => setWithNarratives(e.target.checked)}
            className="rounded"
          />
          Generate MD&A Narratives
        </label>
        <button
          onClick={runAnalysis}
          disabled={loading}
          className="ml-auto px-4 py-2 rounded-lg text-sm font-semibold text-white disabled:opacity-50 hover:opacity-90 transition-opacity"
          style={{ background: "var(--color-finops-blue)" }}
        >
          {loading ? "Analyzing…" : "Run Analysis"}
        </button>
      </div>

      {result && (
        <>
          {/* Summary stats */}
          <div className="grid grid-cols-3 gap-3">
            <div
              className="rounded-xl border p-4"
              style={{ background: "var(--color-finops-card)", borderColor: "var(--color-finops-border)" }}
            >
              <div className="text-2xl font-bold" style={{ color: "var(--color-finops-text)" }}>{result.total_count}</div>
              <div className="text-xs mt-0.5" style={{ color: "var(--color-finops-text-secondary)" }}>Line Items Compared</div>
              <div className="text-xs mt-0.5" style={{ color: "var(--color-finops-text-secondary)" }}>{result.prior} vs {result.current}</div>
            </div>
            <div
              className="rounded-xl border p-4"
              style={{ background: "var(--color-finops-card)", borderColor: "var(--color-finops-border)" }}
            >
              <div className="text-2xl font-bold" style={{ color: "var(--color-finops-amber)" }}>{result.material_count}</div>
              <div className="text-xs mt-0.5" style={{ color: "var(--color-finops-text-secondary)" }}>Material Variances</div>
              <div className="text-xs mt-0.5" style={{ color: "var(--color-finops-text-secondary)" }}>&gt;$10K or &gt;5%</div>
            </div>
            <div
              className="rounded-xl border p-4"
              style={{ background: "var(--color-finops-card)", borderColor: "var(--color-finops-border)" }}
            >
              <div className="text-2xl font-bold" style={{ color: "var(--color-finops-blue)" }}>
                {withNarratives ? material.filter((i) => i.narrative).length : "—"}
              </div>
              <div className="text-xs mt-0.5" style={{ color: "var(--color-finops-text-secondary)" }}>
                {withNarratives ? "Narratives Generated" : "Narratives (disabled)"}
              </div>
            </div>
          </div>

          {/* Section filter */}
          <div className="flex gap-2 flex-wrap">
            {sections.map((s) => (
              <button
                key={s}
                onClick={() => setActiveSection(s)}
                className="px-3 py-1 rounded-full text-xs font-semibold transition-colors capitalize"
                style={
                  activeSection === s
                    ? { background: "var(--color-finops-blue)", color: "#fff" }
                    : { background: "var(--color-finops-card)", color: "var(--color-finops-text-secondary)", border: "1px solid var(--color-finops-border)" }
                }
              >
                {s === "all" ? "All Sections" : s}
              </button>
            ))}
          </div>

          {/* Variance table */}
          <div
            className="rounded-xl border overflow-hidden"
            style={{ background: "var(--color-finops-card)", borderColor: "var(--color-finops-border)" }}
          >
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: "1px solid var(--color-finops-border)" }}>
                  {["Account", "Section", prior, current, "$ Variance", "% Change", "Material", ""].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--color-finops-text-secondary)" }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[...material, ...nonMaterial].map((item) => {
                  const key = `${item.line_item}-${item.section}`;
                  const isExpanded = expandedItem === key;
                  return [
                    <tr
                      key={key}
                      className={`border-b cursor-pointer transition-colors hover:bg-slate-50 ${isExpanded ? "bg-blue-50" : ""}`}
                      style={{ borderColor: "var(--color-finops-border)" }}
                      onClick={() => setExpandedItem(isExpanded ? null : key)}
                    >
                      <td className="px-4 py-3 font-medium" style={{ color: "var(--color-finops-text)" }}>{item.line_item}</td>
                      <td className="px-4 py-3 text-xs" style={{ color: "var(--color-finops-text-secondary)" }}>{item.section}</td>
                      <td className="px-4 py-3 font-mono text-xs" style={{ color: "var(--color-finops-text-secondary)" }}>
                        ${Math.abs(item.prior_period).toLocaleString("en-US", { maximumFractionDigits: 0 })}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs" style={{ color: "var(--color-finops-text-secondary)" }}>
                        ${Math.abs(item.current_period).toLocaleString("en-US", { maximumFractionDigits: 0 })}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <VarIcon value={item.variance_dollar} />
                          <span
                            className="font-mono text-xs font-semibold"
                            style={{ color: item.variance_dollar >= 0 ? "var(--color-finops-green)" : "var(--color-finops-red)" }}
                          >
                            {item.variance_dollar >= 0 ? "+" : ""}${item.variance_dollar.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <VarianceBar value={item.variance_dollar} max={maxVariance} />
                          <span
                            className="font-mono text-xs"
                            style={{ color: item.variance_percent >= 0 ? "var(--color-finops-green)" : "var(--color-finops-red)" }}
                          >
                            {item.variance_percent >= 0 ? "+" : ""}{(item.variance_percent * 100).toFixed(1)}%
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {item.is_material && (
                          <span className="text-xs font-semibold" style={{ color: "var(--color-finops-amber)" }}>Material</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {item.narrative && (isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
                      </td>
                    </tr>,
                    isExpanded && item.narrative && (
                      <tr key={`${key}-narrative`} style={{ background: "#EFF6FF" }}>
                        <td colSpan={8} className="px-6 py-4">
                          <div className="text-xs font-semibold mb-1" style={{ color: "var(--color-finops-text-secondary)" }}>
                            MD&A Narrative
                          </div>
                          <p className="text-sm leading-relaxed" style={{ color: "var(--color-finops-text)" }}>
                            {item.narrative}
                          </p>
                        </td>
                      </tr>
                    ),
                  ].filter(Boolean);
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {!result && !loading && (
        <div
          className="rounded-xl border p-8 text-center text-sm"
          style={{ background: "var(--color-finops-card)", borderColor: "var(--color-finops-border)", color: "var(--color-finops-text-secondary)" }}
        >
          Select periods and click "Run Analysis" to compare financial statements
        </div>
      )}
    </div>
  );
}
