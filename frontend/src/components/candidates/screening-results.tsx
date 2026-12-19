"use client";

import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  Download,
  FileX2,
  GitCompareArrows,
  Plus,
  Search,
  Star,
  Target,
  Trash2,
  TrendingUp,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { use, useState } from "react";
import { browser } from "react-dom";
import { toast } from "sonner";
import { Button, buttonClasses } from "@/components/ui/button";
import { Card, Chip, EmptyState, FIELD, PageHeader, Stat, StatGroup } from "@/components/ui/primitives";
import { candidatesToCsv, downloadCsv } from "@/lib/csv";
import { screeningActions, useScreening } from "@/lib/store";
import type { Candidate, Recommendation } from "@/lib/types";
import { average, cn, formatDate, slug } from "@/lib/utils";
import { CandidateDrawer } from "./candidate-drawer";
import { CandidateGrid } from "./candidate-grid";
import { CompareDialog } from "./compare-dialog";
import { ScoreChart } from "./score-chart";

const MAX_COMPARE = 3;
const FILTERS: ("All" | Recommendation)[] = ["All", "Strong Match", "Good Match", "Potential Match", "Weak Match"];
const SORTS = {
  score: { label: "Match score", fn: (a: Candidate, b: Candidate) => b.match_score - a.match_score },
  coverage: { label: "Must-have coverage", fn: (a: Candidate, b: Candidate) => b.must_have_coverage - a.must_have_coverage },
  experience: { label: "Experience", fn: (a: Candidate, b: Candidate) => b.total_years_experience - a.total_years_experience },
  name: { label: "Name", fn: (a: Candidate, b: Candidate) => a.name.localeCompare(b.name) },
};

export function ScreeningResults() {
  use(browser("Screenings are saved in this browser's localStorage."));
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const screening = useScreening(id);

  const [openId, setOpenId] = useState<string | null>(() => searchParams.get("candidate"));
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [comparing, setComparing] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [sort, setSort] = useState<keyof typeof SORTS>("score");
  const [onlyShortlisted, setOnlyShortlisted] = useState(false);

  if (!screening) {
    return (
      <EmptyState
        icon={FileX2}
        title="Screening not found"
        description="It may have been deleted, or it was created in a different browser. Screenings are stored locally on this device."
        action={
          <Link href="/screenings" className={buttonClasses({ variant: "secondary" })}>
            View all screenings
          </Link>
        }
      />
    );
  }

  const { job, candidates, failed } = screening;
  const shortlisted = new Set(screening.shortlisted);
  const q = query.trim().toLowerCase();
  const visible = candidates
    .filter((c) => filter === "All" || c.recommendation === filter)
    .filter((c) => !onlyShortlisted || shortlisted.has(c.id))
    .filter((c) => [c.name, c.current_title, ...c.skills].some((text) => text.toLowerCase().includes(q)))
    .sort(SORTS[sort].fn);
  const openCandidate = candidates.find((c) => c.id === openId);
  const strong = candidates.filter((c) => c.match_score >= 65).length;

  function toggleShortlist(candidateId: string) {
    const name = candidates.find((c) => c.id === candidateId)?.name ?? "Candidate";
    const wasOn = shortlisted.has(candidateId);
    screeningActions.toggleShortlist(screening!.screening_id, candidateId);
    toast.success(wasOn ? `${name} removed from shortlist` : `${name} added to shortlist`);
  }

  function toggleSelect(candidateId: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(candidateId)) next.delete(candidateId);
      else if (next.size < MAX_COMPARE) next.add(candidateId);
      return next;
    });
  }

  function exportCsv() {
    const rows = visible.length ? visible : candidates;
    downloadCsv(`nexora-${slug(job.job_title)}-${screening!.screening_id}.csv`, candidatesToCsv(rows, shortlisted));
    toast.success(`Exported ${rows.length} candidate${rows.length === 1 ? "" : "s"} to CSV`);
  }

  function remove() {
    if (!confirm(`Delete the "${job.job_title}" screening? This can't be undone.`)) return;
    screeningActions.remove(screening!.screening_id);
    toast.success("Screening deleted");
    router.push("/screenings");
  }

  return (
    <>
      <Link href="/screenings" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-violet-600">
        <ArrowLeft className="size-4" /> All screenings
      </Link>
      <PageHeader
        eyebrow={`Screening · ${formatDate(screening.created_at)}`}
        title={job.job_title}
        description={
          <>
            {job.seniority} level · {job.min_years_experience > 0 ? `${job.min_years_experience}+ years` : "No minimum experience"} ·{" "}
            {candidates.length} candidate{candidates.length === 1 ? "" : "s"} ranked by {screening.model_used}
          </>
        }
        actions={
          <>
            <Button variant="ghost" size="icon" onClick={remove} aria-label="Delete screening" title="Delete screening">
              <Trash2 className="size-4" />
            </Button>
            <Button variant="secondary" onClick={exportCsv} disabled={!candidates.length}>
              <Download className="size-4" /> Export CSV
            </Button>
            <Link href="/screenings/new" className={buttonClasses()}>
              <Plus className="size-4" /> New screening
            </Link>
          </>
        }
      />

      <StatGroup>
        <Stat icon={Users} label="Candidates ranked" value={candidates.length} hint={failed.length ? `${failed.length} file(s) skipped` : "All files processed"} />
        <Stat icon={TrendingUp} label="Good or strong" value={strong} hint="Score 65 or higher" />
        <Stat icon={BarChart3} label="Average score" value={average(candidates.map((c) => c.match_score))} hint={`Top score ${candidates[0]?.match_score ?? 0}`} />
        <Stat icon={Star} label="Shortlisted" value={shortlisted.size} hint="Saved on this device" />
      </StatGroup>

      {failed.length > 0 && (
        <Card className="mt-6 border-amber-200 bg-amber-50/50 p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-amber-800">
            <AlertTriangle className="size-4" /> {failed.length} file{failed.length === 1 ? "" : "s"} couldn&apos;t be processed
          </p>
          <ul className="mt-2 space-y-1 pl-6 text-sm text-amber-900/80">
            {failed.map((f) => (
              <li key={f.file_name}>
                <b className="font-medium">{f.file_name}</b>: {f.reason}
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Card className="p-6 lg:col-span-3">
          <h2 className="mb-4 flex items-center gap-2 font-display text-base font-semibold text-navy-900">
            <Target className="size-4 text-violet-600" /> What the AI is looking for
          </h2>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Must-have</p>
          <div className="mb-4 flex flex-wrap gap-1.5">
            {job.must_have_skills.map((s) => (
              <Chip key={s} tone="violet">
                {s}
              </Chip>
            ))}
          </div>
          {job.nice_to_have_skills.length > 0 && (
            <>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Nice-to-have</p>
              <div className="mb-4 flex flex-wrap gap-1.5">
                {job.nice_to_have_skills.map((s) => (
                  <Chip key={s}>{s}</Chip>
                ))}
              </div>
            </>
          )}
          {job.responsibilities.length > 0 && (
            <>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Key responsibilities</p>
              <ul className="grid gap-1 text-sm text-slate-600 sm:grid-cols-2">
                {job.responsibilities.map((r) => (
                  <li key={r} className="flex gap-2">
                    <span className="mt-2 size-1 shrink-0 rounded-full bg-violet-400" />
                    {r}
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>
        <Card className="p-6 lg:col-span-2">
          <h2 className="mb-2 flex items-center gap-2 font-display text-base font-semibold text-navy-900">
            <BarChart3 className="size-4 text-violet-600" /> Score distribution
          </h2>
          {candidates.length ? (
            <ScoreChart candidates={candidates} onSelect={setOpenId} />
          ) : (
            <p className="py-10 text-center text-sm text-slate-400">No candidates to chart</p>
          )}
        </Card>
      </div>

      <Card className="mb-4 mt-6">
        <div className="flex flex-wrap items-center gap-2 p-4">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, title or skill…"
              className={cn(FIELD, "h-10 w-full pl-9 pr-3")}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="scroll-thin flex gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1">
              {FILTERS.map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={cn(
                    "whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors",
                    filter === f ? "bg-white text-navy-900 shadow-sm" : "text-slate-500 hover:text-slate-800",
                  )}
                >
                  {f === "All" ? "All" : f.replace(" Match", "")}
                </button>
              ))}
            </div>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as keyof typeof SORTS)}
              className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus-visible:border-violet-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-100"
              aria-label="Sort by"
            >
              {Object.entries(SORTS).map(([k, v]) => (
                <option key={k} value={k}>
                  Sort: {v.label}
                </option>
              ))}
            </select>
            <button
              onClick={() => setOnlyShortlisted((v) => !v)}
              aria-pressed={onlyShortlisted}
              className={cn(
                "flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-medium ring-1 ring-inset transition-colors",
                onlyShortlisted ? "bg-amber-50 text-amber-700 ring-amber-200" : "bg-white text-slate-600 ring-slate-200 hover:bg-slate-50",
              )}
            >
              <Star className={cn("size-3.5", onlyShortlisted && "fill-current")} /> Shortlisted
            </button>
          </div>
        </div>
      </Card>

      {visible.length ? (
        <CandidateGrid
          candidates={visible}
          shortlisted={shortlisted}
          selected={selected}
          onOpen={setOpenId}
          onToggleShortlist={toggleShortlist}
          onToggleSelect={toggleSelect}
          maxSelected={MAX_COMPARE}
        />
      ) : (
        <Card className="px-6 py-14 text-center">
          <p className="font-medium text-slate-700">{candidates.length ? "No candidates match these filters" : "No candidates were ranked"}</p>
          <p className="mt-1 text-sm text-slate-500">
            {candidates.length ? "Try clearing the search or choosing a different filter." : "Check the skipped files above."}
          </p>
        </Card>
      )}

      {selected.size > 0 && (
        <div className="sticky bottom-6 z-40 mt-4 flex justify-center">
          <div className="flex animate-fade-up items-center gap-3 rounded-2xl bg-navy-900 py-2 pl-5 pr-2 text-sm text-white shadow-pop">
            <span>
              <b>{selected.size}</b> selected
            </span>
            <button onClick={() => setSelected(new Set())} className="text-slate-400 hover:text-white">
              Clear
            </button>
            <Button size="sm" onClick={() => setComparing(true)} disabled={selected.size < 2}>
              <GitCompareArrows className="size-3.5" />
              {selected.size < 2 ? "Select 1 more" : "Compare"}
            </Button>
          </div>
        </div>
      )}

      {openCandidate && (
        <CandidateDrawer
          candidate={openCandidate}
          job={job}
          shortlisted={shortlisted.has(openCandidate.id)}
          onToggleShortlist={() => toggleShortlist(openCandidate.id)}
          onClose={() => setOpenId(null)}
        />
      )}
      {comparing && (
        <CompareDialog
          candidates={candidates.filter((c) => selected.has(c.id))}
          job={job}
          shortlisted={shortlisted}
          onToggleShortlist={toggleShortlist}
          onClose={() => setComparing(false)}
        />
      )}
    </>
  );
}
