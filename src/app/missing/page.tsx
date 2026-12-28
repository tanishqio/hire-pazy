import type { Metadata } from "next";
import Link from "next/link";
import { Big, Tile } from "@/components/sheet";
import { companies } from "@/lib/company-data";
import { resumeForLead } from "@/lib/leads";
import { missingSkills } from "@/lib/rank";

export const metadata: Metadata = { title: "Missing skills | Hire Pazy" };

export default async function MissingPage() {
  const { leads, real } = await companies();
  const missing = missingSkills(leads.map(resumeForLead));
  const top = missing[0];
  return (
    <main className="page">
      <h1 className="page-title">Work Pazy does not list yet</h1>
      {!real && <p className="note">Sample data. These companies are made up. The real list opens with a private link.</p>}
      {top && (
        <div className="summary summary-one">
          <Tile colour="coral">
            <Big value={`${top.companies} of ${leads.length}`} label={`companies also ask for: ${top.name.toLowerCase()}`} />
          </Tile>
        </div>
      )}
      <p className="hint">How many of the {leads.length} job posts ask for work that is not on Pazy&apos;s public pages.</p>
      <ul className="missing">
        {missing.map((gap) => (
          <li key={gap.name}>
            <span>{gap.name}</span>
            <div>
              <i style={{ width: `calc((100% - 44px) * ${gap.companies / Math.max(top!.companies, 1)})` }} />
              <b>{gap.companies}</b>
            </div>
          </li>
        ))}
      </ul>
      <p className="hint">
        &quot;Not on the public pages&quot; does not mean Pazy is not building it. <Link href="/companies">Back to companies</Link>
      </p>
    </main>
  );
}
