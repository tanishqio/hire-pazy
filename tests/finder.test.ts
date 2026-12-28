import { describe, expect, it } from "vitest";
import { type Job, pickLeads, whyDrop } from "@/lib/finder";

const job = (changes: Partial<Job> = {}): Job => ({
  public_slug: "accounts-payable-example-foods-abc123",
  title: "Accounts Payable Executive",
  company: "Example Foods Pvt. Ltd.",
  location: "Pune, Maharashtra, India",
  description: "Responsibilities:\nVerify vendor invoices with purchase orders\nProcess vendor payments\nReconcile vendor statements\nPrepare payables ageing reports\nWork out TDS on vendor bills",
  posted_at: "2026-12-20T10:00:00Z",
  closed_at: null,
  ...changes,
});

describe("cleaning found jobs", () => {
  it("keeps a real company hiring in India", () => expect(whyDrop(job())).toBeNull());

  it.each([
    ["closed", { closed_at: "2026-12-21T00:00:00Z" }],
    ["not in India", { location: "Manila, Philippines" }],
    ["agency or outsourcing firm", { company: "Bright Recruitment" }],
    ["already a Pazy customer", { company: "Inc42" }],
    ["agency or outsourcing firm", { company: "Genpact" }],
    ["no sign of Indian bills (GST, TDS, Tally)", { description: "Responsibilities:\nVerify vendor invoices\nProcess vendor payments\nReconcile vendor statements\nPrepare ageing reports" }],
    ["different kind of role", { title: "Java Developer" }],
    ["does this work for other companies", { description: `${job().description}\nWork the US shift for our client` }],
    ["too few duties in the post", { description: "Process vendor invoices with GST" }],
    ["Pazy covers too little of it", { description: "Responsibilities:\nProcess monthly payroll\nPass journal entries in Tally\nFile income tax returns\nPrepare bank reconciliation" }],
  ])("drops: %s", (why, changes) => expect(whyDrop(job(changes))).toBe(why));

  it("keeps only the newest job of a company, whatever way its name is written", () => {
    const { leads, dropped } = pickLeads(
      [job(), job({ company: "EXAMPLE FOODS", public_slug: "newer-xyz789", posted_at: "2026-12-25T10:00:00Z" })],
      new Set(),
    );
    expect(leads.map((lead) => lead.posted)).toEqual(["2026-12-25"]);
    expect(dropped[0]?.why).toBe("company already in the list");
  });

  it("does not add a company that is already saved", () => expect(pickLeads([job()], new Set(["example-foods"])).leads).toEqual([]));
});
