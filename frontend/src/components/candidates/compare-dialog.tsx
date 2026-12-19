"use client";

import { GitCompareArrows, Star, X } from "lucide-react";
import { Legend, PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip } from "recharts";
import { RecommendationBadge, ScoreRing } from "@/components/ui/primitives";
import { SCORE_WEIGHTS, type Candidate, type JobRequirements, type SkillStatus } from "@/lib/types";
import { useModal } from "@/lib/use-modal";
import { cn } from "@/lib/utils";
import { CandidateAvatar } from "./candidate-avatar";
import { SkillStatusIcon } from "./skill-status";

const COLORS = ["#7c3aed", "#0ea5e9", "#f59e0b"];

interface Props {
  candidates: Candidate[];
  job: JobRequirements;
  shortlisted: Set<string>;
  onToggleShortlist: (id: string) => void;
  onClose: () => void;
}

export function CompareDialog({ candidates, job, shortlisted, onToggleShortlist, onClose }: Props) {
  useModal(onClose);

  const radarData = SCORE_WEIGHTS.map(({ key, label }) => ({
    metric: label.replace(" & certs", "").replace(" of experience", ""),
    ...Object.fromEntries(candidates.map((c) => [c.id, c.breakdown[key]])),
  }));

  const statusOf = (c: Candidate, skill: string): SkillStatus => c.evidence.find((e) => e.skill === skill)?.status ?? "missing";
  const cols = { gridTemplateColumns: `minmax(140px,1.1fr) repeat(${candidates.length}, minmax(150px,1fr))` };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-3 sm:p-6" role="dialog" aria-modal="true" aria-label="Compare candidates">
      <button type="button" tabIndex={-1} aria-label="Close comparison" className="absolute inset-0 animate-fade-in cursor-default bg-navy-950/50 backdrop-blur-sm" onClick={onClose} />
      <div className="scroll-thin relative max-h-full w-full max-w-5xl animate-fade-up overflow-y-auto rounded-2xl bg-white shadow-pop">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/90 px-6 py-4 backdrop-blur">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-navy-900">
            <GitCompareArrows className="size-5 text-violet-600" />
            Compare candidates
          </h2>
          <button onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Close">
            <X className="size-5" />
          </button>
        </div>

        <div className="scroll-thin overflow-x-auto">
          <div className="min-w-[620px] px-6 py-5">
            <div className="grid items-end gap-4" style={cols}>
              <div />
              {candidates.map((c, i) => (
                <div key={c.id} className="flex flex-col items-center gap-2 rounded-2xl border border-slate-100 p-4 text-center">
                  <div className="h-1 w-10 rounded-full" style={{ background: COLORS[i] }} />
                  <CandidateAvatar name={c.name} seed={c.id} />
                  <div>
                    <p className="font-semibold text-navy-900">{c.name}</p>
                    <p className="text-xs text-slate-500">{c.current_title}</p>
                  </div>
                  <ScoreRing score={c.match_score} size={64} stroke={6} />
                  <RecommendationBadge value={c.recommendation} />
                  <button
                    onClick={() => onToggleShortlist(c.id)}
                    className={cn(
                      "mt-1 flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium transition-colors",
                      shortlisted.has(c.id) ? "bg-amber-50 text-amber-700" : "text-slate-500 hover:bg-slate-100",
                    )}
                  >
                    <Star className={cn("size-3.5", shortlisted.has(c.id) && "fill-amber-400 text-amber-400")} />
                    {shortlisted.has(c.id) ? "Shortlisted" : "Shortlist"}
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-6 h-72 rounded-2xl bg-slate-50/60 p-2">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData} outerRadius="72%">
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis dataKey="metric" tick={{ fill: "#64748b", fontSize: 11 }} />
                  <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                  {candidates.map((c, i) => (
                    <Radar key={c.id} name={c.name} dataKey={c.id} stroke={COLORS[i]} fill={COLORS[i]} fillOpacity={0.12} strokeWidth={2} />
                  ))}
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-6 divide-y divide-slate-100 text-sm">
              {[
                { label: "Experience", render: (c: Candidate) => `${c.total_years_experience} yrs` },
                { label: "Must-have coverage", render: (c: Candidate) => `${c.must_have_coverage}%` },
                { label: "Missing skills", render: (c: Candidate) => c.missing_skills.join(", ") || "None" },
              ].map((row) => (
                <div key={row.label} className="grid gap-4 py-2.5" style={cols}>
                  <span className="text-slate-500">{row.label}</span>
                  {candidates.map((c) => (
                    <span key={c.id} className="text-center font-medium text-slate-800">
                      {row.render(c)}
                    </span>
                  ))}
                </div>
              ))}
            </div>

            <h3 className="mb-2 mt-6 text-xs font-semibold uppercase tracking-wider text-slate-500">Must-have skills</h3>
            <div className="divide-y divide-slate-100 rounded-2xl border border-slate-100 text-sm">
              {job.must_have_skills.map((skill) => (
                <div key={skill} className="grid items-center gap-4 px-4 py-2" style={cols}>
                  <span className="text-slate-700">{skill}</span>
                  {candidates.map((c) => (
                    <span key={c.id} className="flex justify-center">
                      <SkillStatusIcon status={statusOf(c, skill)} />
                    </span>
                  ))}
                </div>
              ))}
            </div>

            <div className="mt-6 grid gap-4" style={cols}>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Top strength &amp; concern</span>
              {candidates.map((c) => (
                <div key={c.id} className="space-y-2 text-xs">
                  <p className="rounded-lg bg-emerald-50/60 p-2.5 text-slate-700">{c.strengths[0] ?? "None noted"}</p>
                  <p className="rounded-lg bg-amber-50/60 p-2.5 text-slate-700">{c.concerns[0] ?? "None noted"}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
