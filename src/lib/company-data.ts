import { canSeeCompanies } from "./access";
import { getDb } from "./db";
import { getLead, type Lead, listLeads, listVotes, sampleLeads } from "./leads";

/** The only place pages get companies from, so the privacy check cannot be forgotten. */
export async function companies(): Promise<{ leads: Lead[]; real: boolean; votes: Map<string, boolean> }> {
  const samples = { leads: sampleLeads(), real: false, votes: new Map<string, boolean>() };
  if (!(await canSeeCompanies())) return samples;
  const db = await getDb();
  const leads = await listLeads(db);
  return leads.length > 0 ? { leads, real: true, votes: await listVotes(db) } : samples;
}

export async function company(id: string): Promise<Lead | null> {
  const found = sampleLeads().find((lead) => lead.id === id);
  if (found) return found;
  return (await canSeeCompanies()) ? getLead(await getDb(), id) : null;
}
