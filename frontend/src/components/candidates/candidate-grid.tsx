import { ScanText, Star } from "lucide-react";
import { Card, Chip, ProgressBar, RecommendationBadge, ScoreRing } from "@/components/ui/primitives";
import type { Candidate } from "@/lib/types";
import { cn } from "@/lib/utils";
import { CandidateAvatar } from "./candidate-avatar";

const SKILLS_SHOWN = 3;

interface Props {
  candidates: Candidate[];
  shortlisted: Set<string>;
  selected: Set<string>;
  onOpen: (id: string) => void;
  onToggleShortlist: (id: string) => void;
  onToggleSelect: (id: string) => void;
  maxSelected: number;
}

export function CandidateGrid({ candidates, shortlisted, selected, onOpen, onToggleShortlist, onToggleSelect, maxSelected }: Props) {
  return (
    <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
      {candidates.map((c, i) => {
        const isSelected = selected.has(c.id);
        const isShortlisted = shortlisted.has(c.id);
        const selectDisabled = !isSelected && selected.size >= maxSelected;
        const moreSkills = c.matched_skills.length - SKILLS_SHOWN;
        return (
          <li key={c.id} className="animate-fade-up" style={{ animationDelay: `${Math.min(i, 8) * 35}ms` }}>
            <Card
              className={cn(
                "group relative flex h-full flex-col p-5 transition-[border-color,box-shadow] hover:border-violet-300 hover:shadow-pop",
                isSelected && "border-violet-400 ring-1 ring-violet-400",
              )}
            >
              <div className="flex items-start gap-3">
                <CandidateAvatar name={c.name} seed={c.id} />
                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => onOpen(c.id)}
                    className="flex max-w-full items-center gap-1.5 text-left font-semibold text-navy-900 after:absolute after:inset-0 after:rounded-2xl group-hover:text-violet-700 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-violet-500"
                  >
                    <span className="truncate">{c.name}</span>
                    {c.extraction_method === "ocr" && <ScanText className="size-3.5 shrink-0 text-slate-400" aria-label="Scanned PDF" />}
                  </button>
                  <p className="truncate text-xs text-slate-500">
                    {c.current_title} · {c.total_years_experience} yrs
                  </p>
                </div>
                <ScoreRing score={c.match_score} size={52} />
              </div>

              <div className="mt-4 flex items-center gap-2 text-xs">
                <span className="font-semibold text-slate-500">#{c.rank}</span>
                <RecommendationBadge value={c.recommendation} />
              </div>

              <div className="mb-1.5 mt-4 flex justify-between text-xs">
                <span className="text-slate-500">Must-haves covered</span>
                <span className="font-semibold tabular-nums text-slate-700">{c.must_have_coverage}%</span>
              </div>
              <ProgressBar value={c.must_have_coverage} />

              <div className="mb-4 mt-4 flex flex-wrap gap-1.5">
                {c.matched_skills.slice(0, SKILLS_SHOWN).map((s) => (
                  <Chip key={s} tone="violet">
                    {s}
                  </Chip>
                ))}
                {moreSkills > 0 && <Chip>+{moreSkills}</Chip>}
                {!c.matched_skills.length && <span className="text-xs text-slate-500">No required skills found</span>}
              </div>

              <div className="relative z-10 mt-auto flex items-center justify-between border-t border-slate-100 pt-3">
                <label
                  className={cn("flex items-center gap-2 py-1 text-xs font-medium text-slate-600", selectDisabled ? "cursor-not-allowed opacity-50" : "cursor-pointer")}
                  title={selectDisabled ? `Compare up to ${maxSelected} candidates` : undefined}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    disabled={selectDisabled}
                    onChange={() => onToggleSelect(c.id)}
                    className="size-4 accent-violet-600"
                    aria-label={`Compare ${c.name}`}
                  />
                  Compare
                </label>
                <button
                  type="button"
                  onClick={() => onToggleShortlist(c.id)}
                  className={cn(
                    "flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-amber-50 focus-visible:outline-2 focus-visible:outline-violet-500",
                    isShortlisted ? "text-amber-700" : "text-slate-600",
                  )}
                  aria-pressed={isShortlisted}
                  aria-label={isShortlisted ? `Remove ${c.name} from shortlist` : `Shortlist ${c.name}`}
                >
                  <Star className={cn("size-4", isShortlisted && "fill-amber-400 text-amber-500")} />
                  {isShortlisted ? "Shortlisted" : "Shortlist"}
                </button>
              </div>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
