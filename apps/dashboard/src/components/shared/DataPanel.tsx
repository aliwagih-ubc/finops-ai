"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Database } from "lucide-react";

interface DataPanelProps {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

export default function DataPanel({ title, defaultOpen = false, children }: DataPanelProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="rounded-2xl border"
      style={{ background: "var(--color-od-bg-primary)", borderColor: "var(--color-od-bg-tertiary)" }}
    >
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 text-xs font-semibold"
        style={{ color: "var(--color-od-text-secondary)" }}
      >
        <span className="flex items-center gap-2">
          <Database size={13} style={{ color: "var(--color-od-blue)" }} />
          {title}
        </span>
        {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>
      {open && (
        <div className="px-4 pb-4" style={{ borderTop: "1px solid var(--color-od-bg-tertiary)" }}>
          <div className="pt-3">{children}</div>
        </div>
      )}
    </div>
  );
}
