import type { Metadata } from "next";
import Link from "next/link";
import { Big, Tile } from "@/components/sheet";
import { companies } from "@/lib/company-data";
import { rankLeads } from "@/lib/rank";
import type { Verdict } from "@/lib/types";
import { vote } from "./actions";

export const metadata: Metadata = { title: "Companies | Hire Pazy" };

const VERDICTS: Verdict[] = ["yes", "partly", "no"];

export default async function CompaniesPage() {
  const { leads, real, votes } = await companies();
  const ranked = rankLeads(leads);
  const average = Math.round(ranked.reduce((sum, item) => sum + item.resume.match.score, 0) / Math.max(ranked.length, 1));
  const good = [...votes.values()].filter(Boolean).length;

  // How many companies fall in each band of ten percent.
  const bands = Array.from({ length: 10 }, (_, band) => ranked.filter((item) => Math.min(9, Math.floor(item.resume.match.score / 10)) === band).length);
  const most = Math.max(...bands, 1);

  return (
    <main className="page">
      <h1 className="page-title">Companies hiring for vendor bill work</h1>
      {!real && <p className="note">Sample data. These companies are made up. The real list opens with a private link.</p>}
      <div className="summary">
        <Tile colour="blue">
          <Big value={leads.length} label="companies, best match first" />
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
          {votes.size > 0 ? <Big value={`${good} of ${votes.size}`} label="rated companies are good leads" /> : <Big value="0" label="companies rated so far" />}
        </Tile>
      </div>
      <p className="hint">
        The order uses the match score and the reasons under each name. <Link href="/missing">See what else these companies ask for</Link>
      </p>
      <ol className="leads">
        {ranked.map(({ lead, resume, why }) => {
          const { counts, score, duties } = resume.match;
          const voted = votes.get(lead.id);
          return (
            <li key={lead.id}>
              <div className="lead-name">
                <Link href={`/companies/${lead.id}`}>{lead.company}</Link>
                <span>{[lead.role, lead.city].filter(Boolean).join(", ")}</span>
                <small>{why.join(" · ")}</small>
              </div>
              <div className="lead-score">
                <strong>{score}%</strong>
                <div className="bar" role="img" aria-label={`${counts.yes} yes, ${counts.partly} partly, ${counts.no} no`}>
                  {VERDICTS.filter((verdict) => counts[verdict] > 0).map((verdict) => (
                    <i key={verdict} className={`fill-${verdict}`} style={{ flexGrow: counts[verdict] / duties.length }} />
                  ))}
                </div>
                <small>
                  {counts.yes} yes, {counts.partly} partly, {counts.no} no
                </small>
              </div>
              {real && (
                <form action={vote} className="votes">
                  <input type="hidden" name="id" value={lead.id} />
                  <button name="vote" value={voted === true ? "none" : "good"} aria-pressed={voted === true} aria-label={`Good lead: ${lead.company}`}>
                    Good lead
                  </button>
                  <button name="vote" value={voted === false ? "none" : "bad"} aria-pressed={voted === false} aria-label={`Bad lead: ${lead.company}`}>
                    Bad lead
                  </button>
                </form>
              )}
            </li>
          );
        })}
      </ol>
    </main>
  );
}
