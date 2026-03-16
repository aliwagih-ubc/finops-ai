"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Send, FileText, Mail, ChevronRight } from "lucide-react";

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
  sources?: string[];
}

interface TriageResult {
  classification: string;
  confidence: number;
  summary: string;
  draft_response: string;
  policy_sources: string[];
}

const SAMPLE_QUESTIONS = [
  "What is the approval threshold for expenses over $5,000?",
  "How many days in advance must travel be booked?",
  "What documents are required for vendor onboarding?",
  "What are the Net 30 payment terms exceptions?",
];

const SAMPLE_EMAILS = [
  "Hi Finance team, I need to purchase software for $8,500. What approvals do I need?",
  "Hi, I submitted invoice INV-2891 three weeks ago. When will it be paid?",
  "We need to dispute the charge on our last statement — the amount is incorrect.",
];

function ClassificationBadge({ value }: { value: string }) {
  const map: Record<string, string> = {
    policy: "var(--color-finops-blue)",
    vendor: "var(--color-finops-amber)",
    escalation: "var(--color-finops-red)",
    other: "var(--color-finops-text-secondary)",
  };
  return (
    <span
      className="text-xs font-semibold capitalize px-2 py-0.5 rounded-full"
      style={{
        color: map[value] ?? "var(--color-finops-text-secondary)",
        background: (map[value] ?? "#666") + "18",
      }}
    >
      {value}
    </span>
  );
}

function PolicyChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = useCallback(async (question: string) => {
    if (!question.trim() || streaming) return;
    const q = question.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: q }]);
    setStreaming(true);

    let assistantText = "";
    let sources: string[] = [];
    setMessages((prev) => [...prev, { role: "assistant", text: "", sources: [] }]);

    try {
      const res = await fetch("/api/agents/policy/chat/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });
      if (!res.body) throw new Error("No stream");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const payload = line.slice(6).trim();
          if (payload === "[DONE]") continue;
          try {
            const data = JSON.parse(payload);
            if (data.text) {
              assistantText += data.text;
              setMessages((prev) => {
                const copy = [...prev];
                copy[copy.length - 1] = { role: "assistant", text: assistantText, sources };
                return copy;
              });
            }
            if (data.sources) {
              sources = data.sources;
              setMessages((prev) => {
                const copy = [...prev];
                copy[copy.length - 1] = { role: "assistant", text: assistantText, sources };
                return copy;
              });
            }
          } catch { /* skip malformed */ }
        }
      }
    } catch {
      setMessages((prev) => {
        const copy = [...prev];
        copy[copy.length - 1] = { role: "assistant", text: "Sorry, an error occurred. Is the Python server running?", sources: [] };
        return copy;
      });
    } finally {
      setStreaming(false);
    }
  }, [streaming]);

  return (
    <div className="flex flex-col h-full" style={{ minHeight: "500px" }}>
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4" style={{ maxHeight: "400px" }}>
        {messages.length === 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold" style={{ color: "var(--color-finops-text-secondary)" }}>
              Try asking:
            </p>
            {SAMPLE_QUESTIONS.map((q) => (
              <button
                key={q}
                onClick={() => send(q)}
                className="block w-full text-left text-xs px-3 py-2 rounded-lg border transition-colors hover:bg-blue-50"
                style={{ borderColor: "var(--color-finops-border)", color: "var(--color-finops-text-secondary)" }}
              >
                <ChevronRight size={10} className="inline mr-1" />{q}
              </button>
            ))}
          </div>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-xs rounded-xl px-4 py-3 text-sm ${msg.role === "user" ? "text-white" : ""}`}
              style={
                msg.role === "user"
                  ? { background: "var(--color-finops-blue)" }
                  : { background: "var(--color-finops-bg)", border: "1px solid var(--color-finops-border)", color: "var(--color-finops-text)" }
              }
            >
              {msg.text || (streaming && i === messages.length - 1 ? <span className="animate-pulse">…</span> : "")}
              {msg.sources && msg.sources.length > 0 && (
                <div className="mt-2 pt-2 border-t flex flex-wrap gap-1" style={{ borderColor: "var(--color-finops-border)" }}>
                  {[...new Map(msg.sources.map((s) => [s.source, s])).values()].map((s) => (
                    <span
                      key={s.source}
                      className="text-xs px-1.5 py-0.5 rounded flex items-center gap-1"
                      style={{ background: "var(--color-finops-border)", color: "var(--color-finops-text-secondary)" }}
                    >
                      <FileText size={9} />{s.source}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div
        className="border-t p-3 flex gap-2"
        style={{ borderColor: "var(--color-finops-border)" }}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send(input)}
          placeholder="Ask about finance policy…"
          className="flex-1 text-sm px-3 py-2 rounded-lg border outline-none focus:ring-1"
          style={{
            borderColor: "var(--color-finops-border)",
            background: "var(--color-finops-bg)",
            color: "var(--color-finops-text)",
          }}
        />
        <button
          onClick={() => send(input)}
          disabled={streaming || !input.trim()}
          className="p-2 rounded-lg text-white disabled:opacity-50 hover:opacity-90 transition-opacity"
          style={{ background: "var(--color-finops-blue)" }}
        >
          <Send size={15} />
        </button>
      </div>
    </div>
  );
}

function EmailTriage() {
  const [email, setEmail] = useState("");
  const [result, setResult] = useState<TriageResult | null>(null);
  const [loading, setLoading] = useState(false);

  const triage = useCallback(async (emailText: string) => {
    if (!emailText.trim()) return;
    setEmail(emailText);
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/agents/policy/triage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailText }),
      });
      if (res.ok) setResult(await res.json());
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <label className="text-xs font-semibold" style={{ color: "var(--color-finops-text-secondary)" }}>
          Inbound Email Body
        </label>
        <textarea
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          rows={4}
          placeholder="Paste email content here…"
          className="w-full text-sm px-3 py-2 rounded-lg border outline-none focus:ring-1 resize-none"
          style={{
            borderColor: "var(--color-finops-border)",
            background: "var(--color-finops-bg)",
            color: "var(--color-finops-text)",
          }}
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {SAMPLE_EMAILS.map((e) => (
          <button
            key={e}
            onClick={() => triage(e)}
            className="text-xs px-2.5 py-1.5 rounded-lg border transition-colors hover:bg-slate-50 text-left"
            style={{ borderColor: "var(--color-finops-border)", color: "var(--color-finops-text-secondary)" }}
          >
            {e.slice(0, 45)}…
          </button>
        ))}
      </div>

      <button
        onClick={() => triage(email)}
        disabled={loading || !email.trim()}
        className="w-full py-2 rounded-lg text-sm font-semibold text-white disabled:opacity-50 hover:opacity-90 transition-opacity"
        style={{ background: "var(--color-finops-blue)" }}
      >
        {loading ? "Triaging…" : "Triage Email"}
      </button>

      {result && (
        <div
          className="rounded-xl border p-4 space-y-3"
          style={{ background: "var(--color-finops-bg)", borderColor: "var(--color-finops-border)" }}
        >
          <div className="flex items-center justify-between">
            <ClassificationBadge value={result.classification} />
            <span className="text-xs font-mono" style={{ color: "var(--color-finops-text-secondary)" }}>
              {Math.round(result.confidence * 100)}% confidence
            </span>
          </div>
          <p className="text-sm" style={{ color: "var(--color-finops-text)" }}>{result.summary}</p>

          {result.draft_response && (
            <div
              className="rounded-lg p-3 border"
              style={{ background: "var(--color-finops-card)", borderColor: "var(--color-finops-border)" }}
            >
              <div className="text-xs font-semibold mb-1.5" style={{ color: "var(--color-finops-text-secondary)" }}>
                AI Draft Response
              </div>
              <p className="text-sm leading-relaxed" style={{ color: "var(--color-finops-text)" }}>
                {result.draft_response}
              </p>
              {result.policy_sources?.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {result.policy_sources.map((s) => (
                    <span
                      key={s}
                      className="text-xs px-1.5 py-0.5 rounded flex items-center gap-1"
                      style={{ background: "var(--color-finops-border)", color: "var(--color-finops-text-secondary)" }}
                    >
                      <FileText size={9} />{s}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function PolicyPage() {
  const [tab, setTab] = useState<"chat" | "triage">("chat");

  return (
    <div className="space-y-4">
      {/* Tab switcher */}
      <div
        className="inline-flex rounded-lg p-1 border"
        style={{ background: "var(--color-finops-card)", borderColor: "var(--color-finops-border)" }}
      >
        {(["chat", "triage"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium transition-colors capitalize"
            style={
              tab === t
                ? { background: "var(--color-finops-blue)", color: "#fff" }
                : { color: "var(--color-finops-text-secondary)" }
            }
          >
            {t === "chat" ? <FileText size={14} /> : <Mail size={14} />}
            {t === "chat" ? "Policy Q&A" : "Email Triage"}
          </button>
        ))}
      </div>

      {/* Panel */}
      <div
        className="rounded-xl border"
        style={{ background: "var(--color-finops-card)", borderColor: "var(--color-finops-border)" }}
      >
        <div className="p-4">
          {tab === "chat" ? <PolicyChat /> : <EmailTriage />}
        </div>
      </div>
    </div>
  );
}
