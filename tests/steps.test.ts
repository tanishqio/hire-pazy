import { describe, expect, it } from "vitest";
import { matchDuty } from "@/lib/matcher";
import { pazy } from "@/lib/pazy";
import { steps, stepsAsked } from "@/lib/steps";

const asked = (...lines: string[]) => [...stepsAsked(lines.map((line) => matchDuty(line, pazy)))];

describe("the path of one bill", () => {
  it("uses only skills that are on the skill sheet", () => {
    const known = new Set(pazy.skills.map((skill) => skill.id));
    for (const step of steps) expect(step.skills.filter((id) => !known.has(id))).toEqual([]);
  });

  it("lights only the steps a post asks for", () => {
    expect(asked("Run vendor payments by NEFT and RTGS")).toEqual(["pay"]);
    expect(asked("Process monthly payroll for staff")).toEqual([]);
  });

  it("lights every step when the post asks for the full cycle", () => {
    expect(stepsAsked([{ verdict: "yes", skills: pazy.skills.filter((skill) => skill.id === "run-ap") }]).size).toBe(steps.length);
  });
});
