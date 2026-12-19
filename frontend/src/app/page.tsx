import { ArrowRight, ArrowUpRight, Megaphone, Quote, Scale, ScanSearch, Star, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { CandidateAvatar } from "@/components/candidates/candidate-avatar";
import { CandidateFan } from "@/components/home/candidate-fan";
import { PlatformLogo } from "@/components/job-post/platform-logo";
import { buttonClasses } from "@/components/ui/button";
import { HeroSection } from "@/components/ui/hero-section";
import { Card, ProgressBar } from "@/components/ui/primitives";

const DEMO = [
  { name: "Aarav Mehta", score: 93 },
  { name: "Kavya Reddy", score: 86 },
  { name: "Sneha Iyer", score: 71 },
];

const BOARDS = ["LinkedIn", "Naukri", "Indeed", "Wellfound"] as const;

const WEIGHTS = [
  { label: "Skills", value: 40, color: "bg-violet-600" },
  { label: "Experience", value: 20, color: "bg-indigo-500" },
  { label: "Projects", value: 20, color: "bg-sky-500" },
  { label: "Years", value: 10, color: "bg-emerald-500" },
  { label: "Education", value: 10, color: "bg-amber-500" },
];

function ToolCard({ href, icon: Icon, title, text, children }: { href: string; icon: LucideIcon; title: string; text: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="group flex animate-fade-up flex-col rounded-2xl border border-slate-200/70 bg-white p-5 shadow-card transition-[border-color,box-shadow] hover:border-violet-300 hover:shadow-pop focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 md:col-span-2"
    >
      <div className="mb-5 flex h-36 flex-col justify-center gap-2 rounded-xl bg-canvas p-4">{children}</div>
      <div className="flex items-center gap-2.5">
        <Icon className="size-5 text-violet-600" />
        <h2 className="font-display text-base font-semibold text-navy-900">{title}</h2>
        <ArrowUpRight className="ml-auto size-5 text-slate-400 transition-colors group-hover:text-violet-600" />
      </div>
      <p className="mt-1.5 text-sm text-slate-500">{text}</p>
    </Link>
  );
}

export default function HomePage() {
  return (
    <main>
      <HeroSection />
      <div id="how-it-works" className="mx-auto grid max-w-6xl scroll-mt-4 gap-4 p-4 md:grid-cols-6 md:p-6 lg:py-14">
        <ToolCard href="/screenings/new" icon={ScanSearch} title="Screen resumes" text="Up to 20 PDFs at a time. Scanned ones work too.">
          {DEMO.map((c) => (
            <div key={c.name} className="flex items-center gap-3 rounded-lg bg-white px-3 py-1.5 text-xs shadow-card">
              <span className="w-20 truncate font-medium text-slate-700">{c.name}</span>
              <ProgressBar value={c.score} className="flex-1" />
              <span className="font-semibold tabular-nums text-navy-900">{c.score}</span>
            </div>
          ))}
        </ToolCard>

        <ToolCard href="/job-post" icon={Megaphone} title="Write a job post" text="An advert to copy, and which job boards suit the role.">
          <div className="grid grid-cols-2 gap-2">
            {BOARDS.map((b) => (
              <span key={b} className="flex items-center gap-2 rounded-lg bg-white px-3 py-3 text-xs font-semibold text-slate-700 shadow-card">
                <PlatformLogo platform={b} size={20} />
                {b}
              </span>
            ))}
          </div>
        </ToolCard>

        <ToolCard href="/shortlist" icon={Star} title="Keep a shortlist" text="Star people as you go, then export them to CSV.">
          <div className="flex justify-center -space-x-3">
            {DEMO.map((c) => (
              <span key={c.name} className="rounded-full ring-4 ring-canvas">
                <CandidateAvatar name={c.name} seed={c.name.split(" ")[0]} size="lg" />
              </span>
            ))}
          </div>
        </ToolCard>

        <section className="relative grid items-center gap-8 overflow-hidden rounded-3xl bg-black p-6 text-white md:col-span-6 md:p-8 lg:grid-cols-2">
          <div>
            <h2 className="text-balance font-display text-2xl font-bold leading-tight tracking-tight sm:text-3xl">See why each person landed where they did</h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300 sm:text-base">
              These three come from the demo resumes. Click a card to bring it forward, or run the demo to see all six.
            </p>
            <Link href="/dashboard" className={buttonClasses({ size: "lg" }, "mt-6")}>
              Open Nexora AI <ArrowRight className="size-4" />
            </Link>
          </div>
          <CandidateFan />
        </section>

        <Card className="animate-fade-up p-6 md:col-span-6 lg:col-span-4">
          <h2 className="flex items-center gap-2.5 font-display text-base font-semibold text-navy-900">
            <Scale className="size-5 text-violet-600" /> What goes into a score
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-500">
            The AI rates each part, then a fixed formula adds them up. It&apos;s told to ignore name, gender and age.
          </p>
          <div aria-hidden className="mt-5 flex h-3 gap-1 overflow-hidden rounded-full">
            {WEIGHTS.map((w) => (
              <span key={w.label} className={w.color} style={{ width: `${w.value}%` }} />
            ))}
          </div>
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
            {WEIGHTS.map((w) => (
              <li key={w.label} className="flex items-center gap-2">
                <span className={`size-2.5 rounded-full ${w.color}`} />
                {w.label} <span className="font-semibold tabular-nums text-navy-900">{w.value}%</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="flex animate-fade-up flex-col p-6 md:col-span-6 lg:col-span-2">
          <h2 className="flex items-center gap-2.5 font-display text-base font-semibold text-navy-900">
            <Quote className="size-5 text-violet-600" /> Where a match comes from
          </h2>
          <figure className="mt-3 flex flex-1 flex-col justify-center rounded-xl bg-canvas p-4">
            <blockquote className="text-sm leading-relaxed text-slate-700">Developed FastAPI microservices for embeddings and chat</blockquote>
            <figcaption className="mt-2 text-xs text-slate-500">From Aarav&apos;s resume, for REST APIs</figcaption>
          </figure>
        </Card>
      </div>
    </main>
  );
}
