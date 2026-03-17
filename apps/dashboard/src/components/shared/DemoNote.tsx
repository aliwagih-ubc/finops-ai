import { Info } from "lucide-react";

export default function DemoNote({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2 px-3 py-2 rounded-xl text-xs leading-relaxed"
      style={{ background: "var(--color-od-tag-blue)", color: "var(--color-od-blue)" }}
    >
      <Info size={13} className="mt-0.5 shrink-0" />
      <span>{children}</span>
    </div>
  );
}
