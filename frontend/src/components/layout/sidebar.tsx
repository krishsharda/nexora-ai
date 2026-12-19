"use client";

import { BrainCircuit, FolderKanban, LayoutDashboard, Megaphone, ScanSearch, Star } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { useScreenings } from "@/lib/store";
import { cn } from "@/lib/utils";
import { ApiStatus } from "./api-status";

const NAV = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/job-post", label: "Job Post", icon: Megaphone },
  { href: "/screenings/new", label: "New Screening", icon: ScanSearch },
  { href: "/screenings", label: "Screenings", icon: FolderKanban },
  { href: "/shortlist", label: "Shortlist", icon: Star },
];

function isActive(href: string, pathname: string | null) {
  if (!pathname) return false;
  if (href === "/screenings") return pathname === "/screenings" || (pathname.startsWith("/screenings/") && pathname !== "/screenings/new");
  return pathname.startsWith(href);
}

function NavLinks({ pathname, counts, onNavigate }: { pathname: string | null; counts?: Record<string, number>; onNavigate?: () => void }) {
  return (
    <nav className="space-y-1">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = isActive(href, pathname);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={cn(
              "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-gradient-to-r from-violet-600/90 to-indigo-600/70 text-white shadow-lg shadow-violet-900/40"
                : "text-slate-400 hover:bg-white/5 hover:text-white",
            )}
          >
            <Icon className={cn("size-[18px] transition-colors", active ? "text-white" : "text-slate-500 group-hover:text-violet-300")} />
            {label}
            {!!counts?.[href] && (
              <span className={cn("ml-auto rounded-md px-1.5 py-0.5 text-xs tabular-nums", active ? "bg-white/20 text-white" : "bg-white/5 text-slate-400")}>
                {counts[href]}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

function ActiveNavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const screenings = useScreenings();
  const counts = {
    "/screenings": screenings.length,
    "/shortlist": screenings.reduce((n, s) => n + s.shortlisted.length, 0),
  };
  return <NavLinks pathname={usePathname()} counts={counts} onNavigate={onNavigate} />;
}

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg shadow-violet-900/50">
        <BrainCircuit className="size-5 text-white" />
      </span>
      <span className="font-display text-lg font-bold tracking-tight text-white">
        Nexora<span className="text-violet-400"> AI</span>
      </span>
    </Link>
  );
}

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-black px-4 py-6">
      <div className="relative px-2">
        <Logo />
      </div>
      <div className="relative mt-10 flex-1">
        <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Recruiting</p>
        <Suspense fallback={<NavLinks pathname={null} />}>
          <ActiveNavLinks onNavigate={onNavigate} />
        </Suspense>
      </div>
      <div className="relative">
        <ApiStatus />
      </div>
    </div>
  );
}
