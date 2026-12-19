"use client";

import { AlertTriangle, Download, FileText, Lightbulb, Send } from "lucide-react";
import { AnimatedCard } from "@/components/ui/animated-card";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { Card } from "@/components/ui/primitives";
import { advertText, SECTIONS, subtitle } from "@/lib/job-post-text";
import type { Fit, JobPost } from "@/lib/types";
import { cn, downloadFile, slug } from "@/lib/utils";
import { PLATFORMS, PlatformLogo } from "./platform-logo";

const FIT_LABEL: Record<Fit, { text: string; style: string }> = {
  high: { text: "Strong fit", style: "bg-emerald-50 text-emerald-700 ring-emerald-600/20" },
  medium: { text: "Worth trying", style: "bg-amber-50 text-amber-700 ring-amber-600/20" },
  low: { text: "Low priority", style: "bg-slate-100 text-slate-600 ring-slate-500/20" },
};

export function JobPostResult({ post }: { post: JobPost }) {
  const best = post.platforms[0]?.platform;

  return (
    <div className="mt-6 space-y-6">
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
        <Card className="animate-fade-up overflow-hidden">
          <div className="flex flex-wrap items-start gap-3 border-b border-slate-100 px-6 py-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-violet-50 text-violet-600">
              <FileText className="size-5" />
            </span>
            <div className="min-w-[12rem] flex-1">
              <h2 className="font-display text-lg font-semibold text-navy-900">{post.title}</h2>
              {subtitle(post) && <p className="text-sm text-slate-500">{subtitle(post)}</p>}
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={() => downloadFile(`${slug(post.title)}.txt`, advertText(post))}>
                <Download className="size-3.5" /> .txt
              </Button>
              <CopyButton text={advertText(post)} label="Copy advert" variant="primary" />
            </div>
          </div>

          <div className="space-y-5 px-6 py-5 text-sm leading-relaxed text-slate-700">
            <p>{post.intro}</p>
            {SECTIONS.map(({ key, title }) =>
              post[key].length ? (
                <section key={key}>
                  <h3 className="mb-1.5 font-semibold text-navy-900">{title}</h3>
                  <ul className="space-y-1">
                    {post[key].map((item) => (
                      <li key={item} className="flex gap-2">
                        <span className="mt-2 size-1.5 shrink-0 rounded-full bg-violet-400" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null,
            )}
            <section>
              <h3 className="mb-1.5 font-semibold text-navy-900">How to apply</h3>
              <p>{post.how_to_apply}</p>
            </section>
          </div>
          <p className="border-t border-slate-100 px-6 py-3 text-xs text-slate-400">Written by {post.model_used}. Read it through before you post it.</p>
        </Card>

        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-1 xl:content-start">
          {post.missing_details.length > 0 && (
            <Card className="animate-fade-up border-amber-200 bg-amber-50/50 p-5 [animation-delay:60ms]">
              <p className="flex items-center gap-2 text-sm font-semibold text-amber-800">
                <AlertTriangle className="size-4" /> Add before posting
              </p>
              <p className="mt-1 text-xs text-amber-900/70">The description doesn&apos;t say, and candidates will ask:</p>
              <ul className="mt-2 space-y-1 text-sm text-amber-900">
                {post.missing_details.map((m) => (
                  <li key={m}>- {m}</li>
                ))}
              </ul>
            </Card>
          )}

          <Card className="animate-fade-up p-5 [animation-delay:120ms]">
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="flex items-center gap-2 text-sm font-semibold text-navy-900">
                <Send className="size-4 text-violet-600" /> Short version
              </p>
              <CopyButton text={post.short_post} />
            </div>
            <p className="whitespace-pre-line rounded-xl bg-slate-50 p-3 text-sm leading-relaxed text-slate-700">{post.short_post}</p>
            <p className="mt-2 text-xs text-slate-400">For a LinkedIn update, a WhatsApp group or a college placement cell.</p>
          </Card>
        </div>
      </div>

      <section>
        <h2 className="mb-1 font-display text-lg font-semibold text-navy-900">Where to post it</h2>
        <p className="mb-6 text-sm text-slate-500">Rated for this role&apos;s location, level and type of company.</p>
        <div className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 2xl:grid-cols-4">
          {post.platforms.map((p, i) => (
            <div key={p.platform} className="animate-fade-up" style={{ animationDelay: `${i * 50}ms` }}>
              <AnimatedCard
                icon={
                  <span className="grid size-12 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white">
                    <PlatformLogo platform={p.platform} size={30} />
                  </span>
                }
                label={
                  <span className={cn("inline-block rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-inset", FIT_LABEL[p.fit].style)}>
                    {FIT_LABEL[p.fit].text}
                  </span>
                }
                title={p.platform}
                highlight={p.reason}
                footer={
                  <span className="flex gap-2 rounded-lg bg-slate-50 p-2.5 text-slate-600">
                    <Lightbulb className="mt-0.5 size-3.5 shrink-0 text-amber-500" />
                    {p.tip}
                  </span>
                }
                badge={p.platform === best ? "Start here" : undefined}
                accent={PLATFORMS[p.platform].border}
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
