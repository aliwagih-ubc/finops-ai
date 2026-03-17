import { Check, Loader2 } from "lucide-react";

export interface Step {
  label: string;
  status: "pending" | "active" | "complete";
}

export default function PipelineSteps({ steps, vertical }: { steps: Step[]; vertical?: boolean }) {
  if (vertical) {
    return (
      <div className="flex flex-col gap-0">
        {steps.map((step, i) => (
          <div key={step.label} className="flex items-start gap-3">
            <div className="flex flex-col items-center">
              <div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-semibold shrink-0"
                style={
                  step.status === "complete"
                    ? { background: "var(--color-od-success)", color: "#fff" }
                    : step.status === "active"
                    ? { background: "var(--color-od-blue)", color: "#fff" }
                    : { background: "var(--color-od-bg-tertiary)", color: "var(--color-od-text-tertiary)" }
                }
              >
                {step.status === "complete" ? <Check size={12} /> :
                 step.status === "active" ? <Loader2 size={12} className="animate-spin" /> :
                 i + 1}
              </div>
              {i < steps.length - 1 && (
                <div className="w-px h-5" style={{
                  background: steps[i + 1].status !== "pending" ? "var(--color-od-blue)" : "var(--color-od-bg-tertiary)"
                }} />
              )}
            </div>
            <span className="text-xs font-medium pt-1"
              style={{
                color: step.status === "complete" ? "var(--color-od-success)" :
                       step.status === "active" ? "var(--color-od-blue)" :
                       "var(--color-od-text-tertiary)"
              }}
            >
              {step.label}
            </span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1 flex-wrap">
      {steps.map((step, i) => (
        <div key={step.label} className="flex items-center gap-1">
          {i > 0 && (
            <div className="w-6 h-px shrink-0" style={{
              background: step.status !== "pending" ? "var(--color-od-blue)" : "var(--color-od-bg-tertiary)"
            }} />
          )}
          <div className="flex items-center gap-1.5">
            <div className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-semibold shrink-0"
              style={
                step.status === "complete"
                  ? { background: "var(--color-od-success)", color: "#fff" }
                  : step.status === "active"
                  ? { background: "var(--color-od-blue)", color: "#fff" }
                  : { background: "var(--color-od-bg-tertiary)", color: "var(--color-od-text-tertiary)" }
              }
            >
              {step.status === "complete" ? <Check size={11} /> :
               step.status === "active" ? <Loader2 size={11} className="animate-spin" /> :
               i + 1}
            </div>
            <span className="text-xs font-medium"
              style={{
                color: step.status === "complete" ? "var(--color-od-success)" :
                       step.status === "active" ? "var(--color-od-blue)" :
                       "var(--color-od-text-tertiary)"
              }}
            >
              {step.label}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
