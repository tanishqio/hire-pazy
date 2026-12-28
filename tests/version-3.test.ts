import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { intoPages } from "@/components/job-resume";
import { columns } from "@/lib/areas";
import { type Db, openLocal } from "@/lib/db";
import { type Lead, listVotes, resumeForLead, sampleLeads, saveLeads, saveVote } from "@/lib/leads";
import { matchPost } from "@/lib/matcher";
import { pazy } from "@/lib/pazy";
import { missingSkills, rankLeads } from "@/lib/rank";

const base = sampleLeads()[0] as Lead;
const today = new Date("2026-12-29T10:00:00Z");
const lead = (changes: Partial<Lead>): Lead => ({ ...base, tool: null, posted: "2026-12-01", ...changes });

describe("ranking companies", () => {
  it("puts the better match first", () => {
    const strong = lead({ id: "strong", duties: ["Process vendor payments", "Enter vendor bills", "Reconcile vendor statements", "Check staff expense claims"] });
    const weak = lead({ id: "weak", duties: ["Process vendor payments", "Process monthly payroll", "Pass journal entries", "Prepare bank reconciliation"] });
    expect(rankLeads([weak, strong], today).map((item) => item.lead.id)).toEqual(["strong", "weak"]);
  });

  it("shows why a company moved up or down", () => {
    const [fresh, old, unknown] = [lead({ id: "a", posted: "2026-12-28", tool: "Tally" }), lead({ id: "b", posted: "2026-10-01" }), lead({ id: "c", posted: null })];
    const why = new Map(rankLeads([fresh, old, unknown], today).map((item) => [item.lead.id, item.why]));
    expect(why.get("a")).toEqual(["Posted yesterday", "Uses Tally"]);
    expect(why.get("b")).toEqual(["Old post, 89 days"]);
    expect(why.get("c")).toEqual(["Date not known"]);
  });

  it("counts each company once for a missing skill", () => {
    const resume = resumeForLead(lead({ duties: ["Process monthly payroll", "Check payroll and salary sheets", "Process vendor payments", "Enter vendor bills"] }));
    expect(missingSkills([resume, resume])).toEqual([{ name: "Payroll", companies: 2 }]);
    expect(missingSkills([])).toEqual([]);
  });
});

describe("the chart", () => {
  it("counts every duty exactly once, even when small groups are joined", () => {
    const duties = sampleLeads().flatMap((item) => resumeForLead(item).match.duties);
    for (const most of [2, 4, 7]) {
      const data = columns(duties, most);
      expect(data.length).toBeLessThanOrEqual(most);
      expect(data.reduce((sum, column) => sum + column.total, 0)).toBe(duties.length);
    }
  });
  it("handles no duties", () => expect(columns([])).toEqual([]));
});

describe("splitting a long post over A4 pages", () => {
  const many = (count: number) => matchPost(Array.from({ length: count }, (_, index) => `Process vendor payments for branch ${index}`), pazy).duties;
  it("keeps a short post on one page", () => expect(intoPages(many(8))).toHaveLength(1));
  it("loses no duty in a long post", () => {
    const pages = intoPages(many(30));
    expect(pages.length).toBeGreaterThan(1);
    expect(pages.flat()).toHaveLength(30);
  });
});

describe("good lead and bad lead", () => {
  let db: Db;
  beforeAll(async () => {
    db = await openLocal();
    await saveLeads(db, sampleLeads());
  }, 60_000);
  afterAll(() => db.close());

  it("keeps the last answer and can remove it", async () => {
    await saveVote(db, base.id, true);
    await saveVote(db, base.id, false);
    expect([...(await listVotes(db))]).toEqual([[base.id, false]]);
    await saveVote(db, base.id, null);
    expect((await listVotes(db)).size).toBe(0);
  });

  it("refuses a company that does not exist", async () => {
    await expect(saveVote(db, "nobody", true)).rejects.toThrow();
  });

  it("keeps the answer when the company is refreshed by the finder", async () => {
    await saveVote(db, base.id, true);
    await saveLeads(db, [{ ...base, city: "Nashik" }]);
    expect((await listVotes(db)).get(base.id)).toBe(true);
  });
});
