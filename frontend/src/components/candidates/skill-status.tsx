import { Check, CircleDashed, X } from "lucide-react";
import type { SkillStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const STYLES: Record<SkillStatus, { icon: typeof Check; cls: string; label: string }> = {
  strong: { icon: Check, cls: "bg-emerald-50 text-emerald-600 ring-emerald-200", label: "Strong evidence" },
  partial: { icon: CircleDashed, cls: "bg-amber-50 text-amber-600 ring-amber-200", label: "Partial evidence" },
  missing: { icon: X, cls: "bg-rose-50 text-rose-500 ring-rose-200", label: "Not found" },
};

export function SkillStatusIcon({ status, className }: { status: SkillStatus; className?: string }) {
  const s = STYLES[status] ?? STYLES.missing;
  return (
    <span title={s.label} className={cn("grid size-6 shrink-0 place-items-center rounded-full ring-1 ring-inset", s.cls, className)}>
      <s.icon className="size-3.5" strokeWidth={2.5} />
      <span className="sr-only">{s.label}</span>
    </span>
  );
}
