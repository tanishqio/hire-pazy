/**
 * How often does the matcher agree with a careful human-style reading?
 * `npm run score` compares it with data/marked-duties.json.
 * "seen" lines were used while writing the rules. "blind" lines were marked first and scored once after.
 */
import { readFileSync } from "node:fs";
import { matchDuty } from "../src/lib/matcher";
import { pazy } from "../src/lib/pazy";
import type { Verdict } from "../src/lib/types";

const marked: { set: "seen" | "blind"; verdict: Verdict; text: string }[] = JSON.parse(readFileSync("data/marked-duties.json", "utf8"));
const show = process.argv.includes("--misses");

for (const set of ["seen", "blind"] as const) {
  const lines = marked.filter((line) => line.set === set);
  let right = 0;
  let tooKind = 0;
  for (const line of lines) {
    const duty = matchDuty(line.text, pazy);
    if (duty.verdict === line.verdict) right += 1;
    // The mistake that matters most: saying "yes" when Pazy cannot fully do it.
    else if (duty.verdict === "yes") tooKind += 1;
    if (show && duty.verdict !== line.verdict)
      console.log(`${set} | marked ${line.verdict}, got ${duty.verdict} | ${line.text.slice(0, 120)} | ${[...duty.skills, ...duty.gaps].map((x) => x.id)}`);
  }
  console.log(`${set}: ${right} of ${lines.length} right (${Math.round((right / lines.length) * 100)}%), ${tooKind} wrongly marked "yes"`);
}
