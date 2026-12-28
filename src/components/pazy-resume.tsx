import marked from "../../data/marked-duties.json";
import { columns } from "@/lib/areas";
import { matchDuty } from "@/lib/matcher";
import { pazy } from "@/lib/pazy";
import { certificates, changes, facts, reasons, tools } from "@/lib/pazy-facts";
import { steps } from "@/lib/steps";
import type { Verdict } from "@/lib/types";
import { BillPath, Changes, DayBlocks, Dots, Ring } from "./charts";
import { Big, ContactTile, Legend, Proof, ShareColumns, Sheet, Tile } from "./sheet";

// The verdicts here are the ones marked by reading, not the matcher's own answers.
const duties = marked.map((line) => ({ ...matchDuty(line.text, pazy), verdict: line.verdict as Verdict }));
const helped = duties.filter((duty) => duty.verdict !== "no").length;

/** Pazy's general resume: one A4 page, not written for any company. */
export function PazyResume() {
  return (
    <Sheet title="Pazy">
      <div className="sheet-top">
        <Tile colour="dark" className="lead-tile">
          <p className="kicker">I want to work on your</p>
          <p className="headline">Vendor bills</p>
          <p className="under-headline">next to your team, not in place of it</p>
          <Legend />
          <ShareColumns data={columns(duties, 7)} />
          <p className="chart-note">
            I can do or help with <b>{helped}</b> of <b>{duties.length}</b> duties from real job posts.
          </p>
        </Tile>
        <div className="stack">
          <Tile colour="blue" className="with-chart">
            <Big value={facts.credit.value} label={facts.credit.label} url={facts.credit.proof.url} />
            <Dots count={200} note="1 dot = ₹1 crore" />
          </Tile>
          <Tile colour="lime" className="with-chart">
            <Big value={facts.typing.value} label={facts.typing.label} url={facts.typing.proof.url} />
            <DayBlocks from={3} to={4} />
          </Tile>
          <div className="pair">
            <Tile colour="red" className="with-chart">
              <Big value={facts.closing.value} label={facts.closing.label} url={facts.closing.proof.url} />
              <div className="mini-bars" aria-hidden="true">
                <i style={{ height: "100%" }} />
                <i style={{ height: "25%" }} />
              </div>
            </Tile>
            <Tile colour="mint" className="with-chart">
              <Big value={facts.nps.value} label="customer score, NPS" url={facts.nps.proof.url} />
              <Ring value={94} size="11mm" thick={19} label="94 of 100" />
            </Tile>
          </div>
          <Tile colour="cream" className="with-chart">
            <Big value={pazy.skills.length} label="skills, each with proof" />
            <SkillGrid />
          </Tile>
        </div>
      </div>
      <Tile colour="dark" className="path-tile">
        <h3>One bill, from start to end</h3>
        <ul className="legend">
          <li>
            <i className="fill-yes" />I do it
          </li>
          <li>
            <i className="fill-partly" />
            You decide
          </li>
        </ul>
        <BillPath steps={steps} />
      </Tile>
      <Tile colour="dark" className="changes-tile">
        <h3>Work experience</h3>
        <p className="chart-note">Before in grey, after in colour. &quot;Weeks&quot; is drawn as two weeks, and a day as 8 hours.</p>
        <Changes data={changes} />
      </Tile>
      <div className="sheet-low">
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
        <Tile colour="mint" className="pills">
          <h3>
            <Proof url={tools.proof.url}>Software I connect to</Proof>
          </h3>
          <ul>
            {tools.names.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </Tile>
        <Tile colour="cream" className="pills">
          <h3>
            <Proof url={certificates.proof.url}>Certificates</Proof>
          </h3>
          <ul>
            {certificates.names.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
          <p>
            <b>I leave to a person:</b> bank reconciliation, month-end closing, tax returns, payroll and customer bills.
          </p>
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
