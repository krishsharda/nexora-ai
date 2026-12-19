import { ArrowRight, Play } from "lucide-react";
import Link from "next/link";
import { Crowd } from "@/components/home/crowd";
import { TypedRole } from "@/components/home/typed-role";
import { Logo } from "@/components/layout/sidebar";

const NAV = [
  { href: "/screenings/new", label: "Screen resumes" },
  { href: "/job-post", label: "Job posts" },
  { href: "/shortlist", label: "Shortlist" },
];

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-400";

export function HeroSection() {
  return (
    <section className="flex min-h-svh flex-col overflow-hidden bg-black text-white">
      <header className="mx-auto flex h-20 w-full max-w-6xl shrink-0 items-center justify-between px-5">
        <Logo />
        <nav className="hidden gap-8 text-sm text-slate-300 md:flex">
          {NAV.map(({ href, label }) => (
            <Link key={href} href={href} className={`rounded transition-colors hover:text-white ${FOCUS}`}>
              {label}
            </Link>
          ))}
        </nav>
        <Link
          href="/dashboard"
          className={`rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-navy-900 transition-colors hover:bg-violet-100 ${FOCUS}`}
        >
          Dashboard
        </Link>
      </header>

      <div className="relative z-10 animate-fade-up px-5 pt-8 text-center lg:pt-10">
        <h1 className="font-display text-[clamp(2.4rem,6vw,4.75rem)] font-extrabold leading-[1.02] tracking-tight">
          The next generation
          <br />
          <span className="relative inline-block">
            of recruitment.
            <svg viewBox="0 0 520 22" preserveAspectRatio="none" aria-hidden className="absolute -bottom-3 left-0 h-4 w-full overflow-visible sm:h-5">
              <path
                d="M6 14C120 4 300 3 514 12"
                pathLength="1"
                fill="none"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray="1"
                className="animate-draw stroke-violet-500"
              />
            </svg>
          </span>
        </h1>
        <p className="mx-auto mt-8 max-w-xl text-pretty leading-relaxed text-slate-300 sm:text-lg">
          Nexora reads every resume against your job description, ranks the candidates, and quotes the lines behind each score.
        </p>

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row sm:gap-4">
          <Link
            href="/screenings/new"
            className={`group relative inline-flex h-13 items-center justify-center gap-2.5 overflow-hidden rounded-xl bg-gradient-to-b from-violet-500 to-violet-700 px-8 font-semibold shadow-lg shadow-violet-900/60 ${FOCUS}`}
          >
            <span className="absolute inset-y-0 -left-3/5 w-2/5 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent motion-safe:animate-sweep" />
            Screen resumes
            <ArrowRight className="size-4.5 transition-transform group-hover:translate-x-1" />
          </Link>
          <a
            href="#how-it-works"
            className={`inline-flex h-13 items-center justify-center gap-2.5 rounded-xl border border-white/15 bg-white/5 px-7 font-semibold transition-colors hover:bg-white/10 ${FOCUS}`}
          >
            <Play className="size-4 fill-amber-400 text-amber-400" /> See how it works
          </a>
        </div>

        <Link
          href="/job-post"
          aria-label="Write a job post"
          className={`mx-auto mt-8 block max-w-xl rounded-2xl bg-gradient-to-r from-violet-500 via-indigo-500 to-violet-500 p-px text-left ${FOCUS}`}
        >
          <span className="flex items-center gap-3 rounded-[15px] bg-black p-2.5 pl-5">
            <span className="min-w-0 flex-1 overflow-hidden whitespace-nowrap text-sm text-slate-400 sm:text-base">
              I&apos;m hiring a <TypedRole />
            </span>
            <span className="inline-flex h-10 shrink-0 items-center gap-1 rounded-lg bg-white px-4 text-sm font-semibold text-navy-900">
              Write<span className="max-sm:hidden">the post</span> <ArrowRight className="size-4 max-sm:hidden" />
            </span>
          </span>
        </Link>
      </div>

      <Crowd className="mt-auto h-72 shrink-0 sm:h-80" />
    </section>
  );
}
