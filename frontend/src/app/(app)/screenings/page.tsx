import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ScreeningsList } from "@/components/screening/screenings-list";
import { buttonClasses } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Screenings" };

export default function ScreeningsPage() {
  return (
    <>
      <PageHeader
        eyebrow="History"
        title="Screenings"
        description="Every screening you've run, saved on this device."
        actions={
          <Link href="/screenings/new" className={buttonClasses()}>
            <Plus className="size-4" /> New screening
          </Link>
        }
      />
      <Suspense fallback={<div className="skeleton h-64 rounded-2xl" />}>
        <ScreeningsList />
      </Suspense>
    </>
  );
}
