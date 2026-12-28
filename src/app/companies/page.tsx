import type { Metadata } from "next";
import Link from "next/link";
import { companies } from "@/lib/company-data";
import { resumeForLead } from "@/lib/leads";

export const metadata: Metadata = { title: "Companies | Hire Pazy" };

const date = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });

export default async function CompaniesPage() {
  const { leads, real } = await companies();
  return (
    <main className="page">
      <div className="intro">
        <h1>Companies hiring for vendor bill work</h1>
        <p>{leads.length} companies, newest post first. Open one to see Pazy&apos;s resume for it.</p>
      </div>
      {!real && <p className="note">Sample data. These companies are made up. The real list opens with a private link.</p>}
      <table className="duties companies">
        <thead>
          <tr>
            <th scope="col">Company</th>
            <th scope="col">Hiring for</th>
            <th scope="col">Pazy can do</th>
            <th scope="col">Posted</th>
          </tr>
        </thead>
        <tbody>
          {leads.map((lead) => {
            const { match } = resumeForLead(lead);
            return (
              <tr key={lead.id}>
                <td>
                  <Link href={`/companies/${lead.id}`}>{lead.company}</Link>
                  <span className="under">{lead.city}</span>
                </td>
                <td>
                  {lead.role}
                  {real && <span className="under">{lead.source === "hand" ? "Checked by hand" : "Found by the job finder"}</span>}
                </td>
                <td>
                  <b>{match.score}%</b>
                  <span className="under">
                    {match.counts.yes} yes, {match.counts.partly} partly, {match.counts.no} no
                  </span>
                </td>
                <td>{lead.posted ? date.format(new Date(lead.posted)) : "Not known"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </main>
  );
}
