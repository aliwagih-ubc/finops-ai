"use client";

import { usePathname } from "next/navigation";
import { Shield } from "lucide-react";

const TITLES: Record<string, { title: string; subtitle: string }> = {
  "/overview": { title: "FinOps AI", subtitle: "Agentic Finance Automation Platform" },
  "/journal": { title: "Journal Entry Classification", subtitle: "AI-assisted GL coding with human-in-the-loop review" },
  "/recon": { title: "Reconciliation & Matching", subtitle: "Bank↔GL reconciliation and AP invoice three-way match" },
  "/flux": { title: "Flux Analysis", subtitle: "Quarter-over-quarter variance analysis with MD&A narratives" },
  "/policy": { title: "Policy Agent", subtitle: "Finance policy Q&A and inbound email triage" },
  "/audit": { title: "Audit Log", subtitle: "SOX-ready trail of all AI actions and human approvals" },
  "/journey": { title: "Build Journey", subtitle: "How each agent was designed and built" },
  "/adoption": { title: "Adoption Guide", subtitle: "From demo to production — phased deployment plan" },
};

export default function Header() {
  const pathname = usePathname();
  const match = Object.entries(TITLES).find(([key]) => pathname.startsWith(key));
  const { title, subtitle } = match?.[1] ?? { title: "FinOps AI", subtitle: "Finance Automation Platform" };

  return (
    <header
      className="h-14 flex items-center justify-between px-6 border-b flex-shrink-0"
      style={{ background: "var(--color-od-bg-primary)", borderColor: "var(--color-od-bg-tertiary)" }}
    >
      <div>
        <h1 className="text-sm font-semibold tracking-tight" style={{ color: "var(--color-od-text-primary)" }}>
          {title}
        </h1>
        <p className="text-xs" style={{ color: "var(--color-od-text-secondary)" }}>
          {subtitle}
        </p>
      </div>
      <div
        className="flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border"
        style={{ color: "var(--color-od-success)", borderColor: "var(--color-od-success)" + "33", background: "var(--color-od-success)" + "11" }}
      >
        <Shield size={11} />
        SOX Audit Trail Active
      </div>
    </header>
  );
}
