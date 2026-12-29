/**
 * Opens every proof link and checks that the quoted words are still on the page.
 * Run `npm run check:proof` before showing the site to anyone.
 */
import { applicant } from "../src/lib/applicant";
import { pazy } from "../src/lib/pazy";
import { resumeProofs } from "../src/lib/pazy-facts";

const squash = (text: string) =>
  text
    .replace(/&(amp|#38);/g, "&")
    .replace(/&(nbsp|#160);/g, " ")
    .replace(/&#x?\w+;|&\w+;/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");

const pages = new Map<string, Promise<string>>();
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
let queue: Promise<unknown> = Promise.resolve();

/** One request at a time, half a second apart. */
function read(url: string): Promise<string> {
  if (!pages.has(url)) {
    const page = queue.then(async () => {
      await wait(500);
      const reply = await fetch(url, { headers: { "User-Agent": "hire-pazy proof check" }, signal: AbortSignal.timeout(20_000) });
      if (!reply.ok) throw new Error(`HTTP ${reply.status}`);
      return squash((await reply.text()).replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " "));
    });
    queue = page.catch(() => undefined);
    pages.set(url, page);
  }
  return pages.get(url)!;
}

let bad = 0;
let good = 0;
const proofs = [
  ...[pazy, applicant].flatMap((candidate) => candidate.skills.map((skill) => ({ id: `${candidate.name} / ${skill.id}`, proof: skill.proof }))),
  ...resumeProofs.map(({ id, proof }) => ({ id: `Resume / ${id}`, proof })),
];
for (const { id, proof } of proofs) {
  if (!proof) continue;
  if (proof.scan) {
    console.log(`BY EYE   ${id}: "${proof.quote}" on ${proof.url}`);
    continue;
  }
  try {
    if ((await read(proof.url)).includes(squash(proof.quote))) good += 1;
    else {
      bad += 1;
      console.log(`MISSING  ${id}: "${proof.quote}" on ${proof.url}`);
    }
  } catch (error) {
    bad += 1;
    console.log(`NO PAGE  ${id}: ${proof.url} (${error instanceof Error ? error.message : error})`);
  }
}
console.log(`${good} quotes found, ${bad} to fix.`);
process.exitCode = bad > 0 ? 1 : 0;
