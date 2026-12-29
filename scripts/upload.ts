/**
 * Copies the companies on this computer to the online database.
 *   DATABASE_URL=... npm run upload
 * Emails and phone numbers are removed first, because a post can name the person who hires.
 */
import path from "node:path";
import { getDb, openLocal } from "../src/lib/db";
import { withoutContacts } from "../src/lib/finder";
import { listLeads, saveLeads } from "../src/lib/leads";

if (!process.env.DATABASE_URL) throw new Error("Set DATABASE_URL to the online database first.");

const local = await openLocal(path.resolve(".data"));
const leads = await listLeads(local);
await local.close();
if (leads.length === 0) throw new Error("There are no companies on this computer. Run npm run import or npm run find first.");

const online = await getDb();
await saveLeads(online, leads.map((lead) => ({ ...lead, post: lead.post && withoutContacts(lead.post), duties: lead.duties.map(withoutContacts) })));
console.log(`${leads.length} companies sent. The online list now has ${(await listLeads(online)).length}.`);
await online.close();
