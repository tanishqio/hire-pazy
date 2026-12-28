import { applicant } from "./applicant";
import { pazy } from "./pazy";
import type { Area, Duty, Verdict } from "./types";

const NAMES: Record<Area, string> = {
  bills: "Bills",
  payments: "Payments",
  vendors: "Vendors",
  tax: "Tax",
  claims: "Claims",
  reports: "Reports",
  books: "Books",
  people: "People",
  product: "Product",
};

const AREAS = new Map([pazy, applicant].flatMap((candidate) => [...candidate.skills, ...candidate.gaps]).map((item) => [item.id, item.area]));

export interface Column {
  name: string;
  counts: Record<Verdict, number>;
  total: number;
}

/** Groups duties by kind of work, for the column chart. The small groups join "Other". Most yes first, "Other" last. */
export function columns(duties: Pick<Duty, "skills" | "gaps" | "verdict">[], most = 6): Column[] {
  const groups = new Map<string, Column>();
  for (const duty of duties) {
    const id = duty.skills[0]?.id ?? duty.gaps[0]?.id;
    const area = id ? AREAS.get(id) : undefined;
    const name = area ? NAMES[area] : "Other";
    const group = groups.get(name) ?? { name, counts: { yes: 0, partly: 0, no: 0 }, total: 0 };
    group.counts[duty.verdict] += 1;
    group.total += 1;
    groups.set(name, group);
  }
  const sorted = [...groups.values()].filter((group) => group.name !== "Other").sort((a, b) => b.total - a.total);
  const shown = sorted.slice(0, most - 1).sort((a, b) => b.counts.yes - a.counts.yes || b.counts.partly - a.counts.partly);
  const rest = [...sorted.slice(most - 1), ...(groups.has("Other") ? [groups.get("Other")!] : [])];
  if (rest.length <= 1) return [...shown, ...rest];
  const other = rest.reduce<Column>(
    (sum, group) => ({
      name: "Other",
      counts: { yes: sum.counts.yes + group.counts.yes, partly: sum.counts.partly + group.counts.partly, no: sum.counts.no + group.counts.no },
      total: sum.total + group.total,
    }),
    { name: "Other", counts: { yes: 0, partly: 0, no: 0 }, total: 0 },
  );
  return [...shown, other];
}
