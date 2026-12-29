import { describe, expect, it } from "vitest";
import { type Job, pickLeads, toLead, whyDrop } from "@/lib/finder";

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
    ["agency or outsourcing firm", { company: "Mehta & Co" }],
    ["sells the same kind of software", { company: "Razorpay" }],
    ["different kind of role", { title: "Java Developer" }],
    ["different kind of role", { title: "Accounts Executive, Receivables and Collections" }],
    ["does this work for other companies", { description: `${job().description}\nWork the US shift for our client` }],
    ["too few duties in the post", { description: "Process vendor invoices with GST" }],
    ["Pazy covers too little of it", { description: "Responsibilities:\nProcess monthly payroll\nPass journal entries in Tally\nFile income tax returns\nPrepare bank reconciliation" }],
  ])("drops: %s", (why, changes) => expect(whyDrop(job(changes))).toBe(why));

  it("keeps only the newest job of a company, whatever way its name is written", () => {
    const { leads, good } = pickLeads(
      [job(), job({ company: "EXAMPLE FOODS", public_slug: "newer-xyz789", posted_at: "2026-12-25T10:00:00Z" })],
      new Set(),
    );
    expect(leads.map((lead) => lead.posted)).toEqual(["2026-12-25"]);
    expect(good).toBe(1);
  });

  it("does not add a company that is already saved, but still counts it as good", () => expect(pickLeads([job()], new Set(["example-foods"]))).toMatchObject({ leads: [], good: 1 }));

  it("counts the posts each rule dropped", () => {
    const jobs = [job(), job({ closed_at: "2026-12-21T00:00:00Z" }), job({ closed_at: "2026-12-22T00:00:00Z" }), job({ company: "Genpact" })];
    expect(pickLeads(jobs, new Set()).dropped).toEqual({ closed: 2, "agency or outsourcing firm": 1 });
  });

  it("asks more of a general accounts job than of a payables job", () => {
    // 3 of 7 duties: enough for a payables title, too little for a general one.
    const description = "Responsibilities:\nVerify vendor invoices with purchase orders\nProcess vendor payments\nReconcile vendor statements\nProcess monthly payroll\nPass journal entries in Tally\nPrepare bank reconciliation\nFile income tax returns";
    expect(whyDrop(job({ description }))).toBeNull();
    expect(whyDrop(job({ description, title: "Accountant" }))).toBe("Pazy covers too little of it");
  });

  it("removes emails and phone numbers from the post", () => {
    const { post } = toLead(job({ description: "Mail asha@example.com or call +91 98765 43210. GSTR-2B for 100000 bills." }));
    expect(post).toBe("Mail (email removed) or call (phone removed). GSTR-2B for 100000 bills.");
  });
});
