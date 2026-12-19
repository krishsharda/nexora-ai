"use client";

import { BrainCircuit, Check, FileSearch, ListOrdered, Loader2, ScrollText } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

const STAGES = [
  { icon: ScrollText, label: "Understanding the job requirements", at: 0 },
  { icon: FileSearch, label: "Reading resumes (OCR for scanned PDFs)", at: 4 },
  { icon: BrainCircuit, label: "Evaluating each candidate with evidence", at: 8 },
  { icon: ListOrdered, label: "Scoring, verifying quotes & ranking", at: Infinity },
];

export function AnalysisProgress({ fileCount, onCancel }: { fileCount: number; onCancel: () => void }) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const t = setInterval(() => setElapsed(Math.floor((Date.now() - start) / 1000)), 500);
    return () => clearInterval(t);
  }, []);

  const current = STAGES.findLastIndex((s) => elapsed >= s.at);
  const estimate = Math.max(15, Math.ceil(fileCount / 3) * 12 + 6);

  return (
    <div className="fixed inset-0 z-50 grid animate-fade-in place-items-center bg-navy-950/50 p-4 backdrop-blur-sm">
      <Card className="w-full max-w-md animate-fade-up overflow-hidden p-0 shadow-pop">
        <div className="relative bg-navy-900 px-6 py-6 text-white">
          <div className="pointer-events-none absolute -right-10 -top-16 size-48 rounded-full bg-violet-600/30 blur-3xl" />
          <div className="relative flex items-center gap-4">
            <span className="relative grid size-12 place-items-center rounded-2xl bg-violet-600/20 ring-1 ring-violet-400/30">
              <BrainCircuit className="size-6 text-violet-300" />
              <span className="absolute inset-0 animate-ping rounded-2xl ring-2 ring-violet-400/30" />
            </span>
            <div>
              <p className="font-display text-lg font-semibold">Screening {fileCount} resume{fileCount === 1 ? "" : "s"}</p>
              <p className="text-sm text-slate-400">
                {elapsed}s elapsed · usually ~{estimate}s
              </p>
            </div>
          </div>
        </div>

        <ol className="space-y-1 px-6 py-5">
          {STAGES.map((s, i) => {
            const done = i < current;
            const active = i === current;
            return (
              <li key={s.label} className="flex items-center gap-3 py-1.5">
                <span
                  className={cn(
                    "grid size-7 place-items-center rounded-full transition-colors",
                    done && "bg-emerald-50 text-emerald-600",
                    active && "bg-violet-50 text-violet-600",
                    !done && !active && "bg-slate-50 text-slate-300",
                  )}
                >
                  {done ? <Check className="size-4" /> : active ? <Loader2 className="size-4 animate-spin" /> : <s.icon className="size-3.5" />}
                </span>
                <span className={cn("text-sm", active ? "font-medium text-navy-900" : done ? "text-slate-500" : "text-slate-400")}>
                  {s.label}
                </span>
              </li>
            );
          })}
        </ol>

        {elapsed > 45 && (
          <p className="mx-6 mb-4 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
            This is taking longer than usual. A free server can take up to a minute to wake up, and OpenAI sometimes slows requests down. It should finish soon.
          </p>
        )}

        <div className="flex justify-end border-t border-slate-100 px-6 py-3">
          <Button variant="ghost" size="sm" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </Card>
    </div>
  );
}
