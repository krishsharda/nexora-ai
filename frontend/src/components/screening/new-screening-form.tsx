"use client";

import { FileStack, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, ErrorMessage, FIELD } from "@/components/ui/primitives";
import { ApiError, screenResumes } from "@/lib/api";
import { MAX_JD, MIN_JD, sampleJobDescription } from "@/lib/job-description";
import { screeningActions } from "@/lib/store";
import { cn } from "@/lib/utils";
import { AnalysisProgress } from "./analysis-progress";
import { FileDropzone } from "./file-dropzone";

const SAMPLE_FILES = [
  "aarav_mehta_ml_engineer.pdf",
  "priya_nair_data_scientist.pdf",
  "rohan_kapoor_frontend.pdf",
  "sneha_iyer_fresher_genai.pdf",
  "daniel_fernandes_backend.pdf",
  "kavya_reddy_mlops_scanned.pdf",
];

export function NewScreeningForm() {
  const router = useRouter();
  const [jd, setJd] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [running, setRunning] = useState(false);
  const [loadingSamples, setLoadingSamples] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const jdTooShort = jd.trim().length < MIN_JD;
  const canSubmit = !jdTooShort && files.length > 0 && !running;

  async function loadSamples() {
    setLoadingSamples(true);
    setError(null);
    try {
      const sampleFiles = await Promise.all(
        SAMPLE_FILES.map(async (name) => {
          const blob = await fetch(`/samples/${name}`).then((r) => r.blob());
          return new File([blob], name, { type: "application/pdf" });
        }),
      );
      setJd(await sampleJobDescription());
      setFiles(sampleFiles);
      toast.success("Loaded a job description and 6 demo resumes");
    } catch {
      toast.error("Could not load the sample files");
    } finally {
      setLoadingSamples(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setError(null);
    setRunning(true);
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    try {
      const result = await screenResumes(jd.trim(), files, ctrl.signal);
      screeningActions.add(result);
      const n = result.candidates.length;
      if (n) toast.success(`Ranked ${n} candidate${n === 1 ? "" : "s"} for ${result.job.job_title}`);
      if (result.failed.length) toast.warning(`${result.failed.length} file(s) could not be processed`);
      router.push(`/screenings/${result.screening_id}`);
    } catch (err) {
      if (ctrl.signal.aborted) {
        toast("Screening cancelled");
      } else {
        setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
      }
      setRunning(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-2">
      {running && <AnalysisProgress fileCount={files.length} onCancel={() => abortRef.current?.abort()} />}

      <Card className="animate-fade-up p-6">
        <div className="mb-4">
          <h2 className="font-display text-base font-semibold text-navy-900">1. Job description</h2>
          <p className="mt-0.5 text-sm text-slate-500">Paste the full JD. Nexora pulls out the must-haves, nice-to-haves and seniority.</p>
        </div>
        <textarea
          value={jd}
          onChange={(e) => setJd(e.target.value.slice(0, MAX_JD))}
          disabled={running}
          placeholder={"e.g. We're hiring a Mid-level AI/ML Engineer…\n\nResponsibilities\n- Build RAG pipelines…\n\nRequirements\n- 2+ years of Python…"}
          className={cn(FIELD, "scroll-thin h-[420px] w-full resize-none p-4 leading-relaxed")}
        />
        <div className="mt-2 flex justify-between text-xs">
          <span className={jd.length > 0 && jdTooShort ? "text-amber-600" : "text-slate-400"}>
            {jd.length > 0 && jdTooShort ? `Add at least ${MIN_JD - jd.trim().length} more characters` : "Tip: include responsibilities and requirements"}
          </span>
          <span className="text-slate-400">
            {jd.length.toLocaleString()} / {MAX_JD.toLocaleString()}
          </span>
        </div>
      </Card>

      <div className="flex flex-col gap-6">
        <Card className="animate-fade-up p-6 [animation-delay:60ms]">
          <div className="mb-4">
            <h2 className="font-display text-base font-semibold text-navy-900">2. Resumes</h2>
            <p className="mt-0.5 text-sm text-slate-500">Upload the candidates&apos; PDFs.</p>
          </div>
          <FileDropzone
            files={files}
            onChange={setFiles}
            onReject={(m) => toast.error(m)}
            onTryDemo={loadSamples}
            demoLoading={loadingSamples}
            disabled={running}
          />
        </Card>

        <Card className="animate-fade-up p-6 [animation-delay:120ms]">
          {error && (
            <div className="mb-4">
              <ErrorMessage>{error}</ErrorMessage>
            </div>
          )}
          <div className="mb-4 flex items-center gap-3 text-sm text-slate-600">
            <FileStack className="size-4 text-violet-500" />
            <span>
              <b className="text-navy-900">{files.length}</b> resume{files.length === 1 ? "" : "s"} ready ·{" "}
              {jdTooShort ? "JD missing" : "JD ready"}
            </span>
          </div>
          <Button type="submit" size="lg" className="w-full" disabled={!canSubmit}>
            <Sparkles className="size-4" />
            Screen & rank candidates
          </Button>
          <p className="mt-3 text-center text-xs text-slate-400">
            Candidates are judged on job-relevant evidence only. Names, gender, age and similar details are ignored.
          </p>
        </Card>
      </div>
    </form>
  );
}
