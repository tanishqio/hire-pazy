import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { type Db, openLocal } from "@/lib/db";
import { biggestRun, findCompanies, lastRun, type News, type Options, takeTurn } from "@/lib/engine";
import { listLeads } from "@/lib/leads";

let db: Db;
beforeAll(async () => {
  db = await openLocal();
}, 60_000);
afterAll(() => db.close());

const post = (company: string) => ({
  public_slug: `accounts-payable-${company.toLowerCase()}`,
  title: "Accounts Payable Executive",
  company,
  location: "Pune, India",
  description: `${company} needs you to:\nVerify vendor invoices with purchase orders\nProcess vendor payments\nReconcile vendor statements\nWork out TDS on vendor bills`,
  posted_at: "2026-12-20T10:00:00Z",
});

/** A stand-in for the job search, so tests never call the real one. */
const search = (jobs: unknown[], extra: object = {}): typeof fetch => async (address) => {
  const params = new URL(String(address)).searchParams;
  const [from, size] = [Number(params.get("offset")), Number(params.get("limit"))];
  return Response.json({ data: jobs.slice(from, from + size), meta: { total: jobs.length, ...extra } });
};

async function run(options: Partial<Options>) {
  const news: News[] = [];
  for await (const item of findCompanies(db, { days: 14, startedBy: "command", pause: 0, ...options })) news.push(item);
  return news;
}

describe("the engine", () => {
  it("looks without saving in a dry run", async () => {
    await run({ fetcher: search([post("Alpha")]), dry: true });
    expect(await listLeads(db)).toEqual([]);
    expect(await lastRun(db)).toBeNull();
  });

  it("reads every page, saves the new companies and remembers the run", async () => {
    const jobs = [post("Alpha"), post("Beta"), ...Array.from({ length: 148 }, () => post("Genpact"))];
    const news = await run({ fetcher: search(jobs) });
    expect(news.map((item) => item.step)).toEqual(["reading", "reading", "cleaned", "done"]);
    expect((await listLeads(db)).map((lead) => lead.company).sort()).toEqual(["Alpha", "Beta"]);
    expect(await lastRun(db)).toMatchObject({ startedBy: "command", read: 150, good: 2, added: 2, dropped: { "agency or outsourcing firm": 148 } });
  });

  it("goes on when a page in the middle is one post short", async () => {
    const jobs = Array.from({ length: 250 }, () => post("Genpact"));
    const short: typeof fetch = async (address) => {
      const offset = Number(new URL(String(address)).searchParams.get("offset"));
      return Response.json({ data: jobs.slice(offset, offset + (offset === 100 ? 99 : 100)), meta: { total: jobs.length } });
    };
    const news = await run({ fetcher: short, dry: true });
    expect(news.at(-1)).toMatchObject({ step: "done", run: { read: 249 } });
  });

  it("adds only what is new the second time", async () => {
    await run({ fetcher: search([post("Alpha"), post("Gamma")]), startedBy: "daily" });
    expect(await lastRun(db)).toMatchObject({ startedBy: "daily", good: 2, added: 1 });
    expect((await biggestRun(db))?.read).toBe(150);
  });

  it("saves nothing when the job search says no", async () => {
    const before = await listLeads(db);
    const refuse: typeof fetch = async () => new Response("slow down", { status: 429 });
    await expect(run({ fetcher: refuse })).rejects.toThrow("429");
    await expect(run({ fetcher: search([post("Delta")], { ignored_params: ["skills"] }) })).rejects.toThrow("ignored");
    expect(await listLeads(db)).toEqual(before);
  });

  it("gives only one turn at a time", async () => {
    const turns = await Promise.all([takeTurn(db), takeTurn(db)]);
    expect(turns.sort()).toEqual([false, true]);
    expect(await takeTurn(db)).toBe(false);
    expect(await takeTurn(db, 0)).toBe(true);
  });
});
