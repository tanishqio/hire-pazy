/**
 * Opens every proof link and checks that the quoted words are still on the page.
 * Run `npm run check:proof` before showing the site to anyone.
 */
import { applicant } from "../src/lib/applicant";
import { pazy } from "../src/lib/pazy";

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
for (const candidate of [pazy, applicant]) {
  for (const skill of candidate.skills) {
    if (!skill.proof) continue;
    try {
      const found = (await read(skill.proof.url)).includes(squash(skill.proof.quote));
      if (found) good += 1;
      else {
        bad += 1;
        console.log(`MISSING  ${candidate.name} / ${skill.id}: "${skill.proof.quote}" on ${skill.proof.url}`);
      }
    } catch (error) {
      bad += 1;
      console.log(`NO PAGE  ${candidate.name} / ${skill.id}: ${skill.proof.url} (${error instanceof Error ? error.message : error})`);
    }
  }
}
console.log(`${good} quotes found, ${bad} to fix.`);
process.exitCode = bad > 0 ? 1 : 0;
