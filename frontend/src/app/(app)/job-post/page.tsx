import type { Metadata } from "next";
import { JobPostForm } from "@/components/job-post/job-post-form";
import { PageHeader } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Job Post" };

export default function JobPostPage() {
  return (
    <>
      <PageHeader
        eyebrow="Job posting"
        title="Turn a job description into a post"
        description="Get an advert you can paste straight into a job board, a short version for social posts, and which of LinkedIn, Naukri, Indeed and Wellfound suits this role."
      />
      <JobPostForm />
    </>
  );
}
