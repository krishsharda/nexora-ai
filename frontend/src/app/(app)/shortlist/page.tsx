import type { Metadata } from "next";
import { Suspense } from "react";
import { ShortlistView } from "@/components/candidates/shortlist-view";
import { PageSkeleton } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Shortlist" };

export default function ShortlistPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ShortlistView />
    </Suspense>
  );
}
