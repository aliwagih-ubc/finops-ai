"use client";

import { useEffect, useState, useCallback } from "react";
import { TrendingUp, TrendingDown, Minus, ChevronDown, ChevronUp } from "lucide-react";
import IntroCard from "@/components/shared/IntroCard";
import DemoNote from "@/components/shared/DemoNote";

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
  const color = value >= 0 ? "var(--color-od-success)" : "var(--color-od-error)";
  return (
    <div className="flex items-center gap-2">
      <div className="w-24 h-1.5 rounded-full overflow-hidden" style={{ background: "var(--color-od-bg-tertiary)" }}>
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

function VarIcon({ value }: { value: number }) {
  if (value > 0) return <TrendingUp size={13} style={{ color: "var(--color-od-success)" }} />;
  if (value < 0) return <TrendingDown size={13} style={{ color: "var(--color-od-error)" }} />;
  return <Minus size={13} style={{ color: "var(--color-od-text-secondary)" }} />;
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
  const [statements, setStatements] = useState<{ prior: Record<string, unknown>[]; current: Record<string, unknown>[] } | null>(null);
  const [loadingStatements, setLoadingStatements] = useState(false);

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

  const loadStatements = useCallback(async () => {
    if (!prior || !current) return;
    setLoadingStatements(true);
    try {
      const [priorRes, currentRes] = await Promise.all([
        fetch(`/api/agents/flux/statements?period=${prior}`),
        fetch(`/api/agents/flux/statements?period=${current}`),
      ]);
      if (priorRes.ok && currentRes.ok) {
        setStatements({
          prior: await priorRes.json(),
          current: await currentRes.json(),
        });
      }
    } finally {
      setLoadingStatements(false);
    }
  }, [prior, current]);

  useEffect(() => {
    if (periods.length >= 2) loadStatements();
  }, [prior, current, loadStatements]);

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
  const maxVariancePct = Math.max(...items.map((i) => Math.abs(i.variance_percent)), 0.01);
  const filtered = activeSection === "all" ? items : items.filter((i) => i.section === activeSection);
  const material = filtered.filter((i) => i.is_material);
  const nonMaterial = filtered.filter((i) => !i.is_material);

  const sections = ["all", ...SECTION_ORDER.filter((s) => items.some((i) => i.section === s))];

  return (
    <div className="space-y-5">
      <IntroCard
        id="flux"
        title="What this agent does"
        description="The Flux Analysis Agent compares financial statements across periods, computes variances, identifies material changes, and generates MD&A-style narratives explaining why each significant variance occurred. This replaces the manual process of building variance analysis spreadsheets and writing management discussion narratives."
        bullets={[
          "Side-by-side financial statement data sourced from Opendoor's actual SEC filings (10-K/10-Q)",
          "Variance visualization with horizontal bars showing period-over-period changes",
          "AI-generated MD&A narratives with collapsible view of the data sent to the LLM"
        ]}
        demoNote="Financial statement data sourced from Opendoor's actual SEC filings (10-K/10-Q). In production, this data would come from NetSuite financial reports or Snowflake data warehouse."
      />

      {/* Controls */}
      <div
        className="rounded-2xl border p-4 flex flex-wrap items-end gap-4"
        style={{ background: "var(--color-od-bg-primary)", borderColor: "var(--color-od-bg-tertiary)" }}
      >
        {[
          { label: "Prior Period", value: prior, set: setPrior },
          { label: "Current Period", value: current, set: setCurrent },
        ].map(({ label, value, set }) => (
          <div key={label}>
            <label className="block text-xs font-semibold mb-1" style={{ color: "var(--color-od-text-secondary)" }}>
              {label}
            </label>
            <select
              value={value}
              onChange={(e) => set(e.target.value)}
              className="border rounded-lg px-3 py-1.5 text-sm"
              style={{ borderColor: "var(--color-od-bg-tertiary)", color: "var(--color-od-text-primary)", background: "var(--color-od-bg-secondary)" }}
            >
              {periods.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        ))}
        <label className="flex items-center gap-2 text-sm cursor-pointer" style={{ color: "var(--color-od-text-primary)" }}>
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
          className="ml-auto px-4 py-2 rounded-full text-sm font-semibold text-white disabled:opacity-50 hover:opacity-90 transition-opacity"
          style={{ background: "var(--color-od-blue)" }}
        >
          {loading ? "Analyzing…" : "Run Analysis"}
        </button>
      </div>

      {statements && !loadingStatements && (
        <div className="rounded-2xl border overflow-hidden"
          style={{ background: "var(--color-od-bg-primary)", borderColor: "var(--color-od-bg-tertiary)" }}
        >
          <div className="px-4 py-3" style={{ borderBottom: "1px solid var(--color-od-bg-tertiary)" }}>
            <div className="text-xs font-semibold tracking-tight" style={{ color: "var(--color-od-text-primary)" }}>
              Financial Statement Preview
            </div>
            <div className="text-[10px] mt-0.5" style={{ color: "var(--color-od-text-tertiary)" }}>
              Data that will be compared when you run the analysis
            </div>
          </div>
          <div className="px-4 py-2">
            <DemoNote>Financial statement data sourced from Opendoor&apos;s actual SEC filings (10-K/10-Q). In production: NetSuite financial reports or Snowflake data warehouse.</DemoNote>
          </div>
          <table className="w-full text-xs">
            <thead>
              <tr style={{ borderBottom: "1px solid var(--color-od-bg-tertiary)" }}>
                <th className="text-left px-4 py-2 font-semibold uppercase tracking-wide"
                  style={{ color: "var(--color-od-text-tertiary)", fontSize: "10px" }}>
                  Line Item
                </th>
                <th className="text-left px-4 py-2 font-semibold uppercase tracking-wide"
                  style={{ color: "var(--color-od-text-tertiary)", fontSize: "10px" }}>
                  Section
                </th>
                <th className="text-right px-4 py-2 font-semibold uppercase tracking-wide"
                  style={{ color: "var(--color-od-text-tertiary)", fontSize: "10px" }}>
                  {prior}
                </th>
                <th className="text-right px-4 py-2 font-semibold uppercase tracking-wide"
                  style={{ color: "var(--color-od-text-tertiary)", fontSize: "10px" }}>
                  {current}
                </th>
              </tr>
            </thead>
            <tbody>
              {(() => {
                const itemMap = new Map<string, { section: string; priorAmt: number; currentAmt: number }>();
                for (const row of statements.prior) {
                  const key = String(row.line_item ?? "");
                  itemMap.set(key, {
                    section: String(row.section ?? ""),
                    priorAmt: Number(row.amount ?? 0),
                    currentAmt: 0,
                  });
                }
                for (const row of statements.current) {
                  const key = String(row.line_item ?? "");
                  const existing = itemMap.get(key);
                  if (existing) {
                    existing.currentAmt = Number(row.amount ?? 0);
                  } else {
                    itemMap.set(key, {
                      section: String(row.section ?? ""),
                      priorAmt: 0,
                      currentAmt: Number(row.amount ?? 0),
                    });
                  }
                }

                const sectionOrder = ["Revenue", "COGS", "Operating Expenses", "Other Income/Expense"];
                const rows: React.JSX.Element[] = [];
                let lastSection = "";

                const sorted = [...itemMap.entries()].sort((a, b) => {
                  const ai = sectionOrder.indexOf(a[1].section);
                  const bi = sectionOrder.indexOf(b[1].section);
                  return ai - bi;
                });

                for (const [lineItem, data] of sorted) {
                  if (data.section !== lastSection) {
                    lastSection = data.section;
                    rows.push(
                      <tr key={`section-${data.section}`}
                        style={{ background: "var(--color-od-bg-secondary)" }}>
                        <td colSpan={4} className="px-4 py-2 text-xs font-semibold uppercase tracking-wide"
                          style={{ color: "var(--color-od-text-tertiary)" }}>
                          {data.section}
                        </td>
                      </tr>
                    );
                  }
                  rows.push(
                    <tr key={lineItem} className="border-b last:border-b-0"
                      style={{ borderColor: "var(--color-od-bg-tertiary)" }}>
                      <td className="px-4 py-2 pl-8" style={{ color: "var(--color-od-text-primary)" }}>
                        {lineItem}
                      </td>
                      <td className="px-4 py-2" style={{ color: "var(--color-od-text-tertiary)" }}>
                        {data.section}
                      </td>
                      <td className="px-4 py-2 font-mono text-right" style={{ color: "var(--color-od-text-secondary)" }}>
                        ${Math.abs(data.priorAmt).toLocaleString("en-US", { maximumFractionDigits: 0 })}
                      </td>
                      <td className="px-4 py-2 font-mono text-right" style={{ color: "var(--color-od-text-secondary)" }}>
                        ${Math.abs(data.currentAmt).toLocaleString("en-US", { maximumFractionDigits: 0 })}
                      </td>
                    </tr>
                  );
                }

                return rows;
              })()}
            </tbody>
          </table>
        </div>
      )}

      {result && (
        <>
          {/* Summary stats */}
          <div className="grid grid-cols-3 gap-3">
            <div
              className="rounded-2xl border p-4"
              style={{ background: "var(--color-od-bg-primary)", borderColor: "var(--color-od-bg-tertiary)" }}
            >
              <div className="text-2xl font-bold" style={{ color: "var(--color-od-text-primary)" }}>{result.total_count}</div>
              <div className="text-xs mt-0.5" style={{ color: "var(--color-od-text-secondary)" }}>Line Items Compared</div>
              <div className="text-xs mt-0.5" style={{ color: "var(--color-od-text-secondary)" }}>{result.prior} vs {result.current}</div>
            </div>
            <div
              className="rounded-2xl border p-4"
              style={{ background: "var(--color-od-bg-primary)", borderColor: "var(--color-od-bg-tertiary)" }}
            >
              <div className="text-2xl font-bold" style={{ color: "var(--color-od-amber)" }}>{result.material_count}</div>
              <div className="text-xs mt-0.5" style={{ color: "var(--color-od-text-secondary)" }}>Material Variances</div>
              <div className="text-xs mt-0.5" style={{ color: "var(--color-od-text-secondary)" }}>&gt;$10K or &gt;5%</div>
            </div>
            <div
              className="rounded-2xl border p-4"
              style={{ background: "var(--color-od-bg-primary)", borderColor: "var(--color-od-bg-tertiary)" }}
            >
              <div className="text-2xl font-bold" style={{ color: "var(--color-od-blue)" }}>
                {withNarratives ? material.filter((i) => i.narrative).length : "—"}
              </div>
              <div className="text-xs mt-0.5" style={{ color: "var(--color-od-text-secondary)" }}>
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
                    ? { background: "var(--color-od-blue)", color: "#fff" }
                    : { background: "var(--color-od-bg-primary)", color: "var(--color-od-text-secondary)", border: "1px solid var(--color-od-bg-tertiary)" }
                }
              >
                {s === "all" ? "All Sections" : s}
              </button>
            ))}
          </div>

          {/* Variance table */}
          <div
            className="rounded-2xl border overflow-hidden"
            style={{ background: "var(--color-od-bg-primary)", borderColor: "var(--color-od-bg-tertiary)" }}
          >
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: "1px solid var(--color-od-bg-tertiary)" }}>
                  {["Account", "Section", prior, current, "$ Variance", "% Change", "Material", ""].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--color-od-text-secondary)" }}>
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
                      className={`border-b cursor-pointer transition-colors hover:bg-[#F9F8F8] ${isExpanded ? "bg-[#E0E9FF]" : ""}`}
                      style={{ borderColor: "var(--color-od-bg-tertiary)" }}
                      onClick={() => setExpandedItem(isExpanded ? null : key)}
                    >
                      <td className="px-4 py-3 font-medium" style={{ color: "var(--color-od-text-primary)" }}>{item.line_item}</td>
                      <td className="px-4 py-3 text-xs" style={{ color: "var(--color-od-text-secondary)" }}>{item.section}</td>
                      <td className="px-4 py-3 font-mono text-xs" style={{ color: "var(--color-od-text-secondary)" }}>
                        ${Math.abs(item.prior_period).toLocaleString("en-US", { maximumFractionDigits: 0 })}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs" style={{ color: "var(--color-od-text-secondary)" }}>
                        ${Math.abs(item.current_period).toLocaleString("en-US", { maximumFractionDigits: 0 })}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <VarIcon value={item.variance_dollar} />
                          <span
                            className="font-mono text-xs font-semibold"
                            style={{ color: item.variance_dollar >= 0 ? "var(--color-od-success)" : "var(--color-od-error)" }}
                          >
                            {item.variance_dollar >= 0 ? "+" : ""}${item.variance_dollar.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <VarianceBar value={item.variance_percent} max={maxVariancePct} />
                          <span
                            className="font-mono text-xs"
                            style={{ color: item.variance_percent >= 0 ? "var(--color-od-success)" : "var(--color-od-error)" }}
                          >
                            {item.variance_percent >= 0 ? "+" : ""}{(item.variance_percent * 100).toFixed(1)}%
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {item.is_material && (
                          <span className="text-xs font-semibold" style={{ color: "var(--color-od-amber)" }}>Material</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {item.narrative && (isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
                      </td>
                    </tr>,
                    isExpanded && item.narrative && (
                      <tr key={`${key}-narrative`} style={{ background: "var(--color-od-tag-blue)" }}>
                        <td colSpan={8} className="px-6 py-4">
                          <div className="text-xs font-semibold mb-1" style={{ color: "var(--color-od-text-secondary)" }}>
                            MD&A Narrative
                          </div>
                          <p className="text-sm leading-relaxed" style={{ color: "var(--color-od-text-primary)" }}>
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
          className="rounded-2xl border p-8 text-center text-sm"
          style={{ background: "var(--color-od-bg-primary)", borderColor: "var(--color-od-bg-tertiary)", color: "var(--color-od-text-secondary)" }}
        >
          Select periods and click "Run Analysis" to compare financial statements
        </div>
      )}
    </div>
  );
}
