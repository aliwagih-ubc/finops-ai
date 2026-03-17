import { CheckCircle, Shield, TrendingUp, Users, Clock } from "lucide-react";

function PhaseCard({
  phase,
  title,
  subtitle,
  duration,
  items,
  metrics,
  color,
}: {
  phase: string;
  title: string;
  subtitle: string;
  duration: string;
  items: string[];
  metrics: string[];
  color: string;
}) {
  return (
    <div
      className="rounded-2xl border p-6"
      style={{ background: "var(--color-od-bg-primary)", borderColor: "var(--color-od-bg-tertiary)" }}
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color }}>
            {phase}
          </div>
          <h3 className="text-xl font-bold" style={{ color: "var(--color-od-text-primary)" }}>{title}</h3>
          <p className="text-sm mt-1" style={{ color: "var(--color-od-text-secondary)" }}>{subtitle}</p>
        </div>
        <div
          className="text-xs font-semibold px-3 py-1.5 rounded-full flex-shrink-0 ml-4"
          style={{ background: color + "18", color }}
        >
          {duration}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: "var(--color-od-text-secondary)" }}>
            Activities
          </div>
          <ul className="space-y-1.5">
            {items.map((item) => (
              <li key={item} className="flex gap-2 text-xs" style={{ color: "var(--color-od-text-secondary)" }}>
                <CheckCircle size={12} className="mt-0.5 flex-shrink-0" style={{ color }} />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <div className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: "var(--color-od-text-secondary)" }}>
            Success Metrics
          </div>
          <ul className="space-y-1.5">
            {metrics.map((metric) => (
              <li key={metric} className="flex gap-2 text-xs" style={{ color: "var(--color-od-text-secondary)" }}>
                <TrendingUp size={12} className="mt-0.5 flex-shrink-0" style={{ color: "var(--color-od-success)" }} />
                {metric}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

const PHASES = [
  {
    phase: "Phase 1",
    title: "Shadow Mode",
    subtitle: "AI generates draft entries and suggestions. Humans review everything before anything is posted. No AI actions reach production systems.",
    duration: "Weeks 1-4",
    color: "var(--color-od-blue)",
    items: [
      "Deploy agents in read-only mode alongside existing workflow",
      "AI classifies every transaction - human posts to GL",
      "Run reconciliation in parallel with manual process",
      "Daily accuracy report comparing AI vs human decisions",
      "Weekly calibration session to review disagreements",
    ],
    metrics: [
      "AI/human agreement rate >= 90%",
      "Zero AI-only GL postings",
      "Accountant comfort score >= 7/10",
      "Identify top 10 disagreement patterns",
    ],
  },
  {
    phase: "Phase 2",
    title: "Draft & Approve",
    subtitle: "High-confidence AI decisions are drafted automatically. Humans approve with one click before posting. Low-confidence and high-value transactions still require full review.",
    duration: "Weeks 5-10",
    color: "var(--color-od-amber)",
    items: [
      "Enable auto-draft for transactions where AI confidence >= 90% AND amount < $5,000",
      "Human approval required before any GL posting",
      "Policy chat enabled for internal use - all queries logged",
      "Email triage running - auto-drafted responses for all classified emails with >=50% confidence",
      "Weekly metrics review with finance leadership",
    ],
    metrics: [
      "Human approval rate for AI drafts >= 95%",
      "Manual review time reduced by 50%",
      "Zero posting errors attributed to AI",
      "Policy Q&A deflects 30+ emails/month",
    ],
  },
  {
    phase: "Phase 3",
    title: "Autonomous Operation",
    subtitle: "High-confidence routine transactions post automatically. Humans monitor exceptions and handle escalations. AI handles the long tail; humans focus on judgment calls.",
    duration: "Month 3+",
    color: "var(--color-od-success)",
    items: [
      "Auto-post transactions: confidence >= 95% AND amount < $2,500 AND routine category",
      "Exception queue for: confidence < 85%, amount > $10K, new vendor, unusual category",
      "Automated month-end reconciliation with exception report delivered at WD+1",
      "Email triage: auto-send drafted responses for all classified emails with confidence >= 80%",
      "Quarterly review of thresholds with Controller and external auditors",
    ],
    metrics: [
      ">= 75% of transactions auto-posted without human touch",
      "Month-end close reduced from 5 days to 3 days",
      "Audit finding rate < 0.1% of AI-posted entries",
      "Finance team headcount stable while volume scales",
    ],
  },
];

export default function AdoptionGuide() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-12 space-y-12">
      {/* Header */}
      <div>
        <div className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: "var(--color-od-blue)" }}>
          Adoption Guide
        </div>
        <h1 className="text-3xl font-bold mb-3" style={{ color: "var(--color-od-text-primary)" }}>
          From Demo to Production
        </h1>
        <p className="text-lg leading-relaxed" style={{ color: "var(--color-od-text-secondary)" }}>
          A 3-phase deployment plan designed for a publicly traded company with SOX compliance requirements. Each phase builds trust and evidence before expanding AI autonomy.
        </p>
      </div>

      {/* Guiding principles */}
      <div>
        <h2 className="text-sm font-bold uppercase tracking-wide mb-4" style={{ color: "var(--color-od-text-secondary)" }}>
          Guiding Principles
        </h2>
        <div className="grid grid-cols-3 gap-4">
          {[
            { icon: Shield, title: "Evidence before autonomy", desc: "Every expansion of AI authority requires documented evidence from the previous phase" },
            { icon: Users, title: "Humans own outcomes", desc: "AI assists and drafts; the Controller and CFO sign off. Accountability stays with people." },
            { icon: Clock, title: "Reversible at every stage", desc: "Any phase can be paused or rolled back in < 1 day by adjusting confidence thresholds" },
          ].map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="rounded-2xl border p-4"
              style={{ background: "var(--color-od-bg-primary)", borderColor: "var(--color-od-bg-tertiary)" }}
            >
              <Icon size={20} className="mb-3" style={{ color: "var(--color-od-blue)" }} />
              <div className="text-sm font-semibold mb-1" style={{ color: "var(--color-od-text-primary)" }}>{title}</div>
              <div className="text-xs leading-relaxed" style={{ color: "var(--color-od-text-secondary)" }}>{desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Phases */}
      <div>
        <h2 className="text-sm font-bold uppercase tracking-wide mb-4" style={{ color: "var(--color-od-text-secondary)" }}>
          Deployment Phases
        </h2>

        {/* Phase timeline */}
        <div className="flex items-center gap-0 mb-8">
          {PHASES.map((p, i) => (
            <div key={p.phase} className="flex items-center flex-1">
              <div className="flex-1">
                <div
                  className="h-2 rounded-full"
                  style={{
                    background: i === 0 ? "var(--color-od-blue)" : i === 1 ? "var(--color-od-amber)" : "var(--color-od-success)",
                  }}
                />
                <div className="text-xs mt-1 text-center font-semibold" style={{ color: "var(--color-od-text-secondary)" }}>
                  {p.duration}
                </div>
              </div>
              {i < 2 && (
                <div className="w-6 h-2" style={{ background: "var(--color-od-bg-tertiary)" }} />
              )}
            </div>
          ))}
        </div>

        <div className="space-y-4">
          {PHASES.map((phase) => <PhaseCard key={phase.phase} {...phase} />)}
        </div>
      </div>

      {/* Training materials */}
      <div>
        <h2 className="text-sm font-bold uppercase tracking-wide mb-4" style={{ color: "var(--color-od-text-secondary)" }}>
          Training Materials
        </h2>
        <div className="grid grid-cols-2 gap-4">
          {[
            {
              audience: "Accounts Payable Team",
              modules: [
                "Understanding AI confidence scores and when to override",
                "How three-way match exceptions are generated",
                "Approving and rejecting AI invoice matches",
                "Escalation procedures for disputes",
              ],
            },
            {
              audience: "Senior Accountants",
              modules: [
                "Reviewing and approving AI journal entry classifications",
                "How the flux analysis thresholds are calibrated",
                "When to escalate AI narratives to the Controller",
                "SOX control documentation for AI-assisted close",
              ],
            },
            {
              audience: "Finance Operations",
              modules: [
                "Monitoring the audit log and exception queue",
                "Adjusting confidence thresholds in config",
                "Policy knowledge base maintenance (managed via CMS in production)",
                "Performance reporting and model version tracking",
              ],
            },
            {
              audience: "Internal Audit",
              modules: [
                "Reading the audit trail for AI-posted entries",
                "Sampling methodology for AI vs human accuracy testing",
                "SOX §404 documentation for automated controls",
                "Incident response if AI misclassification is found",
              ],
            },
          ].map(({ audience, modules }) => (
            <div
              key={audience}
              className="rounded-2xl border p-4"
              style={{ background: "var(--color-od-bg-primary)", borderColor: "var(--color-od-bg-tertiary)" }}
            >
              <div className="text-sm font-bold mb-3" style={{ color: "var(--color-od-text-primary)" }}>{audience}</div>
              <ul className="space-y-1.5">
                {modules.map((m) => (
                  <li key={m} className="flex gap-2 text-xs" style={{ color: "var(--color-od-text-secondary)" }}>
                    <CheckCircle size={11} className="mt-0.5 flex-shrink-0" style={{ color: "var(--color-od-success)" }} />
                    {m}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
