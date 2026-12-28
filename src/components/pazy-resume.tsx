import marked from "../../data/marked-duties.json";
import { columns } from "@/lib/areas";
import { matchDuty } from "@/lib/matcher";
import { pazy } from "@/lib/pazy";
import { certificates, experience, facts, reasons, tools, whiteGoldHours } from "@/lib/pazy-facts";
import type { Verdict } from "@/lib/types";
import { Big, ContactTile, Legend, Proof, ShareColumns, Sheet, Tile } from "./sheet";

// The verdicts here are the ones marked by reading, not the matcher's own answers.
const duties = marked.map((line) => ({ ...matchDuty(line.text, pazy), verdict: line.verdict as Verdict }));
const helped = duties.filter((duty) => duty.verdict !== "no").length;

/** Pazy's general resume: one A4 page, not written for any company. */
export function PazyResume() {
  return (
    <Sheet title="Pazy" side="Resume 2026">
      <div className="sheet-top">
        <Tile colour="dark" className="lead-tile">
          <p className="kicker">I want to work on your</p>
          <p className="headline">Vendor bills</p>
          <p className="under-headline">next to your team, not in place of it</p>
          <Legend />
          <ShareColumns data={columns(duties, 7)} />
          <p className="chart-note">
            {duties.length} duties from real job posts. I can do or help with {helped}.
          </p>
        </Tile>
        <div className="stack">
          <Tile colour="blue">
            <Big value={facts.credit.value} label={facts.credit.label} url={facts.credit.proof.url} />
          </Tile>
          <Tile colour="lime" className="with-chart">
            <Big value={facts.hours.value} label={facts.hours.label} url={facts.hours.proof.url} />
            <div className="before-after" role="img" aria-label={`About ${whiteGoldHours.before} hours a month before, about ${whiteGoldHours.after} after`}>
              <span style={{ height: "100%" }}>
                <b>{whiteGoldHours.before} h</b>
                <i>before</i>
              </span>
              <span className="after" style={{ height: `${(whiteGoldHours.after / whiteGoldHours.before) * 100}%` }}>
                <b>{whiteGoldHours.after} h</b>
                <i>after</i>
              </span>
            </div>
          </Tile>
          <div className="pair">
            <Tile colour="red">
              <Big value={facts.closing.value} label={facts.closing.label} url={facts.closing.proof.url} />
            </Tile>
            <Tile colour="mint">
              <Big value={facts.nps.value} label={facts.nps.label} url={facts.nps.proof.url} />
            </Tile>
          </div>
          <Tile colour="cream" className="with-chart">
            <Big value={pazy.skills.length} label="skills, each with proof" />
            <SkillGrid />
          </Tile>
        </div>
      </div>
      <div className="sheet-middle">
        <Tile colour="dark" className="list-tile">
          <h3>Work experience</h3>
          <dl>
            {experience.map((job) => (
              <div key={job.value}>
                <dt>{job.value}</dt>
                <dd>
                  <Proof url={job.proof.url}>{job.label}</Proof>
                </dd>
              </div>
            ))}
          </dl>
        </Tile>
        <Tile colour="coral" className="why-tile">
          <h3>Why hire me</h3>
          <ul>
            {reasons.map((reason) => (
              <li key={reason.value}>
                <b>{reason.value}</b>
                <Proof url={reason.proof.url}>{reason.label}</Proof>
              </li>
            ))}
          </ul>
        </Tile>
      </div>
      <div className="sheet-low">
        <Tile colour="mint" className="chips">
          <h3>Software I connect to</h3>
          <p>{tools.names.join(", ")}</p>
          <Proof url={tools.proof.url}>See the list</Proof>
        </Tile>
        <Tile colour="cream" className="chips">
          <h3>Certificates</h3>
          <p>{certificates.names.join(", ")}</p>
          <Proof url={certificates.proof.url}>See them</Proof>
        </Tile>
        <Tile colour="dark" className="chips">
          <h3>What I leave to a person</h3>
          <p>Bank reconciliation, month-end closing, tax returns, payroll and customer bills.</p>
        </Tile>
      </div>
      <ContactTile />
    </Sheet>
  );
}

/** One square for each skill (dark: does it, light: helps) and one empty square for each kind of work that stays with a person. */
function SkillGrid() {
  const full = pazy.skills.filter((skill) => skill.level === "yes").length;
  const part = pazy.skills.length - full;
  const squares = [...Array<string>(full).fill("full"), ...Array<string>(part).fill("part"), ...Array<string>(pazy.gaps.length).fill("none")];
  return (
    <div className="skill-grid" role="img" aria-label={`${full} skills I do, ${part} I help with, ${pazy.gaps.length} kinds of work I leave to a person`}>
      {squares.map((kind, index) => (
        <i key={index} className={`square-${kind}`} />
      ))}
    </div>
  );
}
