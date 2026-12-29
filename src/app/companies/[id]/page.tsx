import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SendVote } from "@/components/company-list";
import { JobResume } from "@/components/job-resume";
import { MessageBox } from "@/components/message-box";
import { ResumePage } from "@/components/resume-page";
import { ResumeView } from "@/components/resume-view";
import { companies, company } from "@/lib/company-data";
import { resumeForLead } from "@/lib/leads";
import { firstMessage } from "@/lib/message";
import { rankLeads } from "@/lib/rank";

export const metadata: Metadata = { title: "Resume | Hire Pazy" };

const isWeb = (url: string | null): url is string => url !== null && /^https?:\/\//.test(url);

export default async function CompanyPage({ params }: { params: Promise<{ id: string }> }) {
  const lead = await company((await params).id);
  if (!lead) notFound();
  const resume = resumeForLead(lead);
  const { leads, real, votes } = await companies();
  const ranked = rankLeads(leads).map((item) => item.lead);
  const place = ranked.findIndex((item) => item.id === lead.id);
  const [before, after] = place < 0 ? [] : [ranked[place - 1], ranked[place + 1]];

  return (
    <main className="page">
      <div className="about-company no-print">
        <nav className="steps" aria-label="Companies">
          <Link href="/companies">All companies</Link>
          {place >= 0 && (
            <span>
              {place + 1} of {ranked.length}
            </span>
          )}
          {before && (
            <Link className="button" href={`/companies/${before.id}`} aria-label={`Resume before this one: ${before.company}`}>
              ← Back
            </Link>
          )}
          {after && (
            <Link className="button" href={`/companies/${after.id}`} aria-label={`Next resume: ${after.company}`}>
              Next resume →
            </Link>
          )}
        </nav>
        <h1>{lead.company}</h1>
        <p>{[lead.role, lead.city].filter(Boolean).join(", ")}</p>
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
        {real && lead.source !== "sample" && <SendVote id={lead.id} company={lead.company} send={votes.get(lead.id)} />}
      </div>
      {resume.best === "pazy" && <MessageBox message={firstMessage(resume)} />}
      <ResumeView colour={<JobResume resume={resume} />} plain={<ResumePage resume={resume} />} />
    </main>
  );
}
