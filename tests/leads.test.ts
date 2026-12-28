import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { type Db, openLocal } from "@/lib/db";
import { companyKey, getLead, type Lead, listLeads, resumeForLead, sampleLeads, saveLeads } from "@/lib/leads";

let db: Db;
beforeAll(async () => {
  db = await openLocal();
}, 60_000);
afterAll(() => db.close());

const [first, second] = sampleLeads() as [Lead, Lead];

describe("saving companies", () => {
  it("saves, updates and reads them back, newest first", async () => {
    await saveLeads(db, [first, second]);
    await saveLeads(db, [{ ...first, city: "Nashik" }]);
    const all = await listLeads(db);
    expect(all).toHaveLength(2);
    const dates = all.map((lead) => lead.posted);
    expect(dates).toEqual([...dates].sort().reverse());
    expect(await getLead(db, first.id)).toEqual({ ...first, city: "Nashik" });
  });

  it("treats odd text as text, not as SQL", async () => {
    const odd = { ...first, id: "odd", company: "Robert'); drop table leads;--" };
    await saveLeads(db, [odd]);
    expect((await getLead(db, "odd"))?.company).toBe(odd.company);
    expect(await getLead(db, "' or 1=1 --")).toBeNull();
  });

  it("matches company names written in different ways", () => {
    expect(companyKey("Example Foods Pvt. Ltd.")).toBe(companyKey("EXAMPLE FOODS (India) Private Limited"));
  });
});

describe("sample companies", () => {
  it("never carry a link to a real job", () => {
    for (const lead of sampleLeads()) expect(lead).toMatchObject({ source: "sample", jobUrl: null, sizeUrl: null });
  });

  it("all get a normal Pazy resume", () => {
    for (const lead of sampleLeads()) {
      const resume = resumeForLead(lead);
      expect(resume.best, lead.id).toBe("pazy");
      expect(resume.match.duties, lead.id).toHaveLength(lead.duties.length);
    }
  });
});
