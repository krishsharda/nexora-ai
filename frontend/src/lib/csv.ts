import type { Candidate } from "./types";
import { downloadFile } from "./utils";

type Row = Record<string, string | number>;

function cell(value: string | number): string {
  let s = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export function candidatesToCsv(candidates: Candidate[], shortlisted: Set<string>, jobTitle?: string): string {
  const rows: Row[] = candidates.map((c) => ({
    Rank: c.rank,
    Name: c.name,
    Email: c.email,
    "Current Title": c.current_title,
    ...(jobTitle ? { "Screened For": jobTitle } : {}),
    "Match Score": c.match_score,
    Recommendation: c.recommendation,
    "Must-have Coverage %": c.must_have_coverage,
    "Years Experience": c.total_years_experience,
    "Skills Score": c.breakdown.skills,
    "Experience Score": c.breakdown.experience,
    "Projects Score": c.breakdown.projects,
    "Years Fit Score": c.breakdown.years_fit,
    "Education Score": c.breakdown.education,
    "Matched Skills": c.matched_skills.join("; "),
    "Missing Skills": c.missing_skills.join("; "),
    Strengths: c.strengths.join(" | "),
    Concerns: c.concerns.join(" | "),
    Reasoning: c.reasoning,
    Shortlisted: shortlisted.has(c.id) ? "Yes" : "No",
    "Resume File": c.file_name,
  }));
  if (!rows.length) return "";
  const headers = Object.keys(rows[0]);
  return [headers.map(cell).join(","), ...rows.map((r) => headers.map((h) => cell(r[h])).join(","))].join("\r\n");
}

export function downloadCsv(filename: string, csv: string) {
  // Excel needs the BOM to read accented names properly
  downloadFile(filename, "\ufeff" + csv);
}
