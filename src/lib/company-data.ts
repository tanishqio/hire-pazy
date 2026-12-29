import { canSeeCompanies } from "./access";
import { getDb } from "./db";
import { biggestRun, lastRun, type Run } from "./engine";
import { getLead, type Lead, listLeads, listNew, listVotes, resumeForLead, sampleLeads } from "./leads";

interface Companies {
  leads: Lead[];
  real: boolean;
  votes: Map<string, boolean>;
  /** Companies the engine added in the last two days. */
  fresh: Set<string>;
}

/** The only place pages get companies from, so the privacy check cannot be forgotten. */
export async function companies(): Promise<Companies> {
  const samples: Companies = { leads: sampleLeads(), real: false, votes: new Map(), fresh: new Set() };
  if (!(await canSeeCompanies())) return samples;
  const db = await getDb();
  // A company whose post is not for Pazy gets no resume, so it does not belong in the list.
  const leads = (await listLeads(db)).filter((lead) => resumeForLead(lead).best === "pazy");
  return leads.length > 0 ? { leads, real: true, votes: await listVotes(db), fresh: await listNew(db) } : samples;
}

export async function company(id: string): Promise<Lead | null> {
  const found = sampleLeads().find((lead) => lead.id === id);
  if (found) return found;
  return (await canSeeCompanies()) ? getLead(await getDb(), id) : null;
}

/** What the engine did. A run holds only counts, but it is shown together with the real list. */
export async function engineRuns(): Promise<{ last: Run | null; biggest: Run | null }> {
  if (!(await canSeeCompanies())) return { last: null, biggest: null };
  const db = await getDb();
  return { last: await lastRun(db), biggest: await biggestRun(db) };
}
