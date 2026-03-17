import Link from "next/link";
import { BookOpen, GitMerge, TrendingUp, MessageSquare } from "lucide-react";

const AGENTS = [
  {
    num: 1,
    href: "/journal",
    icon: BookOpen,
    title: "Journal Entry Classification",
    description: "AI classifies raw transactions into the correct GL accounts using a 57-account chart of accounts derived from Opendoor's 10-K, flagging low-confidence and high-dollar entries for human review.",
    color: "var(--color-od-blue)",
    tagBg: "var(--color-od-tag-blue)",
  },
  {
    num: 2,
    href: "/recon",
    icon: GitMerge,
    title: "Reconciliation & Matching",
    description: "Matches bank statements against the general ledger and invoices against purchase orders — identifying exact matches, fuzzy matches within tolerance, and exceptions for review.",
    color: "var(--color-od-success)",
    tagBg: "var(--color-od-tag-green)",
  },
  {
    num: 3,
    href: "/flux",
    icon: TrendingUp,
    title: "Flux Analysis",
    description: "Compares financial statements across periods using real SEC filing data, computes variances, and generates MD&A-style narratives for material changes.",
    color: "var(--color-od-amber)",
    tagBg: "var(--color-od-tag-amber)",
  },
  {
    num: 4,
    href: "/policy",
    icon: MessageSquare,
    title: "Policy Agent",
    description: "Answers finance team questions by searching a policy knowledge base with RAG, and triages inbound emails with classification and auto-drafted responses.",
    color: "var(--color-od-blue)",
    tagBg: "var(--color-od-tag-blue)",
  },
];

export default function OverviewPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight" style={{ color: "var(--color-od-text-primary)" }}>
          Agentic Finance Automation
        </h1>
        <p className="text-sm leading-relaxed max-w-2xl" style={{ color: "var(--color-od-text-secondary)" }}>
          Four AI agents that automate core accounting workflows — journal entry coding, reconciliation, variance analysis, and policy Q&A. Each agent shows its full pipeline: input data, AI processing, and output. Walk through them in order to see the platform end-to-end.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {AGENTS.map(({ num, href, icon: Icon, title, description, color, tagBg }) => (
          <Link
            key={href}
            href={href}
            className="group rounded-2xl border p-6 space-y-3 transition-all hover:shadow-md"
            style={{ background: "var(--color-od-bg-primary)", borderColor: "var(--color-od-bg-tertiary)" }}
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                style={{ background: tagBg, color }}
              >
                {num}
              </div>
              <Icon size={18} style={{ color }} />
            </div>
            <h2 className="text-base font-semibold tracking-tight" style={{ color: "var(--color-od-text-primary)" }}>
              {title}
            </h2>
            <p className="text-xs leading-relaxed" style={{ color: "var(--color-od-text-secondary)" }}>
              {description}
            </p>
            <div className="flex items-center gap-1 text-xs font-medium group-hover:translate-x-1 transition-transform"
              style={{ color }}
            >
              Try it <span>&rarr;</span>
            </div>
          </Link>
        ))}
      </div>

      <div className="rounded-2xl border p-5 flex items-start gap-3"
        style={{ background: "var(--color-od-tag-blue)", borderColor: "var(--color-od-bg-tertiary)" }}
      >
        <div className="text-xs leading-relaxed" style={{ color: "var(--color-od-text-primary)" }}>
          <span className="font-semibold">Demo vs Production: </span>
          This platform uses synthetic data modelled from Opendoor&apos;s SEC filings and styled to match Deel, Ramp, and NetSuite exports. In production, each data source would connect via live API integrations — NetSuite for GL and transactions, Ramp for banking, and Deel for contractor invoices.
        </div>
      </div>
    </div>
  );
}
