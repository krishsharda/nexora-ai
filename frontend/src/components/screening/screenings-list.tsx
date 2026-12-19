"use client";

import { BriefcaseBusiness, FolderKanban, Plus, Star, Users } from "lucide-react";
import Link from "next/link";
import { use } from "react";
import { browser } from "react-dom";
import { AnimatedCard } from "@/components/ui/animated-card";
import { buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/primitives";
import { useScreenings } from "@/lib/store";
import { cn, formatDate, scoreTone } from "@/lib/utils";

export function ScreeningsList({ limit }: { limit?: number }) {
  use(browser("Screenings are saved in this browser's localStorage."));
  const screenings = useScreenings();
  const shown = limit ? screenings.slice(0, limit) : screenings;

  if (!screenings.length) {
    return (
      <EmptyState
        icon={FolderKanban}
        title="No screenings yet"
        description="Upload a few resumes and a job description. Your ranked results will appear here."
        action={
          <Link href="/screenings/new" className={buttonClasses()}>
            <Plus className="size-4" /> Start a screening
          </Link>
        }
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
      {shown.map((s, i) => {
        const top = s.candidates[0];
        return (
          <div key={s.screening_id} className="animate-fade-up" style={{ animationDelay: `${i * 40}ms` }}>
            <AnimatedCard
              icon={
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-violet-50 text-violet-600">
                  <BriefcaseBusiness className="size-5" />
                </span>
              }
              label={formatDate(s.created_at)}
              title={s.job.job_title}
              highlight={
                top ? (
                  <>
                    Top match: {top.name}, <span className={cn("font-semibold", scoreTone(top.match_score).text)}>{top.match_score}</span>
                  </>
                ) : (
                  "No candidates ranked"
                )
              }
              tags={s.job.must_have_skills.slice(0, 4)}
              footer={
                <span className="flex flex-wrap gap-4">
                  <span className="flex items-center gap-1.5">
                    <Users className="size-3.5" /> {s.candidates.length} ranked
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Star className="size-3.5" /> {s.shortlisted.length} shortlisted
                  </span>
                  {s.failed.length > 0 && <span className="text-amber-700">{s.failed.length} skipped</span>}
                </span>
              }
              accent={top && scoreTone(top.match_score).border}
              href={`/screenings/${s.screening_id}`}
            />
          </div>
        );
      })}
    </div>
  );
}
