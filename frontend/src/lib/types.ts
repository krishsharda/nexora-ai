export type SkillStatus = "strong" | "partial" | "missing";
export type Recommendation = "Strong Match" | "Good Match" | "Potential Match" | "Weak Match";

export interface JobRequirements {
  job_title: string;
  seniority: string;
  min_years_experience: number;
  must_have_skills: string[];
  nice_to_have_skills: string[];
  responsibilities: string[];
  education_requirements: string[];
}

export interface ScoreBreakdown {
  skills: number;
  experience: number;
  years_fit: number;
  projects: number;
  education: number;
}

export interface EvidenceItem {
  skill: string;
  status: SkillStatus;
  evidence: string;
  verified: boolean;
}

export interface Candidate {
  id: string;
  file_name: string;
  rank: number;
  match_score: number;
  recommendation: Recommendation;
  breakdown: ScoreBreakdown;
  must_have_coverage: number;
  matched_skills: string[];
  missing_skills: string[];
  evidence: EvidenceItem[];
  extraction_method: "text" | "ocr";
  name: string;
  email: string;
  current_title: string;
  total_years_experience: number;
  skills: string[];
  education: string[];
  certifications: string[];
  projects: string[];
  experience_summary: string;
  strengths: string[];
  concerns: string[];
  reasoning: string;
}

export interface FailedFile {
  file_name: string;
  reason: string;
}

export interface ScreeningResponse {
  screening_id: string;
  created_at: string;
  model_used: string;
  job: JobRequirements;
  candidates: Candidate[];
  failed: FailedFile[];
}

export interface SavedScreening extends ScreeningResponse {
  shortlisted: string[];
}

export const SCORE_WEIGHTS: { key: keyof ScoreBreakdown; label: string; weight: number }[] = [
  { key: "skills", label: "Skills match", weight: 40 },
  { key: "experience", label: "Experience relevance", weight: 20 },
  { key: "projects", label: "Projects", weight: 20 },
  { key: "years_fit", label: "Years of experience", weight: 10 },
  { key: "education", label: "Education & certs", weight: 10 },
];

export type Tone = "professional" | "friendly" | "startup";
export type Fit = "high" | "medium" | "low";

export interface PlatformPick {
  platform: "LinkedIn" | "Naukri" | "Indeed" | "Wellfound";
  fit: Fit;
  reason: string;
  tip: string;
}

export interface JobPost {
  title: string;
  location: string;
  employment_type: string;
  intro: string;
  responsibilities: string[];
  requirements: string[];
  nice_to_have: string[];
  benefits: string[];
  how_to_apply: string;
  short_post: string;
  missing_details: string[];
  platforms: PlatformPick[];
  model_used: string;
}
