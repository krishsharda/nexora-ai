"use client";

import { Megaphone, Wand2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, ErrorMessage, FIELD } from "@/components/ui/primitives";
import { ApiError, generateJobPost } from "@/lib/api";
import { MAX_JD, MIN_JD, sampleJobDescription } from "@/lib/job-description";
import type { JobPost, Tone } from "@/lib/types";
import { cn } from "@/lib/utils";
import { JobPostResult } from "./job-post-result";

const TONES: { value: Tone; label: string }[] = [
  { value: "professional", label: "Professional" },
  { value: "friendly", label: "Friendly" },
  { value: "startup", label: "Startup" },
];

export function JobPostForm() {
  const [jd, setJd] = useState("");
  const [company, setCompany] = useState("");
  const [tone, setTone] = useState<Tone>("professional");
  const [post, setPost] = useState<JobPost | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const tooShort = jd.trim().length < MIN_JD;

  async function loadSample() {
    try {
      setJd(await sampleJobDescription());
      setCompany("Nimbus Labs");
    } catch {
      toast.error("Could not load the sample job description");
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (tooShort || loading) return;
    setLoading(true);
    setError(null);
    try {
      setPost(await generateJobPost({ job_description: jd.trim(), company_name: company.trim(), tone }));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <form onSubmit={submit}>
        <Card className="animate-fade-up p-6">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-navy-900">Job description</h2>
              <p className="mt-0.5 text-sm text-slate-500">Paste your internal JD, even rough notes. Nothing gets added that isn&apos;t in it.</p>
            </div>
            <Button variant="ghost" size="sm" onClick={loadSample} disabled={loading}>
              <Wand2 className="size-3.5" /> Use sample
            </Button>
          </div>
          <textarea
            value={jd}
            onChange={(e) => setJd(e.target.value.slice(0, MAX_JD))}
            disabled={loading}
            aria-label="Job description"
            placeholder={"e.g. Backend engineer, Pune, 3+ years\n\nYou'll build our payments APIs in Python…"}
            className={cn(FIELD, "scroll-thin h-56 w-full resize-y p-4 leading-relaxed")}
          />

          <div className="mt-4 flex flex-wrap items-end gap-4">
            <label className="min-w-[200px] flex-1 text-sm">
              <span className="mb-1.5 block font-medium text-slate-700">Company name (optional)</span>
              <input
                value={company}
                onChange={(e) => setCompany(e.target.value.slice(0, 100))}
                disabled={loading}
                placeholder="e.g. Nimbus Labs"
                className={cn(FIELD, "h-10 w-full px-3")}
              />
            </label>
            <div className="text-sm">
              <span className="mb-1.5 block font-medium text-slate-700" id="tone-label">
                Tone
              </span>
              <div role="radiogroup" aria-labelledby="tone-label" className="flex gap-1 rounded-xl bg-slate-100 p-1">
                {TONES.map((t) => (
                  <button
                    key={t.value}
                    type="button"
                    role="radio"
                    aria-checked={tone === t.value}
                    onClick={() => setTone(t.value)}
                    disabled={loading}
                    className={cn(
                      "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                      tone === t.value ? "bg-white text-navy-900 shadow-sm" : "text-slate-500 hover:text-slate-800",
                    )}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
            <Button type="submit" disabled={tooShort || loading} className="w-full sm:w-auto">
              <Megaphone className="size-4" />
              {loading ? "Writing…" : post ? "Write it again" : "Write job post"}
            </Button>
          </div>

          {jd.length > 0 && tooShort && <p className="mt-2 text-xs text-amber-600">Add at least {MIN_JD - jd.trim().length} more characters.</p>}
          {error && (
            <div className="mt-4">
              <ErrorMessage>{error}</ErrorMessage>
            </div>
          )}
        </Card>
      </form>

      {loading && (
        <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px]" aria-busy="true" aria-label="Writing the job post">
          <div className="skeleton h-96 rounded-2xl" />
          <div className="skeleton h-56 rounded-2xl" />
        </div>
      )}
      {!loading && post && <JobPostResult post={post} />}
    </>
  );
}
