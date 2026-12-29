import type { Proof } from "./types";

const site = "https://www.pazy.io";

export interface Fact {
  value: string;
  label: string;
  proof: Proof;
}

/** Numbers on the general resume. All are Pazy's own claims, copied from its site on 29 Dec 2026. */
export const facts = {
  credit: { value: "₹200 crore+", label: "GST credit saved for customers", proof: { url: `${site}/customers`, quote: "200 Crore+ Saved in Input Tax Credit" } },
  hours: { value: "100+ hours", label: "saved every month at WhiteGold", proof: { url: `${site}/blogs/how-whitegold-saved-100-hours-every-month`, quote: "That was 100+ hours of time saved every month!" } },
  closing: { value: "75%", label: "faster closing", proof: { url: `${site}/customers`, quote: "75% faster Closing" } },
  nps: { value: "94/100", label: "customer score (NPS)", proof: { url: `${site}/customers`, quote: "94/100 NPS" } },
  typing: { value: "3 to 4 hours", label: "of typing saved every day at Pilgrim", proof: { url: `${site}/blogs/how-pilgrim-mastered-multi-state-gst-with-pazy`, quote: "we are saving almost half a day, three to four hours" } },
} satisfies Record<string, Fact>;

/** Hours a month on bills at WhiteGold, before and after. */
export const whiteGoldHours = { before: 185, after: 85 };

export interface Change {
  /** The heading: a customer, or what got better. */
  customer: string;
  label: string;
  /** size is only for the height of the bar, in the unit written in the comment. */
  before: { text: string; size: number };
  after: { text: string; size: number };
  proof?: Proof;
}

/** What changed for four customers, in their own stories on Pazy's site. */
export const changes: (Change & { proof: Proof })[] = [
  // bills a month
  { customer: "Inc42", label: "bills a month, same team", before: { text: "100", size: 100 }, after: { text: "400", size: 400 }, proof: { url: `${site}/blogs/how-inc42-runs-finance-with-pazy`, quote: "When the volume went from 100 to 400 invoices a month, the team didn't grow." } },
  // working hours, 8 in a day, middle of each range
  { customer: "Sprinto", label: "to approve one bill", before: { text: "2 to 3 days", size: 20 }, after: { text: "1 to 2 hours", size: 1.5 }, proof: { url: `${site}/blogs/how-sprinto-gained-visibility-over-spend-and-regained-lost-time-with-pazy`, quote: "got this average approval timeline to 1 to 2 hours flat" } },
  // days, with "weeks" drawn as two weeks
  { customer: "MDP Coffee", label: "to close the month", before: { text: "weeks", size: 14 }, after: { text: "2 days", size: 2 }, proof: { url: `${site}/blogs/mdp-coffee-unlocked-efficiency-at-scale`, quote: "Monthly financial closings are now completed in just two days" } },
  // hours a month
  { customer: "WhiteGold", label: "a month spent on bills", before: { text: "185 hours", size: 185 }, after: { text: "85 hours", size: 85 }, proof: { url: `${site}/blogs/how-whitegold-saved-100-hours-every-month`, quote: "approx 185+ hours per month" } },
];

export const reasons: Fact[] = [
  { value: "You stay in control", label: "One person starts a payment, another approves it.", proof: { url: `${site}/connected-banking`, quote: "One person initiates, another approves." } },
  { value: "I check before you pay", label: "I flag duplicates, wrong GSTINs and new bank details.", proof: { url: `${site}/intelligence`, quote: "The duplicate, period, overdue, MSME, GSTIN and bank-detail flags run on every invoice alongside it." } },
  { value: "I work where you work", label: "Send bills by email, WhatsApp or Slack.", proof: { url: `${site}/accounts-payable`, quote: "Receive invoices through Gmail, Slack, and WhatsApp" } },
];

export const tools: { names: string[]; proof: Proof } = {
  names: ["Tally", "Zoho Books", "Oracle Fusion", "NetSuite", "Microsoft Dynamics", "SAP Business One", "Odoo"],
  proof: { url: `${site}/integrations`, quote: "Pazy integrates with Tally, Zoho Books, Oracle Fusion, Oracle NetSuite, Microsoft Dynamics 365, SAP Business One, and Odoo." },
};

export const certificates: { names: string[]; proof: Proof } = {
  names: ["SOC 1 Type II", "SOC 2 Type II", "ISO 27001"],
  proof: { url: `${site}/customers`, quote: "SOC 2 Type II Our organization has successfully completed" },
};

/** Public links only. No founder email is on Pazy's site, so none is listed. */
export const contacts: { label: string; text: string; url: string }[] = [
  { label: "Website", text: "pazy.io", url: site },
  { label: "Book a call", text: "pazy.io/bookdemo", url: `${site}/bookdemo` },
  { label: "Sales phone", text: "+91 80353 02981", url: "tel:+918035302981" },
  { label: "LinkedIn", text: "Pazy", url: "https://www.linkedin.com/company/pazyhq/" },
  { label: "X", text: "@pazyHQ", url: "https://x.com/pazyHQ" },
  { label: "Pratik Chhajed, CEO", text: "LinkedIn", url: "https://www.linkedin.com/in/pratikchhajed/" },
  { label: "Pratik Chhajed, CEO", text: "X: @pratikchhajed52", url: "https://x.com/pratikchhajed52" },
  { label: "Devyanshu Shukla, founder", text: "LinkedIn", url: "https://www.linkedin.com/in/devyanshushukla/" },
  { label: "Watch", text: "Podcast with the CEO", url: "https://www.youtube.com/watch?v=n-x0nBAKHc4" },
];

/** Everything on the general resume that `npm run check:proof` should confirm. */
export const resumeProofs: { id: string; proof: Proof }[] = [
  ...Object.entries(facts).map(([id, fact]) => ({ id, proof: fact.proof })),
  ...changes.map((change) => ({ id: change.customer, proof: change.proof })),
  ...reasons.map((fact) => ({ id: fact.value, proof: fact.proof })),
  { id: "Sprinto before", proof: { url: changes[1]!.proof.url, quote: "2 to 3 working days" } },
  { id: "MDP Coffee before", proof: { url: changes[2]!.proof.url, quote: "down from weeks" } },
  { id: "WhiteGold after", proof: { url: facts.hours.proof.url, quote: "down to approx 85 hours" } },
  { id: "tools", proof: tools.proof },
  { id: "certificates", proof: certificates.proof },
];
