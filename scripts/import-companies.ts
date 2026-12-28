/**
 * Loads the hand-checked company list from data/private/ into the database.
 *   npm run import
 * data/private/ is never committed. companies.json is the list, posts.json holds the full posts by company name.
 */
import { existsSync, readFileSync } from "node:fs";
import { z } from "zod";
import { getDb } from "../src/lib/db";
import { type Lead, saveLeads, slug } from "../src/lib/leads";

const Row = z.object({
  company: z.string(),
  city: z.string(),
  role: z.string(),
  job_url: z.string().url(),
  posted: z.string().nullish(),
  duties_pazy_does: z.array(z.string()),
  duties_pazy_does_not: z.array(z.string()),
  accounting_tool: z.string().nullish(),
  size_evidence: z.string().nullish(),
  size_source_url: z.string().nullish(),
  reason: z.string().nullish(),
});

const read = (file: string) => (existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null);
const rows = z.array(Row).parse(read("data/private/companies.json") ?? []);
if (rows.length === 0) throw new Error("data/private/companies.json is missing or empty.");
const posts = z.record(z.string(), z.string()).parse(read("data/private/posts.json") ?? {});

const leads = rows.map((row): Lead => ({
  id: slug(row.company),
  company: row.company,
  city: row.city,
  role: row.role,
  source: "hand",
  jobUrl: row.job_url,
  posted: /^\d{4}-\d\d-\d\d$/.test(row.posted ?? "") ? row.posted! : null,
  post: posts[row.company] || null,
  duties: [...row.duties_pazy_does, ...row.duties_pazy_does_not],
  tool: row.accounting_tool ?? null,
  size: row.size_evidence ?? null,
  sizeUrl: row.size_source_url || null,
  note: row.reason ?? null,
}));

const db = await getDb();
await saveLeads(db, leads);
await db.close();
console.log(`${leads.length} companies saved, ${leads.filter((lead) => lead.post).length} with the full post.`);
