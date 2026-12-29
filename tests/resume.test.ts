import { describe, expect, it } from "vitest";
import { POST } from "@/app/api/resume/route";
import { EXAMPLE_POST, INTERN_POST } from "@/lib/intern-post";
import { MAX_POST, readPost } from "@/lib/reader";
import { resumeFromText } from "@/lib/resume";

describe("reading a post", () => {
  it("finds the title, company, city, tools and duties", () => {
    const post = readPost(EXAMPLE_POST);
    expect(post).toMatchObject({ title: "Accounts Payable Executive", company: "Example Foods (made up)", city: "Pune", tools: ["Tally"] });
    expect(post.duties).toHaveLength(12);
    expect(post.duties.join(" ")).not.toMatch(/B\.Com|Good knowledge/);
  });

  it("splits bullets that lost their line breaks", () => {
    const post = readPost("Accounts Executive Responsibilities: • Process vendor invoices • Prepare vendor payments • Reconcile vendor statements");
    expect(post.duties).toHaveLength(3);
  });

  it("skips starred headings", () => {
    expect(readPost("Responsibilities\n*Vendor Payment Management*\nInvoice Checks:* Verify vendor invoices\nProcess vendor payments").duties).toEqual([
      "Invoice Checks: Verify vendor invoices",
      "Process vendor payments",
    ]);
  });

  it("survives very long and odd text", () => {
    expect(readPost("a".repeat(MAX_POST * 2)).duties).toEqual([]);
    expect(readPost("<script>alert(1)</script>").duties).toEqual([]);
  });
});

describe("choosing the best match", () => {
  it("writes Pazy's resume for a vendor bill job", () => expect(resumeFromText(EXAMPLE_POST)?.best).toBe("pazy"));

  it("suggests Tanishq for Pazy's own intern post", () => {
    const resume = resumeFromText(INTERN_POST);
    expect(resume?.best).toBe("tanishq");
    expect(resume?.match.counts.yes).toBe(0);
    expect(resume?.other?.counts).toEqual({ yes: 5, partly: 0, no: 0 });
  });

  it("gives the same answer when the whole page is pasted", () => {
    const page = `Home\nProfile\nJobs\nMessages\nPazy\nActively Hiring\nIntegrated Business Payments Platform\n${INTERN_POST}`
      .replace("to go from idea to working code and open your own PRs.", "to go from idea to working code and open your own PRs. Engineers review your work; they don't build it for you.")
      .replace("how you'll know it worked.", "how you'll know it worked. Judgment matters more than long specs.");
    const resume = resumeFromText(`${page}\nWhat this role is not\nA project manager or scrum master role.\nWhat else you need\nComfort with data.`);
    expect(resume?.post.title).toBe("Product Builder Intern at Pazy");
    expect(resume?.match.counts).toEqual({ yes: 0, partly: 0, no: 5 });
    expect(resume?.other?.counts).toEqual({ yes: 5, partly: 0, no: 0 });
  });

  it("suggests nobody for a job that fits neither", () => {
    expect(resumeFromText("Responsibilities:\nDrive the delivery van every morning\nCheck tyres and fuel before each trip")?.best).toBe("nobody");
  });
});

describe("the resume API", () => {
  const call = (body: unknown) => POST(new Request("http://test/api/resume", { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body) }));

  it("returns a resume", async () => {
    const reply = await call({ text: EXAMPLE_POST });
    expect(reply.status).toBe(200);
    expect((await reply.json()).readBy).toBe("rules");
  });

  it.each([["broken JSON", "{"], ["short text", { text: "hi" }], ["long text", { text: "a".repeat(MAX_POST + 1) }], ["no text", {}]])(
    "refuses %s",
    async (_, body) => expect((await call(body)).status).toBe(400),
  );

  it("says when there are no duties", async () => {
    expect((await call({ text: "We are a friendly company with a nice office and free coffee for all." })).status).toBe(422);
  });
});
