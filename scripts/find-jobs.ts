/**
 * The job finder. Asks freehire.me's open API for payables jobs in India, cleans them and saves new companies.
 *
 *   npm run find             last 14 days
 *   npm run find -- --days 30 --dry
 *
 * The API is free for personal use without a key. A product needs their paid plan.
 */
import { z } from "zod";
import { getDb } from "../src/lib/db";
import { JobSchema, pickLeads } from "../src/lib/finder";
import { knownCompanies, resumeForLead, saveLeads } from "../src/lib/leads";
import pkg from "../package.json" with { type: "json" };

const dry = process.argv.includes("--dry");
const daysAt = process.argv.indexOf("--days");
const days = daysAt > 0 ? Number(process.argv[daysAt + 1]) : 14;
if (!Number.isInteger(days) || days < 1 || days > 90) throw new Error("--days must be a number from 1 to 90");

const PAGE = 50;
const MAX_PAGES = 6;
const Page = z.object({ data: z.array(z.unknown()), meta: z.object({ ignored_params: z.array(z.string()).nullish() }).loose().nullish() });

const jobs = [];
for (let page = 0; page < MAX_PAGES; page += 1) {
  const params = new URLSearchParams({
    q: "accounts payable",
    skills: "accounts-payable",
    countries: "in",
    company_type_exclude: "outsource,outstaff,agency",
    open_within_days: String(days),
    description_format: "text",
    limit: String(PAGE),
    offset: String(page * PAGE),
  });
  const reply = await fetch(`https://freehire.me/api/v1/agent/jobs/search?${params}`, {
    headers: { "User-Agent": `tanishqio/hire-pazy/${pkg.version} (+https://github.com/tanishqio/hire-pazy)` },
    signal: AbortSignal.timeout(60_000),
  });
  // Too many requests or any refusal: stop, never try to get around it.
  if (!reply.ok) throw new Error(`freehire.me answered ${reply.status}. Stopped, nothing saved.`);
  const body = Page.parse(await reply.json());
  if (body.meta?.ignored_params?.length) throw new Error(`The API ignored: ${body.meta.ignored_params.join(", ")}`);
  for (const item of body.data) {
    const job = JobSchema.safeParse(item);
    if (job.success) jobs.push(job.data);
  }
  if (body.data.length < PAGE) break;
  await new Promise((done) => setTimeout(done, 1000));
}

const db = await getDb();
const { leads, dropped } = pickLeads(jobs, await knownCompanies(db));
const reasons = new Map<string, number>();
for (const { why } of dropped) reasons.set(why, (reasons.get(why) ?? 0) + 1);

console.log(`${jobs.length} jobs found, ${dropped.length} dropped, ${leads.length} new companies.`);
for (const [why, count] of [...reasons].sort((a, b) => b[1] - a[1])) console.log(`  ${count} dropped: ${why}`);
for (const lead of leads) console.log(`+ ${lead.company} | ${lead.role} | ${lead.city} | ${resumeForLead(lead).match.score}%`);
if (dry) console.log("Dry run, nothing saved.");
else await saveLeads(db, leads);
await db.close();
