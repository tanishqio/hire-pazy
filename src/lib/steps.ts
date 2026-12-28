import { pazy } from "./pazy";
import type { Duty, Proof } from "./types";

export interface Step {
  id: string;
  name: string;
  says: string;
  /** Who decides at this step. */
  who: "pazy" | "you";
  /** The skills that belong to this step. The first one gives the proof. */
  skills: string[];
  proof: Proof;
}

const proofOf = (id: string): Proof => {
  const proof = pazy.skills.find((skill) => skill.id === id)?.proof;
  if (!proof) throw new Error(`No proof for ${id}`);
  return proof;
};

const step = (id: string, name: string, says: string, skills: string[], who: Step["who"] = "pazy"): Step => ({ id, name, says, who, skills, proof: proofOf(skills[0]!) });

/** The path of one bill, from the inbox to the payment. */
export const steps: Step[] = [
  step("collect", "Collect", "Email and WhatsApp", ["collect-bills", "bill-papers"]),
  step("read", "Read", "Ledger, GST and TDS", ["enter-bills", "tds-on-bills", "gst-tds-help"]),
  step("check", "Check", "Errors and duplicates", ["check-bills", "duplicates", "flag-mismatch", "gst-credit"]),
  step("match", "Match", "Order and delivery", ["match-po", "vendor-reconciliation"]),
  step("approve", "Approve", "Your person says yes", ["approvals", "controls"], "you"),
  step("post", "Post", "Into your software", ["sync-books"]),
  step("pay", "Pay", "From your own bank", ["pay-vendors", "advances", "msme"]),
];

/** The steps a job post asks for. "Run the payables cycle" means all of them. */
export function stepsAsked(duties: Pick<Duty, "skills" | "verdict">[]): Set<string> {
  const skills = new Set(duties.filter((duty) => duty.verdict !== "no").flatMap((duty) => duty.skills.map((skill) => skill.id)));
  return new Set(steps.filter((item) => skills.has("run-ap") || item.skills.some((id) => skills.has(id))).map((item) => item.id));
}
