"use client";

import { Award, FolderKanban, Star, Users } from "lucide-react";
import { use } from "react";
import { browser } from "react-dom";
import { Stat, StatGroup } from "@/components/ui/primitives";
import { useScreenings } from "@/lib/store";
import { average } from "@/lib/utils";

export function OverviewStats() {
  use(browser("Stats are computed from screenings saved in this browser."));
  const screenings = useScreenings();
  const candidates = screenings.flatMap((s) => s.candidates);
  const shortlisted = screenings.reduce((n, s) => n + s.shortlisted.length, 0);
  const topScores = screenings.map((s) => s.candidates[0]?.match_score).filter((n): n is number => n !== undefined);

  return (
    <StatGroup>
      <Stat icon={FolderKanban} label="Screenings run" value={screenings.length} hint="Saved on this device" />
      <Stat icon={Users} label="Resumes analysed" value={candidates.length} hint="Across all screenings" />
      <Stat icon={Award} label="Avg. top score" value={topScores.length ? average(topScores) : "–"} hint="Best match per screening" />
      <Stat icon={Star} label="Shortlisted" value={shortlisted} hint="Across all screenings" />
    </StatGroup>
  );
}
