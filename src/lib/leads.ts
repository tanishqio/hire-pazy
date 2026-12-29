import { z } from "zod";
import sample from "../../data/sample-companies.json";
import type { Db } from "./db";
import { readPost } from "./reader";
import { FEW_DUTIES, type Resume, resumeFor } from "./resume";

/** A company that is hiring for vendor bill work. */
export const LeadSchema = z.object({
  id: z.string().min(1),
  company: z.string().min(1),
  city: z.string().default(""),
  role: z.string().min(1),
  /** "hand": read and checked one by one. "finder": added by the job finder. "sample": made anonymous for the public site. */
  source: z.enum(["hand", "finder", "sample"]),
  jobUrl: z.string().url().nullable().default(null),
  /** YYYY-MM-DD */
  posted: z.string().nullable().default(null),
  /** The post itself, or only its duties when the full text could not be saved. */
  post: z.string().nullable().default(null),
  duties: z.array(z.string()).default([]),
  tool: z.string().nullable().default(null),
  size: z.string().nullable().default(null),
  sizeUrl: z.string().nullable().default(null),
  note: z.string().nullable().default(null),
});
export type Lead = z.infer<typeof LeadSchema>;

export const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);

/** "Acme Foods Pvt. Ltd." and "ACME Foods" are the same company. */
export const companyKey = (name: string) =>
  slug(
    name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\(.*?\)/g, " ")
      .replace(/\b(private|pvt|limited|ltd|llp|inc|india|the|co|company|corporation|group|technolog(y|ies))\b\.?/gi, " "),
  ) || slug(name);

export function resumeForLead(lead: Lead): Resume {
  const hints = { title: lead.role, company: lead.company };
  const post = readPost(lead.post ?? "", hints);
  // A very short post says less than the duties noted by hand.
  if (post.duties.length < FEW_DUTIES && lead.duties.length > post.duties.length) post.duties = lead.duties;
  if (lead.tool && post.tools.length === 0) post.tools = readPost(lead.tool).tools;
  return resumeFor({ ...post, city: lead.city || post.city });
}

export const sampleLeads = (): Lead[] =>
  z.array(LeadSchema).parse(sample).sort((a, b) => (b.posted ?? "").localeCompare(a.posted ?? ""));

const COLUMNS = `id, company, city, role, source, job_url as "jobUrl", to_char(posted, 'YYYY-MM-DD') as posted,
  post, duties, tool, size, size_url as "sizeUrl", note`;

export const listLeads = (db: Db) => db.query<Lead>(`select ${COLUMNS} from leads order by posted desc nulls last, company`);

export const getLead = async (db: Db, id: string) => (await db.query<Lead>(`select ${COLUMNS} from leads where id = $1`, [id]))[0] ?? null;

/** Adds new companies and refreshes old ones. */
export async function saveLeads(db: Db, leads: Lead[]) {
  for (const lead of leads) {
    await db.query(
      `insert into leads (id, company_key, company, city, role, source, job_url, posted, post, duties, tool, size, size_url, note)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11, $12, $13, $14)
       on conflict (id) do update set company = excluded.company, city = excluded.city, role = excluded.role,
         job_url = excluded.job_url, posted = excluded.posted, post = excluded.post, duties = excluded.duties,
         tool = excluded.tool, size = excluded.size, size_url = excluded.size_url, note = excluded.note, updated_at = now()`,
      [lead.id, companyKey(lead.company), lead.company, lead.city, lead.role, lead.source, lead.jobUrl, lead.posted, lead.post, JSON.stringify(lead.duties), lead.tool, lead.size, lead.sizeUrl, lead.note],
    );
  }
}

export const knownCompanies = async (db: Db) => new Set((await db.query<{ key: string }>("select company_key as key from leads")).map((row) => row.key));

/** Companies the engine added in the last two days. */
export const listNew = async (db: Db) =>
  new Set((await db.query<{ id: string }>("select id from leads where source = 'finder' and created_at > now() - interval '2 days'")).map((row) => row.id));

/** One answer for each company. The last one counts, and null removes it. */
export async function saveVote(db: Db, id: string, good: boolean | null) {
  if (good === null) await db.query("delete from votes where lead_id = $1", [id]);
  else await db.query("insert into votes (lead_id, good) values ($1, $2) on conflict (lead_id) do update set good = excluded.good, voted_at = now()", [id, good]);
}

export const listVotes = async (db: Db) =>
  new Map((await db.query<{ id: string; good: boolean }>("select lead_id as id, good from votes")).map((row) => [row.id, row.good]));
