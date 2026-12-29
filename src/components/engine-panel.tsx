"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Line } from "@/app/api/find/route";
import type { Run } from "@/lib/engine";
import { Sieve } from "./sieve";

type Added = Extract<Line, { step: "done" }>["added"];

const number = new Intl.NumberFormat("en-IN");
const BY = { button: "from this button", daily: "by the daily timer", command: "from the command line" };
const when = (time: string) => new Date(time).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

/** Reads the answer line by line, while the engine is still working. */
async function* linesOf(reply: Response): AsyncGenerator<Line> {
  const reader = reply.body!.pipeThrough(new TextDecoderStream()).getReader();
  let rest = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return;
    const lines = (rest + value).split("\n");
    rest = lines.pop() ?? "";
    for (const line of lines) yield JSON.parse(line) as Line;
  }
}

/** Shows what the engine did last, starts it, and shows every step while it works. */
export function EnginePanel({ last }: { last: Run | null }) {
  const router = useRouter();
  const [reading, setReading] = useState<{ read: number; total: number } | null>(null);
  const [result, setResult] = useState<Pick<Run, "read" | "good" | "dropped"> | null>(null);
  const [added, setAdded] = useState<Added | null>(null);
  const [error, setError] = useState("");
  const busy = reading !== null;
  const shown = result ?? last;

  async function find() {
    setReading({ read: 0, total: 0 });
    setResult(null);
    setAdded(null);
    setError("");
    try {
      const reply = await fetch("/api/find", { method: "POST" });
      if (!reply.ok || !reply.body) throw new Error((await reply.json()).error);
      let finished = false;
      for await (const line of linesOf(reply)) {
        if (line.step === "reading") setReading(line);
        if (line.step === "cleaned") setResult(line);
        if (line.step === "done") {
          setAdded(line.added);
          finished = true;
        }
        if (line.step === "failed") throw new Error(line.error);
      }
      if (!finished) throw new Error("The engine stopped before the end. Please try again in 10 minutes.");
      router.refresh();
    } catch (problem) {
      setError(problem instanceof Error && problem.message ? problem.message : "Something went wrong. Please try again.");
    } finally {
      setReading(null);
    }
  }

  return (
    <section className="engine" aria-label="The engine that finds companies">
      <div className="engine-about">
        <h2>The engine</h2>
        <p>It reads new job posts for vendor bill work in India, drops the bad ones and writes a resume for every company that is left. It also runs by itself every morning.</p>
        <button type="button" className="main-button" onClick={find} disabled={busy}>
          {busy ? "Looking..." : "Find new companies"}
        </button>
        <p role="alert" className="error">
          {error}
        </p>
        {!busy && !result && last && (
          <small>
            Last run: {when(last.finishedAt)}, {BY[last.startedBy]}. It looked back {last.days} days and added {last.added} {last.added === 1 ? "company" : "companies"}.
          </small>
        )}
      </div>
      <div className="engine-work" aria-live="polite">
        {busy && !result ? (
          <div className="reading">
            <strong>{number.format(reading.read)}</strong>
            <span>{reading.total > 0 ? `of ${number.format(reading.total)} job posts read` : "Opening the job search"}</span>
            <div className="track">
              <i style={{ width: `${reading.total > 0 ? (reading.read / reading.total) * 100 : 0}%` }} />
            </div>
          </div>
        ) : (
          shown && <Sieve key={result ? "new" : "last"} read={shown.read} good={shown.good} dropped={shown.dropped} />
        )}
      </div>
      {added && (
        <div className="found">
          <h3>{added.length === 0 ? "No new company this time. All the good ones are already in the list." : `${added.length} new ${added.length === 1 ? "company" : "companies"}. Every one has its resume now.`}</h3>
          <ul>
            {added.slice(0, 12).map((lead, index) => (
              <li key={lead.id} style={{ animationDelay: `${1.3 + index * 0.12}s` }}>
                <Link href={`/companies/${lead.id}`}>
                  <b>{lead.company}</b>
                  <span>{lead.role}</span>
                  <strong>{lead.score}%</strong>
                </Link>
              </li>
            ))}
          </ul>
          {added.length > 12 && <p className="hint">{`And ${added.length - 12} more in the list below.`}</p>}
        </div>
      )}
    </section>
  );
}
