"use client";

import { useEffect, useState } from "react";
import { getHealth } from "@/lib/api";
import { cn } from "@/lib/utils";

type Status = "checking" | "online" | "no-key" | "offline";

const LABELS: Record<Status, { label: string; hint: string; dot: string }> = {
  checking: { label: "Connecting…", hint: "", dot: "bg-slate-400 animate-pulse" },
  online: { label: "AI online", hint: "", dot: "bg-emerald-400" },
  "no-key": { label: "API key missing", hint: "Set OPENAI_API_KEY on the server", dot: "bg-amber-400" },
  offline: { label: "Backend offline", hint: "Try reloading the page", dot: "bg-rose-400" },
};

export function ApiStatus() {
  const [status, setStatus] = useState<Status>("checking");
  const [model, setModel] = useState("");

  useEffect(() => {
    const ctrl = new AbortController();
    getHealth(ctrl.signal)
      .then((h) => {
        setModel(h.model);
        setStatus(h.ai_configured ? "online" : "no-key");
      })
      .catch(() => {
        if (!ctrl.signal.aborted) setStatus("offline");
      });
    return () => ctrl.abort();
  }, []);

  const s = LABELS[status];
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
      <div className="flex items-center gap-2 text-xs font-medium text-slate-200">
        <span className={cn("size-2 rounded-full", s.dot)} />
        {s.label}
      </div>
      <p className="mt-1 truncate text-[11px] text-slate-500">{status === "online" ? model : s.hint}</p>
    </div>
  );
}
