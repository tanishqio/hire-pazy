"use client";

import { useState } from "react";
import { matchDuty } from "@/lib/matcher";
import { pazy } from "@/lib/pazy";
import { Proof } from "./sheet";

const EXAMPLES = [
  "Match vendor invoices with purchase orders and GRN",
  "Prepare vendor payments and bank reconciliation",
  "Raise sales invoices and follow up with customers",
  "Process monthly payroll",
];
const WORD = { yes: "Yes", partly: "Partly", no: "No" };

/** Runs the real matcher in the browser on one line, and shows each step of its thinking. */
export function TryLine() {
  const [line, setLine] = useState(EXAMPLES[0]!);
  const text = line.trim();
  const duty = matchDuty(text, pazy);
  // The words the matcher takes out first, because they only look like vendor bill work.
  const removed = (pazy.ignore ?? []).flatMap((phrase) => text.match(phrase) ?? []);
  const proof = duty.skills.find((skill) => skill.proof)?.proof;
  const why =
    duty.verdict === "yes"
      ? "A skill with proof covers it, and nothing in it needs a person."
      : duty.verdict === "partly"
        ? "Pazy does a part of it. The rest stays with a person."
        : "No skill on Pazy's public pages covers it.";

  return (
    <div className="try">
      <label htmlFor="line">Type one duty from any job post</label>
      <input id="line" value={line} maxLength={200} onChange={(event) => setLine(event.target.value)} />
      <div className="try-examples">
        {EXAMPLES.map((example) => (
          <button key={example} type="button" aria-pressed={example === line} onClick={() => setLine(example)}>
            {example}
          </button>
        ))}
      </div>
      {text && (
        <ol key={text} aria-live="polite">
          <li>
            <small>1. Take out words that mislead</small>
            <p>{removed.length > 0 ? removed.map((words) => <s key={words}>{words.trim()}</s>) : "Nothing to take out"}</p>
          </li>
          <li>
            <small>2. Find Pazy&apos;s skills</small>
            <p>{duty.skills.length > 0 ? duty.skills.map((skill) => <b key={skill.id}>{skill.name}</b>) : "None"}</p>
          </li>
          <li>
            <small>3. Find work for a person</small>
            <p>{duty.gaps.length > 0 ? duty.gaps.map((gap) => <b key={gap.id}>{gap.name}</b>) : "None"}</p>
          </li>
          <li className={`answer fill-${duty.verdict}`}>
            <small>4. The answer</small>
            <strong>{WORD[duty.verdict]}</strong>
            <p>{why}</p>
            {proof && duty.verdict !== "no" && (
              <p>
                <Proof url={proof.url}>{`"${proof.quote}"`}</Proof>
              </p>
            )}
          </li>
        </ol>
      )}
    </div>
  );
}
