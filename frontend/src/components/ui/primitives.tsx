import { AlertCircle, type LucideIcon } from "lucide-react";
import type { Recommendation } from "@/lib/types";
import { cn, RECOMMENDATION_STYLES, scoreTone } from "@/lib/utils";

export const FIELD =
  "rounded-xl border border-slate-200 bg-slate-50/50 text-sm transition-colors placeholder:text-slate-400 focus-visible:border-violet-400 focus-visible:bg-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-100";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-2xl border border-slate-200/70 bg-white shadow-card", className)} {...props} />;
}

export function PageHeader({
  title,
  description,
  eyebrow,
  actions,
}: {
  title: string;
  description?: React.ReactNode;
  eyebrow?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="animate-fade-up">
        {eyebrow && <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-violet-600">{eyebrow}</p>}
        <h1 className="font-display text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm text-slate-500">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function RecommendationBadge({ value, className }: { value: Recommendation; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset whitespace-nowrap",
        RECOMMENDATION_STYLES[value],
        className,
      )}
    >
      {value}
    </span>
  );
}

export function Chip({
  children,
  tone = "slate",
  className,
}: {
  children: React.ReactNode;
  tone?: "slate" | "violet";
  className?: string;
}) {
  const tones = {
    slate: "bg-slate-100 text-slate-700",
    violet: "bg-violet-50 text-violet-700",
  };
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium", tones[tone], className)}>
      {children}
    </span>
  );
}

export function ScoreRing({ score, size = 48, stroke = 5, className }: { score: number; size?: number; stroke?: number; className?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const tone = scoreTone(score);
  return (
    <div className={cn("relative shrink-0", className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#eef0f6" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={tone.stroke}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - score / 100)}
          className="animate-ring"
          style={{ "--ring-c": c } as React.CSSProperties}
        />
      </svg>
      <span
        className={cn("absolute inset-0 grid place-items-center font-display font-bold", tone.text)}
        style={{ fontSize: Math.max(11, size * 0.3) }}
      >
        {score}
      </span>
    </div>
  );
}

export function ProgressBar({ value, className }: { value: number; className?: string }) {
  return (
    <div className={cn("h-1.5 w-full overflow-hidden rounded-full bg-slate-100", className)}>
      <div
        className={cn("h-full rounded-full transition-[width] duration-300 ease-out", scoreTone(value).bar)}
        style={{ width: `${value}%` }}
      />
    </div>
  );
}

export function StatGroup({ children }: { children: React.ReactNode }) {
  return <div className="grid animate-fade-up grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">{children}</div>;
}

export function Stat({ label, value, hint, icon: Icon }: { label: string; value: React.ReactNode; hint?: React.ReactNode; icon: LucideIcon }) {
  return (
    <Card className="p-4 sm:p-5">
      <p className="flex items-center justify-between gap-2 text-xs font-medium text-slate-500">
        {label}
        <Icon className="size-4 shrink-0 text-violet-500" />
      </p>
      <p className="mt-2 font-display text-2xl font-bold tabular-nums tracking-tight text-navy-900">{value}</p>
      {hint && <p className="mt-0.5 truncate text-xs text-slate-500">{hint}</p>}
    </Card>
  );
}

export function ErrorMessage({ children }: { children: React.ReactNode }) {
  return (
    <div role="alert" className="flex gap-2.5 rounded-xl bg-rose-50 p-3 text-sm text-rose-700 ring-1 ring-rose-100">
      <AlertCircle className="mt-0.5 size-4 shrink-0" />
      {children}
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("flex animate-fade-up flex-col items-center px-6 py-16 text-center", className)}>
      <span className="relative grid size-16 place-items-center rounded-2xl bg-gradient-to-br from-violet-50 to-indigo-50 text-violet-600 ring-1 ring-violet-100">
        <Icon className="size-7" />
      </span>
      <h3 className="mt-5 font-display text-lg font-semibold text-navy-900">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-slate-500">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </Card>
  );
}

export function PageSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading">
      <div className="space-y-2">
        <div className="skeleton h-4 w-24 rounded" />
        <div className="skeleton h-8 w-72 rounded-lg" />
      </div>
      <div className="skeleton h-24 rounded-2xl" />
      <div className="skeleton h-80 rounded-2xl" />
    </div>
  );
}
