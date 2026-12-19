import type { Metadata } from "next";
import { Suspense } from "react";
import { ScreeningResults } from "@/components/candidates/screening-results";
import { PageSkeleton } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Screening Results" };

export default function ScreeningResultsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ScreeningResults />
    </Suspense>
  );
}
