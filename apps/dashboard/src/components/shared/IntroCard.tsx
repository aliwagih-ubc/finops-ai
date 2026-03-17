"use client";

import { useState, useEffect } from "react";
import { X, Lightbulb } from "lucide-react";
import DemoNote from "./DemoNote";

interface IntroCardProps {
  id: string;
  title: string;
  description: string;
  bullets: string[];
  demoNote: string;
}

export default function IntroCard({ id, title, description, bullets, demoNote }: IntroCardProps) {
  const storageKey = `finops-intro-dismissed-${id}`;
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    setDismissed(localStorage.getItem(storageKey) === "true");
  }, [storageKey]);

  if (dismissed) return null;

  return (
    <div className="rounded-2xl border p-5 space-y-3 mb-5"
      style={{ background: "var(--color-od-bg-primary)", borderColor: "var(--color-od-bg-tertiary)" }}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <Lightbulb size={16} style={{ color: "var(--color-od-blue)" }} />
          <h3 className="text-sm font-semibold tracking-tight" style={{ color: "var(--color-od-text-primary)" }}>
            {title}
          </h3>
        </div>
        <button
          onClick={() => { setDismissed(true); localStorage.setItem(storageKey, "true"); }}
          className="p-1 rounded-lg hover:bg-[#F3F2F0] transition-colors"
          style={{ color: "var(--color-od-text-tertiary)" }}
        >
          <X size={14} />
        </button>
      </div>
      <p className="text-sm leading-relaxed" style={{ color: "var(--color-od-text-secondary)" }}>
        {description}
      </p>
      <div className="space-y-1.5">
        <div className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--color-od-text-tertiary)" }}>
          What you'll see
        </div>
        <ul className="space-y-1">
          {bullets.map((b) => (
            <li key={b} className="flex items-start gap-2 text-xs leading-relaxed" style={{ color: "var(--color-od-text-secondary)" }}>
              <span style={{ color: "var(--color-od-blue)" }}>&#8226;</span>
              {b}
            </li>
          ))}
        </ul>
      </div>
      <DemoNote>{demoNote}</DemoNote>
    </div>
  );
}
