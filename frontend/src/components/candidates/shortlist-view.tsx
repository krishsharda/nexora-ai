"use client";

import { Download, Star } from "lucide-react";
import Link from "next/link";
import { use } from "react";
import { browser } from "react-dom";
import { toast } from "sonner";
import { Button, buttonClasses } from "@/components/ui/button";
import { Card, Chip, EmptyState, PageHeader, RecommendationBadge, ScoreRing } from "@/components/ui/primitives";
import { candidatesToCsv, downloadCsv } from "@/lib/csv";
import { screeningActions, useScreenings } from "@/lib/store";
import { CandidateAvatar } from "./candidate-avatar";

export function ShortlistView() {
  use(browser("The shortlist is saved in this browser's localStorage."));
  const screenings = useScreenings();
  const groups = screenings
    .map((s) => ({ screening: s, candidates: s.candidates.filter((c) => s.shortlisted.includes(c.id)) }))
    .filter((g) => g.candidates.length);
  const total = groups.reduce((n, g) => n + g.candidates.length, 0);

  function exportAll() {
    const csv = groups
      .map((g) => candidatesToCsv(g.candidates, new Set(g.screening.shortlisted), g.screening.job.job_title))
      .map((block, i) => (i === 0 ? block : block.split("\r\n").slice(1).join("\r\n")))
      .join("\r\n");
    downloadCsv("nexora-shortlist.csv", csv);
    toast.success(`Exported ${total} shortlisted candidate${total === 1 ? "" : "s"}`);
  }

  return (
    <>
      <PageHeader
        eyebrow="Decisions"
        title="Shortlist"
        description="Candidates you've starred across all screenings."
        actions={
          total > 0 && (
            <Button variant="secondary" onClick={exportAll}>
              <Download className="size-4" /> Export shortlist
            </Button>
          )
        }
      />
      {!total ? (
        <EmptyState
          icon={Star}
          title="Your shortlist is empty"
          description="Open a screening and click the star next to a candidate to shortlist them."
          action={
            <Link href="/screenings" className={buttonClasses({ variant: "secondary" })}>
              Go to screenings
            </Link>
          }
        />
      ) : (
        <div className="space-y-8">
          {groups.map(({ screening, candidates }) => (
            <section key={screening.screening_id} className="animate-fade-up">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-display text-base font-semibold text-navy-900">
                  {screening.job.job_title} <span className="text-sm font-normal text-slate-400">· {candidates.length}</span>
                </h2>
                <Link href={`/screenings/${screening.screening_id}`} className="text-sm font-medium text-violet-600 hover:underline">
                  Open screening
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {candidates.map((c) => (
                  <Card key={c.id} className="flex flex-col p-5">
                    <div className="flex items-start gap-3">
                      <CandidateAvatar name={c.name} seed={c.id} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-navy-900">{c.name}</p>
                        <p className="truncate text-xs text-slate-500">{c.current_title}</p>
                      </div>
                      <ScoreRing score={c.match_score} size={44} stroke={4} />
                    </div>
                    <RecommendationBadge value={c.recommendation} className="mt-3 self-start" />
                    <p className="mt-3 line-clamp-3 text-sm text-slate-600">{c.reasoning}</p>
                    <div className="mt-3 flex flex-wrap gap-1">
                      {c.matched_skills.slice(0, 4).map((s) => (
                        <Chip key={s} tone="violet">
                          {s}
                        </Chip>
                      ))}
                    </div>
                    <div className="mt-auto flex gap-2 pt-4">
                      <Link
                        href={`/screenings/${screening.screening_id}?candidate=${c.id}`}
                        className={buttonClasses({ variant: "secondary", size: "sm" }, "flex-1")}
                      >
                        View profile
                      </Link>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          screeningActions.toggleShortlist(screening.screening_id, c.id);
                          toast(`${c.name} removed from shortlist`);
                        }}
                      >
                        Remove
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
