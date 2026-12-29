import type { Metadata } from "next";
import Link from "next/link";
import { Tile } from "@/components/sheet";
import { Sieve } from "@/components/sieve";
import { SystemMap } from "@/components/system-map";
import { TryLine } from "@/components/try-line";
import { companies, engineRuns } from "@/lib/company-data";
import { resumeForLead } from "@/lib/leads";
import { pazy } from "@/lib/pazy";
import "./architecture.css";

export const metadata: Metadata = { title: "Architecture | Hire Pazy" };

const code = (file: string) => `https://github.com/tanishqio/hire-pazy/blob/main/${file}`;
const number = new Intl.NumberFormat("en-IN");

/** The first test on 140 new duties, marked before the matcher ran. */
const TEST = { all: 140, right: 108, wrongYes: 12 };
const POINTS = [
  { why: "Posted in the last 14 days", points: 10 },
  { why: "Uses software Pazy connects to", points: 10 },
  { why: "Checked by hand", points: 5 },
  { why: "Older than 45 days, or no date", points: -10 },
  { why: "Fewer than 4 duties in the post", points: -25 },
];
const RULES = [
  { colour: "coral", title: "No proof, no Yes", text: "Every Yes needs a link and the exact words on Pazy's site. A command opens all the links and checks the words are still there." },
  { colour: "mint", title: "Not sure? Say less", text: "When two answers fit, it takes the lower one. A wrong Yes costs more trust than a missed one." },
  { colour: "blue", title: "Fixed rules, no guessing", text: "The answers come from rules, not from an AI. The same post always gets the same resume." },
  { colour: "cream", title: "It never sends anything", text: "It writes the resume and the message. A person reads them and decides." },
] as const;
const LIMITS = [
  ["It can be wrong", "On new posts it was right 77% of the time. Read the resume before you send it."],
  ["One job search", "It reads one source today. A company that posts only on LinkedIn or Naukri is not here."],
  ["A job post is a hint", "It shows that a company has this work. It does not show that it wants software."],
  ["Not tested on customers", "Nobody has sent one of these resumes yet. The \"Would you send it?\" answers are the first test."],
];
const VERSIONS = [
  ["1", "One post, one resume", "Paste a job post and get a plain resume."],
  ["2", "A list of companies", "A finder on the command line, a database and a private link."],
  ["3", "A resume worth opening", "Colour, charts, ranking and the missing skills."],
  ["4", "It works by itself", "A live engine that reads 12 times more posts, a first message for each company, and this page."],
];

export default async function ArchitecturePage() {
  const [{ leads }, { biggest }] = await Promise.all([companies(), engineRuns()]);
  const duties = leads.reduce((sum, lead) => sum + resumeForLead(lead).match.duties.length, 0);
  const path = [
    { name: "Find", text: "Reads every open job post for this work in India", value: biggest && number.format(biggest.read), unit: "job posts in one run", file: "src/lib/engine.ts" },
    { name: "Clean", text: "Drops agencies, foreign firms, customers and rivals", value: biggest && number.format(biggest.good), unit: "good companies left", file: "src/lib/finder.ts" },
    { name: "Read", text: "Finds the duties inside each post", value: number.format(duties), unit: "duties found", file: "src/lib/reader.ts" },
    { name: "Match", text: "Compares each duty with Pazy's skill sheet", value: String(pazy.skills.length), unit: "skills, each with proof", file: "src/lib/matcher.ts" },
    { name: "Rank", text: "Puts the best ones first and says why", value: String(leads.length), unit: "companies in order", file: "src/lib/rank.ts" },
    { name: "Write", text: "Draws the A4 resume and the first message", value: String(leads.length), unit: "resumes, ready to send", file: "src/components/job-resume.tsx" },
  ];
  const most = Math.max(...POINTS.map((item) => Math.abs(item.points)));

  return (
    <main className="page how">
      <h1 className="page-title">How it works</h1>
      <p className="how-lead">A job post goes in. A resume, a first message and a place in the list come out.</p>

      <section aria-label="The path of one job post">
        <ol className="how-path">
          {path.map((step, index) => (
            <li key={step.name} style={{ animationDelay: `${index * 1.1}s` }}>
              <small>{index + 1}</small>
              <h2>{step.name}</h2>
              <p>{step.text}</p>
              {step.value && (
                <div>
                  <strong>{step.value}</strong>
                  <span>{step.unit}</span>
                </div>
              )}
              <a href={code(step.file)} target="_blank" rel="noreferrer">
                {step.file.split("/").at(-1)}&nbsp;↗
              </a>
            </li>
          ))}
        </ol>
      </section>

      <section className="how-block">
        <h2>Try it on one line</h2>
        <p>This is the real matcher, running in your browser.</p>
        <TryLine />
      </section>

      {biggest && (
        <section className="how-block">
          <h2>How {number.format(biggest.read)} posts become {number.format(biggest.good)} companies</h2>
          <p>The biggest run so far. Each bar is what is left after one rule.</p>
          <Sieve read={biggest.read} good={biggest.good} dropped={biggest.dropped} />
        </section>
      )}

      <section className="how-block">
        <h2>What runs where</h2>
        <p>One Next.js app in TypeScript, and one Postgres database.</p>
        <SystemMap />
      </section>

      <div className="how-two">
        <section className="how-block">
          <h2>How often is it right?</h2>
          <p>140 duties from 9 new job posts were marked first. Then the matcher ran once.</p>
          <div className="test">
            <strong>{Math.round((TEST.right / TEST.all) * 100)}%</strong>
            <div role="img" aria-label={`${TEST.right} right, ${TEST.all - TEST.right - TEST.wrongYes} other mistakes, ${TEST.wrongYes} times it said Yes and should not`}>
              {Array.from({ length: TEST.all }, (_, index) => (
                <i key={index} className={index < TEST.right ? "right" : index < TEST.all - TEST.wrongYes ? "other" : "wrong"} />
              ))}
            </div>
          </div>
          <ul className="test-key">
            <li>
              <i className="right" />
              {TEST.right} right
            </li>
            <li>
              <i className="other" />
              {TEST.all - TEST.right - TEST.wrongYes} other mistakes
            </li>
            <li>
              <i className="wrong" />
              {TEST.wrongYes} wrong Yes
            </li>
          </ul>
        </section>
        <section className="how-block">
          <h2>How is the order made?</h2>
          <p>The match score, plus or minus these points.</p>
          <ul className="points">
            {POINTS.map((item) => (
              <li key={item.why}>
                <span>{item.why}</span>
                <div>
                  <i className={item.points > 0 ? "up" : "down"} style={{ width: `${(Math.abs(item.points) / most) * 50}%` }} />
                </div>
                <b>{item.points > 0 ? `+${item.points}` : item.points}</b>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <h2 className="how-title">Rules it never breaks</h2>
      <div className="how-rules">
        {RULES.map((rule) => (
          <Tile key={rule.title} colour={rule.colour}>
            <h3>{rule.title}</h3>
            <p>{rule.text}</p>
          </Tile>
        ))}
      </div>

      <h2 className="how-title">What it cannot do yet</h2>
      <ul className="limits">
        {LIMITS.map(([title, text]) => (
          <li key={title}>
            <b>{title}</b>
            <span>{text}</span>
          </li>
        ))}
      </ul>

      <h2 className="how-title">Four versions</h2>
      <ol className="versions">
        {VERSIONS.map(([version, title, text]) => (
          <li key={version}>
            <strong>{version}</strong>
            <b>{title}</b>
            <span>{text}</span>
          </li>
        ))}
      </ol>
      <p className="hint">
        <Link href="/companies">See the companies it found</Link>, or{" "}
        <a href="https://github.com/tanishqio/hire-pazy" target="_blank" rel="noreferrer">
          read the code
        </a>
      </p>
    </main>
  );
}
