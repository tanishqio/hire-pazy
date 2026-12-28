import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JobResume } from "@/components/job-resume";
import { ResumePage } from "@/components/resume-page";
import { ResumeView } from "@/components/resume-view";
import { company } from "@/lib/company-data";
import { resumeForLead } from "@/lib/leads";

export const metadata: Metadata = { title: "Resume | Hire Pazy" };

const isWeb = (url: string | null): url is string => url !== null && /^https?:\/\//.test(url);

export default async function CompanyPage({ params }: { params: Promise<{ id: string }> }) {
  const lead = await company((await params).id);
  if (!lead) notFound();
  const resume = resumeForLead(lead);
  return (
    <main className="page">
      <div className="about-company no-print">
        <Link href="/companies">Back to companies</Link>
        <h1>{lead.company}</h1>
        <p>
          {lead.role}, {lead.city}
        </p>
        {lead.note && <p>{lead.note}</p>}
        {lead.size && (
          <p>
            Size: {lead.size} {isWeb(lead.sizeUrl) && <a href={lead.sizeUrl}>source</a>}
          </p>
        )}
        {isWeb(lead.jobUrl) && (
          <p>
            <a href={lead.jobUrl} target="_blank" rel="noreferrer">
              Open the job post
            </a>
          </p>
        )}
        {!lead.post && lead.source !== "sample" && <p className="note">The full post could not be saved, so this uses a short list of its duties.</p>}
      </div>
      <ResumeView colour={<JobResume resume={resume} />} plain={<ResumePage resume={resume} />} />
    </main>
  );
}
