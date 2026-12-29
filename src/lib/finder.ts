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

/** Below this, Pazy covers too little of the job to be worth a resume. A title that names payables needs less. */
const MIN_SCORE = 50;
const MIN_SCORE_PAYABLES = 40;
const PAYABLES_ROLE = /\b(accounts? payables?|payables?|AP|P2P|procure[- ]to[- ]pay|vendor|invoic\w*)\b/i;

const ABROAD = /\b(philippines|manila|pasig|pasay|makati|taguig|quezon|muntinlupa|malaysia|singapore|dubai|uae|united (states|kingdom)|usa|uk|egypt|poland|romania|mexico|colombia|vietnam|indonesia|sri lanka|bangladesh|nepal)\b/i;

/** Agencies hide the real company, and outsourcing firms do bills for others. */
const AGENCY = /\b(consult\w*|recruit\w*|placements?|staffing|manpower|HR|talent\w*|careers?|crafterz|jobs?\w*|rojgar|outsourc\w*|BPO|KPO|advisory|virtuoso|professional corporate services|fiscal services|headhunt\w*|hire|hiring|confidential|international networks|corporate solutions|people ?logic|management pvt|for IT|associates|advisors?|legals?|chartered|GSC|resource management|global services)\b|&\s*co\.?$|(hire|recruiters?)$/i;

/** Large firms that run accounts teams for other companies. */
const OUTSOURCERS = /\b(accenture|genpact|cognizant|wns|eclerx|infosys|tcs|wipro|capgemini|deloitte|kpmg|pwc|ey|baker tilly|rsm|armanino\w*|grant thornton|quess|exl|ntt|teleperformance|concentrix)\b/i;

const FOR_OTHERS = /\b(our client'?s?|for (a|our|one of our) (reputed )?clients?|on behalf of (a |our )?clients?|client is (a|an)|shared services?|global (capability|delivery|business services?|operations cent\w+|service cent\w+)|GBS|GCC|US GAAP|EMEA|(US|UK|EST|PST|night) shift|third[- ]party payroll|outsourc\w+)\b/i;

/** Signs of Indian bills. Teams that handle bills for a parent company abroad do not mention these, and Pazy is made for India. */
const INDIAN_BILLS = /\b(GST\w*|TDS|Tally|Zoho|MSME|input tax|NEFT|RTGS|ITC|Ind[- ]?AS|PAN|income tax)\b/;

/** They sell software for the same work, so they would not buy Pazy. */
const RIVALS = /\b(razorpay|tyasuite|cleartax|volopay|happay|enkash|kodo|peakflo|zoho|zaggle|cashflo|open financial|hylobiz|procol|moglix|kissflow)\b/i;

/** Money coming in from customers is a different job. */
const OTHER_ROLE = /\b(receivables?|collections?|payroll|account manager|sales|taxation)\b/i;

/** Work titles that belong to vendor bills. */
const RIGHT_ROLE = /\b(accounts?|accounting|accountant|payables?|AP|P2P|procure|invoic\w*|vendor|finance|billing|purchase|reimbursement)\b/i;

/** Customers named on Pazy's own public site. They already have it. */
const CUSTOMERS = new Set(["inc42", "pilgrim", "osmos", "osmos-ai", "mdp-coffee", "sprinto", "whitegold", "pratilipi", "central-square-foundation", "fibe", "salve"]);

/** A post can name the person who hires. The list does not need their email or phone. */
export const withoutContacts = (text: string) =>
  text.replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, "(email removed)").replace(/(\+91[\s-]?)?\b[6-9]\d{4}[\s-]?\d{5}\b/g, "(phone removed)");

export const toLead = (job: Job): Lead => ({
  id: slug(`${job.company}-${job.public_slug.split("-").at(-1)}`),
  company: job.company.trim(),
  city: job.location.split(/[;,(]/)[0]!.trim(),
  role: job.title.trim(),
  source: "finder",
  // The public page of the job. The API's own redirect link is closed to robots, so we do not use it.
  jobUrl: `https://freehire.me/jobs/${encodeURIComponent(job.public_slug)}`,
  posted: job.posted_at?.slice(0, 10) ?? null,
  post: withoutContacts(job.description),
  duties: [],
  tool: null,
  size: null,
  sizeUrl: null,
  note: null,
});

/** The rules in the order they run. The first one that fits drops the post. */
export const RULES = [
  "closed",
  "not in India",
  "agency or outsourcing firm",
  "already a Pazy customer",
  "sells the same kind of software",
  "different kind of role",
  "does this work for other companies",
  "no sign of Indian bills (GST, TDS, Tally)",
  "too few duties in the post",
  "Pazy covers too little of it",
] as const;
export type Rule = (typeof RULES)[number];

/** Returns why a job is dropped, or null to keep it. */
export function whyDrop(job: Job): Rule | null {
  if (job.closed_at) return "closed";
  if (ABROAD.test(job.location)) return "not in India";
  const name = job.company.replaceAll("_", " ").trim();
  if (AGENCY.test(name) || OUTSOURCERS.test(name)) return "agency or outsourcing firm";
  if (CUSTOMERS.has(companyKey(job.company))) return "already a Pazy customer";
  if (RIVALS.test(name)) return "sells the same kind of software";
  const payables = PAYABLES_ROLE.test(job.title);
  if (!RIGHT_ROLE.test(job.title) || (OTHER_ROLE.test(job.title) && !payables)) return "different kind of role";
  if (FOR_OTHERS.test(job.description) || FOR_OTHERS.test(job.title)) return "does this work for other companies";
  if (!INDIAN_BILLS.test(job.description)) return "no sign of Indian bills (GST, TDS, Tally)";
  const { match } = resumeForLead(toLead(job));
  if (match.duties.length < FEW_DUTIES) return "too few duties in the post";
  if (match.score < (payables ? MIN_SCORE_PAYABLES : MIN_SCORE)) return "Pazy covers too little of it";
  return null;
}

export interface Picked {
  /** New companies, newest post first. */
  leads: Lead[];
  /** Companies that passed every rule, with the ones already in the list. */
  good: number;
  /** How many posts each rule dropped. */
  dropped: Partial<Record<Rule, number>>;
}

/** Clean one batch: drop bad jobs, then keep the newest job of each new company. */
export function pickLeads(jobs: Job[], known: Set<string>): Picked {
  const good = new Set<string>();
  const texts = new Set<string>();
  const leads: Lead[] = [];
  const dropped: Picked["dropped"] = {};
  for (const job of [...jobs].sort((a, b) => (b.posted_at ?? "").localeCompare(a.posted_at ?? ""))) {
    const why = whyDrop(job);
    if (why) {
      dropped[why] = (dropped[why] ?? 0) + 1;
      continue;
    }
    const key = companyKey(job.company);
    // The same text under two names is one company with two pages.
    const text = slug(job.description).slice(0, 80);
    if (good.has(key) || texts.has(text)) continue;
    good.add(key);
    texts.add(text);
    if (!known.has(key)) leads.push(toLead(job));
  }
  return { leads, good: good.size, dropped };
}
