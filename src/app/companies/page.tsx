import type { Metadata } from "next";
import Link from "next/link";
import { CompanyList, type Row } from "@/components/company-list";
import { EnginePanel } from "@/components/engine-panel";
import { Big, Tile } from "@/components/sheet";
import { companies, engineRuns } from "@/lib/company-data";
import { rankLeads } from "@/lib/rank";

export const metadata: Metadata = { title: "Companies | Hire Pazy" };

export default async function CompaniesPage() {
  const [{ leads, real, votes, fresh }, { last }] = await Promise.all([companies(), engineRuns()]);
  const ranked = rankLeads(leads);
  const average = Math.round(ranked.reduce((sum, item) => sum + item.resume.match.score, 0) / Math.max(ranked.length, 1));
  const send = [...votes.values()].filter(Boolean).length;

  // How many companies fall in each band of ten percent.
  const bands = Array.from({ length: 10 }, (_, band) => ranked.filter((item) => Math.min(9, Math.floor(item.resume.match.score / 10)) === band).length);
  const most = Math.max(...bands, 1);

  const rows: Row[] = ranked.map(({ lead, resume, why }) => ({
    id: lead.id,
    company: lead.company,
    role: lead.role,
    city: lead.city,
    why,
    score: resume.match.score,
    counts: resume.match.counts,
    source: lead.source,
    fresh: fresh.has(lead.id),
    send: votes.get(lead.id),
  }));

  return (
    <main className="page">
      <h1 className="page-title">Companies hiring for vendor bill work</h1>
      {real ? <EnginePanel last={last} /> : <p className="note">Sample data. These companies are made up. The real list opens with a private link.</p>}
      <div className="summary">
        <Tile colour="blue">
          <Big value={leads.length} label="companies, each with its own resume" />
        </Tile>
        <Tile colour="lime" className="with-chart">
          <Big value={`${average}%`} label="of the job, on average" />
          <ul className="bands" aria-label="Companies by match score">
            {bands.map((count, band) => (
              <li key={band} title={`${band * 10} to ${band === 9 ? 100 : band * 10 + 9}%: ${count} companies`} className={count === most ? "top" : ""}>
                <i style={{ height: `${(count / most) * 100}%` }} />
                <span className="sr-only">{`${band * 10}%: ${count}`}</span>
              </li>
            ))}
          </ul>
        </Tile>
        <Tile colour="mint">
          <Big value={votes.size > 0 ? `${send} of ${votes.size}` : "0"} label={votes.size > 0 ? "answers say: I would send this resume" : "answers so far to: would you send it?"} />
        </Tile>
      </div>
      <p className="hint">
        Best match first. Open a company to see its resume and a first message. <Link href="/missing">See what else they ask for</Link>
      </p>
      <CompanyList rows={rows} real={real} />
    </main>
  );
}
