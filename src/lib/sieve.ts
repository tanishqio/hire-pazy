import type { Rule } from "./finder";

/** The rules in words for the page. Some rules share one line. */
const LINES: { label: string; rules: Rule[] }[] = [
  { label: "Closed, or not in India", rules: ["closed", "not in India"] },
  { label: "Agencies and outsourcing firms", rules: ["agency or outsourcing firm", "does this work for other companies"] },
  { label: "Pazy's customers and rivals", rules: ["already a Pazy customer", "sells the same kind of software"] },
  { label: "A different kind of job", rules: ["different kind of role"] },
  { label: "No sign of GST, TDS or Tally", rules: ["no sign of Indian bills (GST, TDS, Tally)"] },
  { label: "Pazy fits too little of the post", rules: ["too few duties in the post", "Pazy covers too little of it"] },
];

export interface SieveLine {
  label: string;
  dropped: number;
  /** Posts still there after this line. */
  left: number;
}

/** How the posts get fewer, line by line. */
export function sieve({ read, dropped }: { read: number; dropped: Partial<Record<Rule, number>> }): SieveLine[] {
  let left = read;
  return LINES.map(({ label, rules }) => {
    const count = rules.reduce((sum, rule) => sum + (dropped[rule] ?? 0), 0);
    left -= count;
    return { label, dropped: count, left };
  });
}
