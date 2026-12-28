import { canSeeCompanies } from "./access";
import { getDb } from "./db";
import { getLead, type Lead, listLeads, sampleLeads } from "./leads";

/** The only place pages get companies from, so the privacy check cannot be forgotten. */
export async function companies(): Promise<{ leads: Lead[]; real: boolean }> {
  if (!(await canSeeCompanies())) return { leads: sampleLeads(), real: false };
  const leads = await listLeads(await getDb());
  return leads.length > 0 ? { leads, real: true } : { leads: sampleLeads(), real: false };
}

export async function company(id: string): Promise<Lead | null> {
  const found = sampleLeads().find((lead) => lead.id === id);
  if (found) return found;
  return (await canSeeCompanies()) ? getLead(await getDb(), id) : null;
}
