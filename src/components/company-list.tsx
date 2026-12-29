"use client";

import Link from "next/link";
import { useState } from "react";
import { vote } from "@/app/companies/actions";
import type { Verdict } from "@/lib/types";

export interface Row {
  id: string;
  company: string;
  role: string;
  city: string;
  why: string[];
  score: number;
  counts: Record<Verdict, number>;
  source: "hand" | "finder" | "sample";
  fresh: boolean;
  /** The answer to "Would you send it?" */
  send?: boolean;
}

const VERDICTS: Verdict[] = ["yes", "partly", "no"];
const VIEWS = {
  all: { name: "All", fits: () => true },
  fresh: { name: "New", fits: (row: Row) => row.fresh },
  strong: { name: "70% and more", fits: (row: Row) => row.score >= 70 },
  open: { name: "Not answered", fits: (row: Row) => row.send === undefined },
} satisfies Record<string, { name: string; fits: (row: Row) => boolean }>;
type View = keyof typeof VIEWS;

export function CompanyList({ rows, real }: { rows: Row[]; real: boolean }) {
  const [view, setView] = useState<View>("all");
  const [words, setWords] = useState("");
  const search = words.trim().toLowerCase();
  const shown = rows.map((row, index) => ({ row, place: index + 1 })).filter(({ row }) => VIEWS[view].fits(row) && `${row.company} ${row.role} ${row.city}`.toLowerCase().includes(search));

  return (
    <>
      <div className="list-tools">
        {real && (
          <div className="switch" role="group" aria-label="Which companies">
            {(Object.keys(VIEWS) as View[]).map((name) => (
              <button key={name} type="button" aria-pressed={view === name} onClick={() => setView(name)}>
                {VIEWS[name].name} {rows.filter(VIEWS[name].fits).length}
              </button>
            ))}
          </div>
        )}
        <input type="search" value={words} onChange={(event) => setWords(event.target.value)} placeholder="Search a company or city" aria-label="Search a company or city" />
      </div>
      {shown.length === 0 && <p className="hint">No company here.</p>}
      <ol className="leads">
        {shown.map(({ row, place }) => (
          <li key={row.id}>
            <span className="place">{place}</span>
            <div className="lead-name">
              <Link href={`/companies/${row.id}`}>{row.company}</Link>
              {row.fresh && <em>New</em>}
              <span>{[row.role, row.city].filter(Boolean).join(", ")}</span>
              <small>{[...row.why, row.source === "finder" ? "Found by the engine" : ""].filter(Boolean).join(" · ")}</small>
            </div>
            <div className="lead-score">
              <strong>{row.score}%</strong>
              <div className="bar" role="img" aria-label={`${row.counts.yes} yes, ${row.counts.partly} partly, ${row.counts.no} no`}>
                {VERDICTS.filter((verdict) => row.counts[verdict] > 0).map((verdict) => (
                  <i key={verdict} className={`fill-${verdict}`} style={{ flexGrow: row.counts[verdict] }} />
                ))}
              </div>
              <small>
                {row.counts.yes} yes, {row.counts.partly} partly, {row.counts.no} no
              </small>
            </div>
            <div className="lead-do">
              <Link className="button" href={`/companies/${row.id}`} aria-label={`See the resume for ${row.company}`}>
                See resume
              </Link>
              {real && <SendVote id={row.id} company={row.company} send={row.send} />}
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

/** One question for the sales team. The answers show if the idea works. */
export function SendVote({ id, company, send }: { id: string; company: string; send?: boolean }) {
  return (
    <form action={vote} className="votes">
      <input type="hidden" name="id" value={id} />
      <span>Would you send it?</span>
      <button name="vote" value={send === true ? "none" : "good"} aria-pressed={send === true} aria-label={`Yes, I would send it to ${company}`}>
        Yes
      </button>
      <button name="vote" value={send === false ? "none" : "bad"} aria-pressed={send === false} aria-label={`No, I would not send it to ${company}`}>
        No
      </button>
    </form>
  );
}
