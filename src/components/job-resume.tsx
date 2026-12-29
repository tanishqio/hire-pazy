import { links } from "@/lib/applicant-facts";
import { columns } from "@/lib/areas";
import { facts, reasons, whiteGoldHours } from "@/lib/pazy-facts";
import { NO_TITLE } from "@/lib/reader";
import type { Resume } from "@/lib/resume";
import { steps, stepsAsked } from "@/lib/steps";
import type { Duty, Verdict } from "@/lib/types";
import { ApplicantResume } from "./applicant-resume";
import { BillPath, Ring, TwoBars } from "./charts";
import { Big, BlockColumns, ContactTile, Legend, Proof, Sheet, Tile } from "./sheet";
import { VerdictTag } from "./verdict";

const RANK: Record<Verdict, number> = { yes: 0, partly: 1, no: 2 };
const short = (text: string, most = 135) => (text.length <= most ? text : `${text.slice(0, most).replace(/\s+\S*$/, "")}...`);
/** A short name for a proof link. */
function page(address: string) {
  const { hostname, pathname } = new URL(address);
  if (pathname.includes("/pull/")) return "pull request";
  if (hostname === "github.com") return "GitHub";
  if (hostname === "drive.google.com") return "letter";
  if (pathname.includes("tax-credit")) return "tax credit";
  return pathname.replace(/\/$/, "").split("/").at(-1)?.replaceAll("-", " ") || "live site";
}

/** The one-line reason beside a duty. */
function reason(duty: Duty) {
  const parts: string[] = [];
  if (duty.skills[0]) parts.push(duty.skills[0].says);
  if (duty.gaps.length > 0) parts.push(`Stays with a person: ${duty.gaps.map((gap) => gap.name.toLowerCase()).join(", ")}.`);
  return parts.join(" ") || "Not on Pazy's public pages, so this stays with a person.";
}

/** About how tall one row is on paper, in millimetres. A roomy page uses bigger letters. */
function rowHeight(duty: Duty, roomy = false) {
  const [padding, line, bold, normal] = roomy ? [4.3, 4.1, 41, 45] : [3.1, 3.6, 47, 52];
  return padding + line * Math.max(Math.ceil(short(duty.text).length / bold), Math.ceil(reason(duty).length / normal));
}
const height = (duties: Duty[], roomy = false) => duties.reduce((sum, duty) => sum + rowHeight(duty, roomy), 0);

/** Room for duties in millimetres. The contact box always sits on the last page. */
const ROOM = { allPromises: 64, roomyPage: 80, pageWithPromise: 78, onlyPage: 93, firstPage: 120, nextPage: 208 };

/** Splits the duties over A4 pages. A short post fits on one page together with the contact box. */
export function intoPages(duties: Duty[]): Duty[][] {
  if (height(duties) <= ROOM.onlyPage) return [duties];
  const pages: Duty[][] = [[]];
  let room = ROOM.firstPage;
  for (const duty of duties) {
    if (rowHeight(duty) > room && pages.at(-1)!.length > 0) {
      pages.push([]);
      room = ROOM.nextPage;
    }
    pages.at(-1)!.push(duty);
    room -= rowHeight(duty);
  }
  // Too long for one page with the contact box, but not long enough for two: move the last rows over.
  if (pages.length === 1) pages.push(pages[0]!.splice(-3));
  return pages;
}

function DutyRows({ duties, full = false }: { duties: Duty[]; full?: boolean }) {
  return (
    <ul className="duty-rows">
      {duties.map((duty) => {
        const proof = duty.verdict === "no" ? undefined : duty.skills.find((skill) => skill.proof)?.proof;
        return (
          <li key={duty.text}>
            <VerdictTag verdict={duty.verdict} />
            <b title={duty.text}>{full ? duty.text : short(duty.text)}</b>
            <span>{reason(duty)}</span>
            <span className="row-proof">{proof ? <Proof url={proof.url}>{page(proof.url)}</Proof> : duty.verdict === "yes" && <a href={links.email}>ask me</a>}</span>
          </li>
        );
      })}
    </ul>
  );
}

/** Pazy's resume for one job post. */
export function JobResume({ resume }: { resume: Resume }) {
  if (resume.best !== "pazy") return <OtherResume resume={resume} />;
  const { post, match, tools } = resume;
  const duties = [...match.duties].sort((a, b) => RANK[a.verdict] - RANK[b.verdict]);
  const [first = [], ...rest] = intoPages(duties);
  const connected = tools.find((tool) => tool.listed);
  const side = post.company ? `Resume for ${short(post.company, 34)}` : undefined;
  const onePage = rest.length === 0;
  const asked = stepsAsked(match.duties);
  // A short post leaves room for bigger rows, and a very short one for all three reasons.
  const roomy = onePage && height(first, true) <= ROOM.roomyPage;
  const promises = roomy && height(first, true) <= ROOM.allPromises ? reasons : roomy || (onePage && height(first) <= ROOM.pageWithPromise) ? reasons.slice(0, 1) : [];

  return (
    <>
      <Sheet title="Pazy" side={side}>
        <div className="sheet-top sheet-top-job">
          <Tile colour="dark" className="lead-tile">
            <div className="match-top">
              <Ring value={match.score} size="33mm" label={`${match.score}% match with this job`}>
                <b>{match.score}%</b>
                match
              </Ring>
              <div>
                <p className="kicker">Applying for</p>
                <p className="job-title">{short(post.title, 60)}</p>
              </div>
            </div>
            <Legend counts={match.counts} />
            <BlockColumns data={columns(match.duties)} rows={2} />
            <p className="chart-note">Each block is one duty from your post.</p>
          </Tile>
          <div className="stack">
            <Tile colour="blue">
              <Big value={`${match.counts.yes} of ${match.duties.length}`} label="duties I can do from start to end" />
            </Tile>
            <Tile colour="lime">
              {connected ? <Big value={connected.name} label="your software, and I connect to it" /> : <Big value="7 tools" label="I connect to, like Tally and Zoho Books" />}
            </Tile>
            <div className="pair">
              <Tile colour="red">
                <Big value={match.counts.no} label="for your new hire" />
              </Tile>
              <Tile colour="mint">
                {match.counts.partly > 0 ? (
                  <Big value={match.counts.partly} label="we do together" />
                ) : (
                  <Big value={facts.nps.value} label={facts.nps.label} url={facts.nps.proof.url} />
                )}
              </Tile>
            </div>
            <Tile colour="cream" className="with-chart">
              <Big value={facts.hours.value} label={facts.hours.label} url={facts.hours.proof.url} />
              <TwoBars {...whiteGoldHours} unit="h" label={`About ${whiteGoldHours.before} hours a month before, about ${whiteGoldHours.after} after`} />
            </Tile>
          </div>
        </div>
        <Tile colour="dark" className="path-tile path-small">
          <h3>{asked.size > 1 ? `Your post asks for ${asked.size} of my 7 steps with a bill` : "My 7 steps with every bill"}</h3>
          <BillPath steps={steps} asked={asked.size > 1 ? asked : new Set(steps.map((step) => step.id))} />
        </Tile>
        <Tile colour="dark" className={`duties-tile ${onePage ? "fill" : ""} ${roomy ? "roomy" : ""}`}>
          <h3>Your post, line by line</h3>
          <DutyRows duties={first} />
          {!onePage && <p className="chart-note">More on the next page.</p>}
        </Tile>
        {promises.length > 0 && (
          <Tile colour="coral" className="promise">
            {promises.map((item) => (
              <p key={item.value}>
                <b>{item.value}.</b> <Proof url={item.proof.url}>{item.label}</Proof>
              </p>
            ))}
          </Tile>
        )}
        {onePage && <ContactTile />}
      </Sheet>
      {rest.map((some, index) => (
        <Sheet key={index} title="Pazy" side={side}>
          <Tile colour="dark" className="duties-tile">
            <h3>Your post, line by line</h3>
            <DutyRows duties={some} />
          </Tile>
          {index === rest.length - 1 && <ContactTile />}
        </Sheet>
      ))}
    </>
  );
}

/** The ending: this job is not for Pazy. */
function OtherResume({ resume }: { resume: Resume }) {
  const { post, match, best, other } = resume;
  if (best === "nobody" || !other) {
    return (
      <Sheet title="Pazy" side="Not this one">
        <Tile colour="dark" className="lead-tile">
          <p className="kicker">{short(post.title, 60)}</p>
          <p className="headline">{match.score}%</p>
          <p className="under-headline">This job is not vendor bill work. Please hire a person.</p>
        </Tile>
        <ContactTile />
      </Sheet>
    );
  }
  return <ApplicantResume title={post.title === NO_TITLE ? "this job" : post.title} pazy={match} match={other} rows={<DutyRows duties={other.duties} full />} />;
}
