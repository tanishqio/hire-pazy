import type { ReactNode } from "react";
import type { Rare } from "@/lib/applicant-facts";
import type { Change } from "@/lib/pazy-facts";
import type { Step } from "@/lib/steps";
import { Proof } from "./sheet";

/** A ring that fills up to the value. What stands inside is up to the page. */
export function Ring({ value, max = 100, size, thick = 11, label, children }: { value: number; max?: number; size: string; thick?: number; label: string; children?: ReactNode }) {
  const radius = 50 - thick / 2;
  const around = 2 * Math.PI * radius;
  const filled = around * Math.min(1, Math.max(0, value / max));
  return (
    <div className="ring" style={{ width: size, height: size }} role="img" aria-label={label}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r={radius} fill="none" className="ring-track" strokeWidth={thick} />
        {filled > 0 && <circle cx="50" cy="50" r={radius} fill="none" className="ring-value" strokeWidth={thick} strokeLinecap="round" strokeDasharray={`${filled} ${around}`} transform="rotate(-90 50 50)" />}
      </svg>
      {children && <span aria-hidden="true">{children}</span>}
    </div>
  );
}

/** One dot for each unit, so a big number can be seen. */
export function Dots({ count, note }: { count: number; note: string }) {
  return (
    <div className="dots" role="img" aria-label={`${count} dots. ${note}`}>
      <div>
        {Array.from({ length: count }, (_, index) => (
          <i key={index} />
        ))}
      </div>
      <small aria-hidden="true">{note}</small>
    </div>
  );
}

/** Two small bars for a tile: before and after, in the same unit. */
export function TwoBars({ before, after, unit, label }: { before: number; after: number; unit: string; label: string }) {
  return (
    <div className="before-after" role="img" aria-label={label}>
      <span style={{ height: "100%" }}>
        <b>
          {before} {unit}
        </b>
        <i>before</i>
      </span>
      <span className="after" style={{ height: `${(after / before) * 100}%` }}>
        <b>
          {after} {unit}
        </b>
        <i>after</i>
      </span>
    </div>
  );
}

const COLOURS = ["var(--lime)", "var(--mint)", "var(--coral)", "#9db0ff"];

/** Before and after. Every pair of bars has its own scale. */
export function Changes({ data }: { data: Change[] }) {
  return (
    <ul className="changes" style={{ gridTemplateColumns: `repeat(${data.length}, 1fr)` }}>
      {data.map((change, index) => {
        const most = Math.max(change.before.size, change.after.size);
        return (
          <li key={change.customer}>
            <div className="change-bars" role="img" aria-label={`${change.customer}, ${change.label}: ${change.before.text} before, ${change.after.text} after`}>
              {[change.before, change.after].map((side, at) => (
                <span key={at}>
                  <b style={at === 1 ? { color: COLOURS[index % COLOURS.length] } : undefined}>{side.text}</b>
                  <i style={{ height: `calc((100% - 5.5mm) * ${Math.max(0.03, side.size / most)})`, background: at === 1 ? COLOURS[index % COLOURS.length] : undefined }} />
                </span>
              ))}
            </div>
            <p>
              <b>{change.customer}</b>
              {change.proof ? <Proof url={change.proof.url}>{change.label}</Proof> : change.label}
            </p>
          </li>
        );
      })}
    </ul>
  );
}

/** One in how many. The longer the bar, the fewer people got there. */
export function RareBars({ data }: { data: Rare[] }) {
  const most = Math.max(...data.map((item) => item.oneIn));
  return (
    <ul className="rare">
      {data.map((item) => (
        <li key={item.name}>
          <p>
            <b>{item.url ? <Proof url={item.url}>{item.name}</Proof> : item.name}</b>
            {item.detail}
          </p>
          <div>
            <i style={{ width: `calc((100% - 19mm) * ${item.oneIn / most})` }} />
            <strong>1 in {item.oneIn}</strong>
          </div>
        </li>
      ))}
    </ul>
  );
}

const ICONS: Record<string, string> = {
  collect: "M3 6h18v12H3zM3 7l9 7 9-7",
  read: "M6 3h9l4 4v14H6zM9 10h7M9 14h7M9 18h4",
  check: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5",
  match: "M9.5 14.5l5-5M8 11l-3 3a3.5 3.5 0 005 5l3-3M16 13l3-3a3.5 3.5 0 00-5-5l-3 3",
  approve: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 3.5-6.5 8-6.5s8 2.5 8 6.5",
  post: "M4 5c3-1 5.5-.5 8 1.5C14.5 4.5 17 4 20 5v14c-3-1-5.5-.5-8 1.5C9.5 18.5 7 18 4 19zM12 6.5v14",
  pay: "M7 4h11M7 8.5h11M7 4c8 0 8 9 0 9l8 8",
};

/** The path of one bill. A dim step is one the job post does not ask for. */
export function BillPath({ steps, asked }: { steps: Step[]; asked?: Set<string> }) {
  return (
    <ol className="bill-path">
      {steps.map((step) => {
        const on = !asked || asked.has(step.id);
        return (
          <li key={step.id} className={`${step.who === "you" ? "step-you" : "step-pazy"} ${on ? "" : "step-off"}`}>
            <div>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={ICONS[step.id]} />
              </svg>
              <b>{step.name}</b>
            </div>
            {!asked && (
              <p>
                <Proof url={step.proof.url}>{step.says}</Proof>
              </p>
            )}
            {asked && <span className="sr-only">{on ? "Your post asks for this" : "Not in your post"}</span>}
          </li>
        );
      })}
    </ol>
  );
}

/** One working day in 8 blocks. The dark ones are the hours saved, and a half block means "up to". */
export function DayBlocks({ from, to }: { from: number; to: number }) {
  return (
    <div className="day" role="img" aria-label={`${from} to ${to} hours of an 8 hour day`}>
      <div>
        {Array.from({ length: 8 }, (_, hour) => (
          <i key={hour} className={hour < from ? "saved" : hour < to ? "maybe" : ""} />
        ))}
      </div>
      <small aria-hidden="true">one 8 hour day</small>
    </div>
  );
}
