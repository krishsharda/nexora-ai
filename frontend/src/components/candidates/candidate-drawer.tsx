"use client";

import {
  AlertTriangle,
  Award,
  BadgeCheck,
  Briefcase,
  CheckCircle2,
  FileText,
  FolderGit2,
  GraduationCap,
  Mail,
  Quote,
  ScanText,
  ShieldQuestion,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Chip, ProgressBar, RecommendationBadge, ScoreRing } from "@/components/ui/primitives";
import { SCORE_WEIGHTS, type Candidate, type JobRequirements } from "@/lib/types";
import { useModal } from "@/lib/use-modal";
import { cn } from "@/lib/utils";
import { CandidateAvatar } from "./candidate-avatar";
import { SkillStatusIcon } from "./skill-status";

interface Props {
  candidate: Candidate;
  job: JobRequirements;
  shortlisted: boolean;
  onToggleShortlist: () => void;
  onClose: () => void;
}

function Section({ icon: Icon, title, children }: { icon: typeof Briefcase; title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-slate-100 px-6 py-5">
      <h3 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
        <Icon className="size-4 text-violet-500" />
        {title}
      </h3>
      {children}
    </section>
  );
}

function List({ items }: { items: string[] }) {
  if (!items.length) return <p className="text-sm text-slate-400">None listed</p>;
  return (
    <ul className="space-y-1.5 text-sm text-slate-700">
      {items.map((t) => (
        <li key={t} className="flex gap-2">
          <span className="mt-2 size-1 shrink-0 rounded-full bg-slate-400" />
          {t}
        </li>
      ))}
    </ul>
  );
}

export function CandidateDrawer({ candidate: c, job, shortlisted, onToggleShortlist, onClose }: Props) {
  useModal(onClose);

  const mustHave = new Set(job.must_have_skills);

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={`${c.name} profile`}>
      <button type="button" tabIndex={-1} aria-label="Close profile" className="absolute inset-0 animate-fade-in cursor-default bg-navy-950/40 backdrop-blur-[2px]" onClick={onClose} />
      <aside className="scroll-thin absolute inset-y-0 right-0 flex w-full max-w-2xl animate-slide-in flex-col overflow-y-auto bg-white shadow-pop">
        <div className="sticky top-0 z-10 border-b border-slate-100 bg-white/90 px-6 py-4 backdrop-blur">
          <div className="flex items-start gap-4">
            <CandidateAvatar name={c.name} seed={c.id} size="lg" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-xl font-bold text-navy-900">{c.name}</h2>
                <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-500">#{c.rank}</span>
              </div>
              <p className="text-sm text-slate-600">
                {c.current_title} · {c.total_years_experience} yrs experience
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                {c.email && (
                  <a href={`mailto:${c.email}`} className="flex items-center gap-1 hover:text-violet-600">
                    <Mail className="size-3.5" />
                    {c.email}
                  </a>
                )}
                <span className="flex items-center gap-1">
                  {c.extraction_method === "ocr" ? <ScanText className="size-3.5" /> : <FileText className="size-3.5" />}
                  {c.file_name}
                  {c.extraction_method === "ocr" && <Chip className="ml-1 py-0">OCR</Chip>}
                </span>
              </div>
            </div>
            <button onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Close">
              <X className="size-5" />
            </button>
          </div>
          <div className="mt-4 flex gap-2">
            <Button variant={shortlisted ? "secondary" : "primary"} size="sm" onClick={onToggleShortlist}>
              <Star className={cn("size-3.5", shortlisted && "fill-amber-400 text-amber-400")} />
              {shortlisted ? "Shortlisted" : "Add to shortlist"}
            </Button>
          </div>
        </div>

        <div className="grid gap-6 px-6 py-6 sm:grid-cols-[auto_1fr]">
          <div className="flex flex-col items-center gap-2">
            <ScoreRing score={c.match_score} size={112} stroke={9} />
            <RecommendationBadge value={c.recommendation} />
          </div>
          <div className="space-y-3">
            {SCORE_WEIGHTS.map(({ key, label, weight }) => (
              <div key={key}>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="font-medium text-slate-600">
                    {label} <span className="text-slate-400">· {weight}%</span>
                  </span>
                  <span className="font-semibold text-slate-800">{c.breakdown[key]}</span>
                </div>
                <ProgressBar value={c.breakdown[key]} />
              </div>
            ))}
            <p className="pt-1 text-xs text-slate-400">
              Must-have coverage: <b className="text-slate-600">{c.must_have_coverage}%</b>
              {c.must_have_coverage < 40 && " · score capped at 59 because core requirements are missing"}
            </p>
          </div>
        </div>

        <div className="mx-6 mb-6 rounded-2xl bg-gradient-to-br from-violet-50 to-indigo-50/60 p-5 ring-1 ring-violet-100">
          <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-violet-700">
            <Sparkles className="size-4" /> Why this ranking
          </p>
          <p className="text-sm leading-relaxed text-slate-700">{c.reasoning}</p>
        </div>

        <div className="grid gap-4 px-6 pb-6 sm:grid-cols-2">
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-4">
            <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-emerald-800">
              <CheckCircle2 className="size-4" /> Strengths
            </p>
            <ul className="space-y-2 text-sm text-slate-700">
              {c.strengths.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-amber-100 bg-amber-50/40 p-4">
            <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-amber-800">
              <AlertTriangle className="size-4" /> Concerns
            </p>
            <ul className="space-y-2 text-sm text-slate-700">
              {c.concerns.length ? c.concerns.map((s) => <li key={s}>{s}</li>) : <li className="text-slate-400">No major concerns</li>}
            </ul>
          </div>
        </div>

        <Section icon={Quote} title="Evidence for each requirement">
          <ul className="space-y-3">
            {c.evidence.map((e) => (
              <li key={e.skill} className="flex gap-3">
                <SkillStatusIcon status={e.status} className="mt-0.5" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-slate-800">{e.skill}</span>
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                      {mustHave.has(e.skill) ? "Must-have" : "Nice-to-have"}
                    </span>
                  </div>
                  {e.status === "missing" ? (
                    <p className="text-xs text-slate-400">No evidence found in the resume</p>
                  ) : (
                    <>
                      <p className="mt-1 border-l-2 border-slate-200 pl-3 text-sm italic text-slate-600">&ldquo;{e.evidence}&rdquo;</p>
                      <p className={cn("mt-1 flex items-center gap-1 text-[11px] font-medium", e.verified ? "text-emerald-600" : "text-amber-600")}>
                        {e.verified ? <BadgeCheck className="size-3.5" /> : <ShieldQuestion className="size-3.5" />}
                        {e.verified ? "Quote verified in resume" : "Paraphrased, couldn't match exact text"}
                      </p>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </Section>

        <Section icon={Briefcase} title="Experience">
          <p className="text-sm leading-relaxed text-slate-700">{c.experience_summary}</p>
        </Section>
        <Section icon={FolderGit2} title="Projects">
          <List items={c.projects} />
        </Section>
        <div className="grid sm:grid-cols-2">
          <Section icon={GraduationCap} title="Education">
            <List items={c.education} />
          </Section>
          <Section icon={Award} title="Certifications">
            <List items={c.certifications} />
          </Section>
        </div>
        <Section icon={Sparkles} title="All skills">
          <div className="flex flex-wrap gap-1.5">
            {c.skills.map((s) => (
              <Chip key={s}>{s}</Chip>
            ))}
          </div>
        </Section>
      </aside>
    </div>
  );
}
