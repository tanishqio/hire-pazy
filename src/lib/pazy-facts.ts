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
} satisfies Record<string, Fact>;

/** Hours a month on bills at WhiteGold, before and after. */
export const whiteGoldHours = { before: 185, after: 85 };

export const experience: Fact[] = [
  { value: "400 bills", label: "a month at Inc42, up from 100, with no new hire", proof: { url: `${site}/blogs/how-inc42-runs-finance-with-pazy`, quote: "When the volume went from 100 to 400 invoices a month, the team didn't grow." } },
  { value: "3 to 4 hours", label: "a day of typing bills gone at Pilgrim", proof: { url: `${site}/blogs/how-pilgrim-mastered-multi-state-gst-with-pazy`, quote: "manual invoice entry and tally attachment consumed 3 to 4 hours" } },
  { value: "1 to 2 hours", label: "for an approval at Sprinto, down from 2 to 3 days", proof: { url: `${site}/blogs/how-sprinto-gained-visibility-over-spend-and-regained-lost-time-with-pazy`, quote: "got this average approval timeline to 1 to 2 hours flat" } },
  { value: "2 days", label: "to close the month at MDP Coffee, down from weeks", proof: { url: `${site}/blogs/mdp-coffee-unlocked-efficiency-at-scale`, quote: "Monthly financial closings are now completed in just two days" } },
];

export const reasons: Fact[] = [
  { value: "You stay in control", label: "One person starts a payment. Another approves it.", proof: { url: `${site}/connected-banking`, quote: "One person initiates, another approves." } },
  { value: "I check before you pay", label: "Duplicates, wrong GSTINs and changed bank details get a flag.", proof: { url: `${site}/intelligence`, quote: "The duplicate, period, overdue, MSME, GSTIN and bank-detail flags run on every invoice alongside it." } },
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
  { label: "LinkedIn", text: "Pazy", url: "https://www.linkedin.com/company/trypazy/" },
  { label: "X", text: "@pazyHQ", url: "https://x.com/pazyHQ" },
  { label: "Pratik Chhajed, CEO", text: "LinkedIn", url: "https://www.linkedin.com/in/pratikchhajed/" },
  { label: "Pratik Chhajed, CEO", text: "X: @pratikchhajed52", url: "https://x.com/pratikchhajed52" },
  { label: "Devyanshu Shukla, founder", text: "LinkedIn", url: "https://www.linkedin.com/in/devyanshushukla/" },
  { label: "Watch", text: "Podcast with the CEO", url: "https://www.youtube.com/watch?v=n-x0nBAKHc4" },
];

/** Everything on the general resume that `npm run check:proof` should confirm. */
export const resumeProofs: { id: string; proof: Proof }[] = [
  ...Object.entries(facts).map(([id, fact]) => ({ id, proof: fact.proof })),
  ...[...experience, ...reasons].map((fact) => ({ id: fact.value, proof: fact.proof })),
  { id: "WhiteGold before", proof: { url: facts.hours.proof.url, quote: "approx 185+ hours per month" } },
  { id: "WhiteGold after", proof: { url: facts.hours.proof.url, quote: "down to approx 85 hours" } },
  { id: "tools", proof: tools.proof },
  { id: "certificates", proof: certificates.proof },
];
