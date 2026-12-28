import { z } from "zod";
import { companyKey, type Lead, resumeForLead, slug } from "./leads";
import { FEW_DUTIES } from "./resume";

/** The fields we use from one job in the freehire.me API. */
export const JobSchema = z.object({
  public_slug: z.string(),
  title: z.string(),
  company: z.string(),
  location: z.string().nullish().transform((value) => value ?? ""),
  description: z.string().nullish().transform((value) => value ?? ""),
  posted_at: z.string().nullish().transform((value) => value ?? null),
  closed_at: z.string().nullish().transform((value) => value ?? null),
});
export type Job = z.infer<typeof JobSchema>;

/** Below this, Pazy covers too little of the job to be worth a resume. */
const MIN_SCORE = 40;

const ABROAD = /\b(philippines|manila|pasig|pasay|makati|taguig|quezon|muntinlupa|malaysia|singapore|dubai|uae|united (states|kingdom)|usa|uk|egypt|poland|romania|mexico|colombia|vietnam|indonesia|sri lanka|bangladesh|nepal)\b/i;

/** Agencies hide the real company, and outsourcing firms do bills for others. */
const AGENCY = /\b(consult\w*|recruit\w*|placements?|staffing|manpower|HR|talent\w*|careers?|crafterz|jobs?\w*|rojgar|outsourc\w*|BPO|KPO|advisory|virtuoso|professional corporate services|fiscal services|headhunt\w*|hire|hiring|confidential|international networks|corporate solutions|people ?logic|management pvt|for IT)\b|(hire|recruiters?)$/i;

/** Large firms that run accounts teams for other companies. */
const OUTSOURCERS = /\b(accenture|genpact|cognizant|wns|eclerx|infosys|tcs|wipro|capgemini|deloitte|kpmg|pwc|ey|baker tilly|rsm|armanino\w*|grant thornton|quess|exl|ntt|teleperformance|concentrix)\b/i;

const FOR_OTHERS = /\b(our client'?s?|for (a|our|one of our) (reputed )?clients?|on behalf of (a |our )?clients?|client is (a|an)|shared services?|global (capability|delivery|business services?|operations cent\w+)|GBS|GCC|US GAAP|EMEA|(US|UK|EST|PST|night) shift|third[- ]party payroll|outsourc\w+)\b/i;

/** Signs of Indian bills. Teams that handle bills for a parent company abroad do not mention these, and Pazy is made for India. */
const INDIAN_BILLS = /\b(GST\w*|TDS|Tally|Zoho|MSME|input tax|NEFT|RTGS|ITC|Ind[- ]?AS|PAN|income tax)\b/;

/** Work titles that belong to vendor bills. */
const RIGHT_ROLE = /\b(accounts?|accounting|accountant|payables?|AP|P2P|procure|invoic\w*|vendor|finance|billing|purchase|reimbursement)\b/i;

/** Customers named on Pazy's own public site. They already have it. */
const CUSTOMERS = new Set(["inc42", "pilgrim", "osmos", "osmos-ai", "mdp-coffee", "sprinto", "whitegold", "pratilipi", "central-square-foundation", "fibe", "salve"]);

export const toLead = (job: Job): Lead => ({
  id: slug(`${job.company}-${job.public_slug.split("-").at(-1)}`),
  company: job.company.trim(),
  city: job.location.split(/[;,(]/)[0]!.trim(),
  role: job.title.trim(),
  source: "finder",
  // The public page of the job. The API's own redirect link is closed to robots, so we do not use it.
  jobUrl: `https://freehire.me/jobs/${encodeURIComponent(job.public_slug)}`,
  posted: job.posted_at?.slice(0, 10) ?? null,
  post: job.description,
  duties: [],
  tool: null,
  size: null,
  sizeUrl: null,
  note: null,
});

/** Returns why a job is dropped, or null to keep it. */
export function whyDrop(job: Job): string | null {
  if (job.closed_at) return "closed";
  if (ABROAD.test(job.location)) return "not in India";
  const name = job.company.replaceAll("_", " ");
  if (AGENCY.test(name) || OUTSOURCERS.test(name)) return "agency or outsourcing firm";
  if (CUSTOMERS.has(companyKey(job.company))) return "already a Pazy customer";
  if (!RIGHT_ROLE.test(job.title)) return "different kind of role";
  if (FOR_OTHERS.test(job.description)) return "does this work for other companies";
  if (!INDIAN_BILLS.test(job.description)) return "no sign of Indian bills (GST, TDS, Tally)";
  const { match } = resumeForLead(toLead(job));
  if (match.duties.length < FEW_DUTIES) return "too few duties in the post";
  if (match.score < MIN_SCORE) return "Pazy covers too little of it";
  return null;
}

/** Clean one batch: drop bad jobs, then keep the newest job of each new company. */
export function pickLeads(jobs: Job[], known: Set<string>): { leads: Lead[]; dropped: { job: Job; why: string }[] } {
  const seen = new Set(known);
  const texts = new Set<string>();
  const leads: Lead[] = [];
  const dropped: { job: Job; why: string }[] = [];
  for (const job of [...jobs].sort((a, b) => (b.posted_at ?? "").localeCompare(a.posted_at ?? ""))) {
    const key = companyKey(job.company);
    const text = slug(job.description).slice(0, 80);
    const why = seen.has(key) || texts.has(text) ? "company already in the list" : whyDrop(job);
    if (why) dropped.push({ job, why });
    else {
      seen.add(key);
      texts.add(text);
      leads.push(toLead(job));
    }
  }
  return { leads, dropped };
}
