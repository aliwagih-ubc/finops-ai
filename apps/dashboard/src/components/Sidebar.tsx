"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  BookOpen,
  GitMerge,
  TrendingUp,
  MessageSquare,
  ClipboardList,
  Zap,
  Map,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/journal", label: "Journal Entries", icon: BookOpen },
  { href: "/recon", label: "Reconciliation & Matching", icon: GitMerge },
  { href: "/flux", label: "Flux Analysis", icon: TrendingUp },
  { href: "/policy", label: "Policy Agent", icon: MessageSquare },
  { href: "/audit", label: "Audit Log", icon: ClipboardList },
];

const DOC_ITEMS = [
  { href: "/journey", label: "Build Journey", icon: Map },
  { href: "/adoption", label: "Adoption Guide", icon: BookOpen },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-60 min-h-screen flex flex-col" style={{ background: "var(--color-od-sidebar)" }}>
      {/* Brand */}
      <div className="px-5 py-5 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: "var(--color-od-blue)" }}
          >
            <Zap size={16} className="text-white" />
          </div>
          <div>
            <div className="text-white font-semibold text-sm leading-tight">FinOps AI</div>
            <div className="text-white/40 text-xs">Finance Automation</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-3 space-y-0.5">
        <Link
          href="/overview"
          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors mb-2 ${
            pathname === "/overview" ? "text-white font-medium" : "text-white/50 hover:text-white/80 hover:bg-white/5"
          }`}
          style={pathname === "/overview" ? { background: "var(--color-od-blue)" } : {}}
        >
          <Home size={16} />
          Overview
        </Link>
        <div className="text-white/30 text-xs font-semibold uppercase tracking-widest px-2 pb-2">
          Agents
        </div>
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                active
                  ? "text-white font-medium"
                  : "text-white/50 hover:text-white/80 hover:bg-white/5"
              }`}
              style={active ? { background: "var(--color-od-blue)" } : {}}
            >
              <Icon size={16} />
              {label}
            </Link>
          );
        })}
        <div className="text-white/30 text-xs font-semibold uppercase tracking-widest px-2 pb-2 pt-4">
          Documentation
        </div>
        {DOC_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                active
                  ? "text-white font-medium"
                  : "text-white/50 hover:text-white/80 hover:bg-white/5"
              }`}
              style={active ? { background: "var(--color-od-blue)" } : {}}
            >
              <Icon size={16} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-4 border-t border-white/10">
        <div className="text-white/25 text-xs">Opendoor · FY2025 Demo</div>
      </div>
    </aside>
  );
}
