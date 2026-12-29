import type { ReactNode } from "react";
import { type Internship, links, ministry, palanam, rare, skills, thisSite } from "@/lib/applicant-facts";
import type { Match } from "@/lib/types";
import { Changes, Dots, RareBars } from "./charts";
import { Big, BlockColumns, Legend, Proof, Sheet, Tile } from "./sheet";

const EMAIL = { text: "Email Tanishq", url: links.email };

function Work({ job, letter, children }: { job: Internship; letter?: string; children?: ReactNode }) {
  return (
    <Tile colour="dark" className="work-tile">
      <div className="work-head">
        <h3>{job.place}</h3>
        {letter && (
          <p className="work-letter">
            <Proof url={letter}>Letter from the Ministry</Proof>
          </p>
        )}
      </div>
      <p className="work-what">
        <b>
          {job.role}, {job.dates}.
        </b>{" "}
        {job.what}
      </p>
      <div className="work-body">
        {children}
        <Changes data={job.changes} />
      </div>
    </Tile>
  );
}

/** The one project that matters here: this site. */
function ThisSite() {
  return (
    <Tile colour="dark" className="this-site">
      <div className="work-head">
        <h3>I built Hire Pazy for this job</h3>
        <p className="work-letter">
          <Proof url={links.thisSite}>Read the code</Proof>
        </p>
      </div>
      <ol className="shipped">
        {thisSite.versions.map((version, index) => (
          <li key={version.name}>
            <strong>{index + 1}</strong>
            <p>
              <b>{version.name}</b>
              {version.what}
            </p>
          </li>
        ))}
      </ol>
      <Changes data={thisSite.changes} />
      <p className="chart-note">Numbers from 29 Dec 2026. The 83% is on duties I had already seen, so new posts can score lower.</p>
    </Tile>
  );
}

/** The ending: the job is not for Pazy, and this is who it is for. */
export function ApplicantResume({ title, pazy, match, rows }: { title: string; pazy: Match; match: Match; rows: ReactNode }) {
  return (
    <>
      <Sheet title="Pazy" side={`Applied for ${title}`} button={EMAIL}>
        <div className="sheet-top sheet-top-me">
          <Tile colour="dark" className="lead-tile">
            <p className="kicker">
              Pazy can do {pazy.counts.yes} of {pazy.duties.length} duties. The best match is
            </p>
            <p className="headline">Tanishq</p>
            <p className="under-headline">I built this site to apply for this job.</p>
            <Legend counts={match.counts} />
            <BlockColumns rows={1} data={match.duties.map((duty) => ({ name: duty.skills[0]?.name ?? "Other", counts: { yes: 0, partly: 0, no: 0, [duty.verdict]: 1 }, total: 1 }))} />
            <p className="chart-note">Each block is one duty from your post. Proof on page 2.</p>
          </Tile>
          <div className="stack">
            <Tile colour="blue">
              <Big value="2 internships" label="Ministry of Education and Palanam Technology" />
            </Tile>
            <Tile colour="lime">
              <Big value="National Winner" label="Smart India Hackathon 2025, team leader" url={rare[0]!.url} />
            </Tile>
            <div className="pair">
              <Tile colour="red">
                <Big value="Knight" label="LeetCode, 680+ solved" url={links.leetcode} />
              </Tile>
              <Tile colour="mint">
                <Big value="8.9 of 10" label="CGPA, B.Tech CSE 2027" />
              </Tile>
            </div>
            <Tile colour="cream">
              <Big value="Kwik" label="our startup idea, incubated at IIT Roorkee and IIT Delhi" />
            </Tile>
          </div>
        </div>
        <Work job={ministry} letter={links.letter} />
        <Work job={palanam}>
          <div className="parents">
            <b>150</b>
            <span>parents interviewed</span>
            <Dots count={150} note="1 dot = 1 parent" />
          </div>
        </Work>
        <Tile colour="dark" className="rare-tile">
          <h3>How rare it is</h3>
          <RareBars data={rare} />
        </Tile>
        <p className="by-line">An arrow opens the proof. Internship numbers are my own, because that work is not public.</p>
      </Sheet>
      <Sheet title="Tanishq" side="Your intern post, line by line" button={EMAIL}>
        <Tile colour="dark" className="duties-tile roomy my-duties">{rows}</Tile>
        <ThisSite />
        <Tile colour="dark" className="my-skills">
          <h3>I work with</h3>
          <ul>
            {skills.map((skill) => (
              <li key={skill}>{skill}</li>
            ))}
          </ul>
        </Tile>
        <Tile colour="coral" className="talk">
          <h3>Talk to me</h3>
          <p>
            <a href={links.email}>bhakartanishq@gmail.com</a>
            <a href={links.linkedin}>LinkedIn</a>
            <a href={links.github}>GitHub</a>
            <a href={links.leetcode}>LeetCode</a>
            <a href={links.letter}>Letter</a>
          </p>
        </Tile>
      </Sheet>
    </>
  );
}
