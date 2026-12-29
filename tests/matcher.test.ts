import { describe, expect, it } from "vitest";
import { applicant } from "@/lib/applicant";
import { matchDuty, matchPost } from "@/lib/matcher";
import { pazy } from "@/lib/pazy";
import type { Candidate } from "@/lib/types";

const verdict = (text: string) => matchDuty(text, pazy).verdict;

describe("matching Pazy with a duty", () => {
  it.each([
    "Verify vendor invoices against purchase orders and GRN",
    "Process vendor payments through NEFT and RTGS",
    "Reconcile supplier statements every month",
    "Check employee reimbursement claims",
    "Match purchase invoices with GSTR-2B",
  ])("says yes: %s", (text) => expect(verdict(text)).toBe("yes"));

  it.each(["Process supplier payments through NEFT and cheque", "Handle accounts payable and receivable", "Reply to vendor queries"])(
    "says partly: %s",
    (text) => expect(verdict(text)).toBe("partly"),
  );

  it.each([
    "Prepare bank reconciliation statements",
    "Issue sales invoices to customers",
    "Prepare invoices and send them",
    "Process monthly payroll",
    "Pass journal vouchers",
    "File GST and TDS returns",
    "Clean the office kitchen",
  ])("says no: %s", (text) => expect(verdict(text)).toBe("no"));

  it("never says yes without a proof link", () => {
    const noProof: Candidate = {
      ...pazy,
      skills: pazy.skills.map((skill) => ({ ...skill, proof: undefined })),
    };
    expect(matchDuty("Verify vendor invoices against purchase orders", noProof).verdict).toBe("partly");
  });

  it("counts yes as 1 and partly as half", () => {
    const match = matchPost(["Check employee reimbursement claims", "Reply to vendor queries", "Process monthly payroll", "Pass journal vouchers"], pazy);
    expect(match.counts).toEqual({ yes: 1, partly: 1, no: 2 });
    expect(match.score).toBe(38);
  });

  it("does not divide by zero", () => expect(matchPost([], pazy).score).toBe(0));
});

describe("skill sheets", () => {
  it("never lets Pazy say \"ask me\"", () => expect(pazy.skills.filter((skill) => skill.askMe)).toEqual([]));

  it.each([pazy, applicant])("$name: every other yes has a link and a quote", (candidate) => {
    for (const skill of candidate.skills.filter((item) => item.level === "yes" && !item.askMe)) {
      expect(skill.proof?.url, skill.id).toMatch(/^https:\/\//);
      expect(skill.proof?.quote.length, skill.id).toBeGreaterThan(5);
    }
  });

  it("uses each id once", () => {
    const ids = [...pazy.skills, ...pazy.gaps].map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
