"use client";

import { useState } from "react";
import { Map, BookOpen, Zap } from "lucide-react";
import BuildJourney from "@/components/BuildJourney";
import AdoptionGuide from "@/components/AdoptionGuide";

export default function Home() {
  const [tab, setTab] = useState<"journey" | "adoption">("journey");

  return (
    <div className="min-h-screen" style={{ background: "var(--color-od-bg-secondary)" }}>
      {/* Top bar */}
      <header
        className="sticky top-0 z-50 border-b"
        style={{ background: "rgba(255,255,255,0.95)", backdropFilter: "blur(8px)", borderColor: "var(--color-od-bg-tertiary)" }}
      >
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: "var(--color-od-blue)" }}
            >
              <Zap size={14} className="text-white" />
            </div>
            <span className="font-semibold text-sm" style={{ color: "var(--color-od-text-primary)" }}>
              FinOps AI
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: "var(--color-od-tag-blue)", color: "var(--color-od-blue)" }}>
              Portfolio Demo
            </span>
          </div>

          <nav className="flex gap-1">
            {[
              { key: "journey", label: "Build Journey", icon: Map },
              { key: "adoption", label: "Adoption Guide", icon: BookOpen },
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setTab(key as typeof tab)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                style={
                  tab === key
                    ? { background: "var(--color-od-blue)", color: "#fff" }
                    : { color: "var(--color-od-text-secondary)" }
                }
              >
                <Icon size={14} />
                {label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {tab === "journey" ? <BuildJourney /> : <AdoptionGuide />}
    </div>
  );
}
