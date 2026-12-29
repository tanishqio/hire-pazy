import { describe, expect, it } from "vitest";
import { sampleLeads, resumeForLead } from "@/lib/leads";
import { firstMessage, ownWords, plainRole } from "@/lib/message";
import { resumeFromText } from "@/lib/resume";
import { sieve } from "@/lib/sieve";

describe("the first message", () => {
  it("uses only words that are in the post", () => {
    for (const lead of sampleLeads()) {
      const resume = resumeForLead(lead);
      const words = ownWords(resume);
      expect(words.length, lead.id).toBeGreaterThan(0);
      for (const line of words) expect(resume.match.duties.some((duty) => duty.text.includes(line.replace(/\.\.\.$/, "")))).toBe(true);
    }
  });

  it("names the company and says what stays with the new hire", () => {
    const resume = resumeFromText("Responsibilities:\nProcess vendor payments\nMatch invoices with purchase orders\nProcess monthly payroll\nEnter vendor bills in Tally", { title: "Accounts Executive", company: "Example Foods" })!;
    const { body, subject } = firstMessage(resume);
    expect(subject).toBe("Your Accounts Executive post");
    expect(body).toContain("Example Foods is hiring");
    expect(body).toContain('- "Match invoices with purchase orders"');
    expect(body).toContain("The last one stays with your new hire.");
    expect(body).toContain("Tally");
  });

  it("never says that the company should not hire, or that Pazy is cheaper", () => {
    for (const lead of sampleLeads()) expect(firstMessage(resumeForLead(lead)).body).not.toMatch(/cheap|instead of hiring|do not hire|don't hire|replace|—/i);
  });

  it("cleans noisy job titles", () => {
    expect(plainRole("URGENT HIRING | Junior Accountant - Mumbai | Immediate Joining")).toBe("Junior Accountant - Mumbai");
    expect(plainRole("Accounts Payable Executive (Warangal)")).toBe("Accounts Payable Executive");
    expect(plainRole("Hiring Accounts Payable")).toBe("Hiring Accounts Payable");
  });
});

describe("the sieve", () => {
  it("loses no post: what is left plus what was dropped is what was read", () => {
    const lines = sieve({ read: 100, dropped: { closed: 5, "not in India": 10, "different kind of role": 20, "Pazy covers too little of it": 40 } });
    expect(lines[0]).toEqual({ label: "Closed, or not in India", dropped: 15, left: 85 });
    expect(lines.at(-1)?.left).toBe(25);
  });
});
