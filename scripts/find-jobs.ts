/**
 * The job finder, from the command line. The website runs the same engine from its button and once a day.
 *
 *   npm run find                     last 14 days
 *   npm run find -- --days 30 --dry  look at 30 days, save nothing
 *
 * The job API is free for personal use without a key. A product needs their paid plan.
 */
import { getDb } from "../src/lib/db";
import { DAYS, findCompanies } from "../src/lib/engine";
import { resumeForLead } from "../src/lib/leads";

const dry = process.argv.includes("--dry");
const daysAt = process.argv.indexOf("--days");
const days = daysAt > 0 ? Number(process.argv[daysAt + 1]) : DAYS.button;
if (!Number.isInteger(days) || days < 1 || days > 90) throw new Error("--days must be a number from 1 to 90");

const db = await getDb();
try {
  for await (const news of findCompanies(db, { days, startedBy: "command", dry })) {
    if (news.step === "reading") console.log(`${news.read} of ${news.total} posts read`);
    if (news.step === "cleaned") {
      for (const [why, count] of Object.entries(news.dropped).sort((a, b) => b[1] - a[1])) console.log(`  ${count} dropped: ${why}`);
      console.log(`${news.good} companies passed every rule.`);
    }
    if (news.step === "done") {
      for (const lead of news.leads) console.log(`+ ${lead.company} | ${lead.role} | ${lead.city} | ${resumeForLead(lead).match.score}%`);
      console.log(dry ? `${news.leads.length} are new. Dry run, nothing saved.` : `${news.leads.length} new companies saved.`);
    }
  }
} finally {
  await db.close();
}
