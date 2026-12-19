import type { Metadata } from "next";
import { NewScreeningForm } from "@/components/screening/new-screening-form";
import { PageHeader } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "New Screening" };

export default function NewScreeningPage() {
  return (
    <>
      <PageHeader
        eyebrow="AI Screening"
        title="Screen candidates against a role"
        description="Paste the job description and upload the resumes. Each candidate is checked against the role's requirements, with quotes from their resume, and the list comes back ranked."
      />
      <NewScreeningForm />
    </>
  );
}
