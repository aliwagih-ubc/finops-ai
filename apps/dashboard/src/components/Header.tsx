"use client";

import { usePathname } from "next/navigation";
import { Shield } from "lucide-react";

const TITLES: Record<string, { title: string; subtitle: string }> = {
  "/journal": { title: "Journal Entry Classification", subtitle: "AI-assisted GL coding with human-in-the-loop review" },
  "/recon": { title: "Reconciliation & Matching", subtitle: "Bank↔GL reconciliation and AP invoice three-way match" },
  "/flux": { title: "Flux Analysis", subtitle: "Quarter-over-quarter variance analysis with MD&A narratives" },
  "/policy": { title: "Policy Agent", subtitle: "Finance policy Q&A and inbound email triage" },
  "/audit": { title: "Audit Log", subtitle: "SOX-ready trail of all AI actions and human approvals" },
};

export default function Header() {
  const pathname = usePathname();
  const match = Object.entries(TITLES).find(([key]) => pathname.startsWith(key));
  const { title, subtitle } = match?.[1] ?? { title: "FinOps AI", subtitle: "Finance Automation Platform" };

  return (
    <header
      className="h-14 flex items-center justify-between px-6 border-b flex-shrink-0"
      style={{ background: "var(--color-finops-card)", borderColor: "var(--color-finops-border)" }}
    >
      <div>
        <h1 className="text-sm font-semibold" style={{ color: "var(--color-finops-text)" }}>
          {title}
        </h1>
        <p className="text-xs" style={{ color: "var(--color-finops-text-secondary)" }}>
          {subtitle}
        </p>
      </div>
      <div
        className="flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border"
        style={{ color: "var(--color-finops-green)", borderColor: "var(--color-finops-green)" + "33", background: "var(--color-finops-green)" + "11" }}
      >
        <Shield size={11} />
        SOX Audit Trail Active
      </div>
    </header>
  );
}
