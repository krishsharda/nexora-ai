import { Megaphone, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { OverviewStats } from "@/components/overview/overview-stats";
import { ScreeningsList } from "@/components/screening/screenings-list";
import { buttonClasses } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Overview" };

export default function OverviewPage() {
  return (
    <>
      <PageHeader
        title="Overview"
        description="Your screenings and shortlist, saved on this device."
        actions={
          <>
            <Link href="/job-post" className={buttonClasses({ variant: "secondary" })}>
              <Megaphone className="size-4" /> Write a job post
            </Link>
            <Link href="/screenings/new" className={buttonClasses()}>
              <Plus className="size-4" /> New screening
            </Link>
          </>
        }
      />
      <Suspense fallback={<div className="skeleton h-28 rounded-2xl" />}>
        <OverviewStats />
      </Suspense>
      <div className="mb-4 mt-8 flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold text-navy-900">Recent screenings</h2>
        <Link href="/screenings" className="text-sm font-medium text-violet-600 hover:underline">
          View all
        </Link>
      </div>
      <Suspense fallback={<div className="skeleton h-48 rounded-2xl" />}>
        <ScreeningsList limit={6} />
      </Suspense>
    </>
  );
}
