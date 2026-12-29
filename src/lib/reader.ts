import type { Post } from "./types";

/** Longest post the app accepts. A normal job post is under 6,000 characters. */
export const MAX_POST = 15_000;

/** Used when the post does not say the job title. */
export const NO_TITLE = "Vendor bills role";

const DUTY_HEADING =
  /\b(responsibilit\w*|dut(y|ies)|what you('|’)?ll (do|be doing|own)|what you will do|scope of work|job description|role overview|about the role|day[- ]to[- ]day|key deliverables)\b/i;
const OTHER_HEADING =
  /\b(requirements?|qualifications?|skills?|eligib\w*|(candidate|desired|ideal) (profile|candidate)|who you are|you have|what (else )?(you|we) (need|look|offer|care)\w*|about (us|the company|the team|our)|benefits?|perks|compensation|salary|remuneration|kpis?|key performance|education|experience|how to apply|to apply|location|is not\b|good proof|similar jobs|nice to have|preferred|why (join|us)|competenc\w*|interested candidates|equal opportunit\w*)\b/i;

/** Lines about the person or the job's terms, not about the work. */
const NOT_WORK =
  /\b(\d+ ?(-|–|to|\+)? ?\d* ?\+? ?(years?|yrs?)\b|b\.? ?com|m\.? ?com|mba|graduat\w*|degree|bachelor\w*|chartered accountant|ca inter|qualification|fresher|proficien\w*|knowledge of|understanding of|familiar\w*|hands[- ]on|exposure to|ability to|abilities|communication skills|attention to detail|detail[- ]oriented|self[- ]motivated|vlookup|ms[- ]?office|ms[- ]?excel|notice period|immediate joiner|salary|ctc|lpa|per (month|annum)|job type|employment type|full[- ]?time|work location|in[- ]person|walk[- ]in|share (your|their|updated)|resume|cv|apply now|reporting to|department ?:|we are (hiring|looking)|is looking for|has an opening|preferred|mandatory|must have|will be an advantage|added advantage)\b/i;

const WORK_VERB =
  /\b(accoun|assist|adjust|analy[sz]|appl|build|calculat|carr|check|collect|complet|comput|conduct|coordinat|co-ordinat|creat|deduct|develop|drive|ensur|enter|execut|file|filing|follow|generat|get|handl|identif|implement|lead|liais|maintain|mak|manag|match|monitor|oversee|own|obtain|participat|pass|pay|perform|post|prepar|process|provid|rais|reconcil|record|reduc|releas|repl(y|ies)|resolv|respond|review|run|schedul|send|ship|submit|supervis|support|talk|track|updat|verif|work|write)\w*\b/i;

export const TOOLS: [string, RegExp][] = [
  ["Tally", /\btally\b/i],
  ["Zoho Books", /\bzoho\b/i],
  ["SAP Business One", /\bSAP ?(B1|business one)\b/i],
  ["SAP", /\bSAP\b(?! ?(B1|business one))/i],
  ["Oracle NetSuite", /\bnetsuite\b/i],
  ["Oracle", /\boracle\b(?! netsuite)/i],
  ["Microsoft Dynamics", /\b(dynamics|business central|navision)\b/i],
  ["Odoo", /\bodoo\b/i],
  ["QuickBooks", /\bquick ?books\b/i],
  ["Busy", /\bBUSY\b/],
];

/** Accounting tools Pazy lists on its integrations page. Plain "SAP" is not there, only SAP Business One. */
export const PAZY_TOOLS = ["Tally", "Zoho Books", "SAP Business One", "Oracle NetSuite", "Oracle", "Microsoft Dynamics", "Odoo"];

const CITIES =
  /\b(Mumbai|Navi Mumbai|Thane|Delhi|New Delhi|Gurugram|Gurgaon|Noida|Bengaluru|Bangalore|Hyderabad|Chennai|Pune|Kolkata|Ahmedabad|Jaipur|Kochi|Coimbatore|Indore|Vadodara|Surat|Lucknow|Chandigarh|Nagpur|Madurai|Jalgaon)\b/i;

const BULLET = /^[\s•●▪◦‣·*\-–—>✔✅➢❖o]*(?:\(?\d{1,2}[.)]\s+)?/;

function toLines(text: string): string[] {
  return text
    .replace(/\r/g, "")
    .replace(/[\u00a0\ufffd]/g, " ")
    .replace(/\*\*/g, "")
    // Posts copied from some sites lose their line breaks but keep the bullets.
    .replace(/\s[•●▪➢❖]\s*/g, "\n")
    .replace(/(?<=[.:;]) +[-–] +(?=[A-Z])/g, "\n")
    // "Job Description: Manage payments." keeps its first duty.
    .replace(/^\s*((key |job |main |roles? (and|&) )?(responsibilities|duties|description|job description))\s*:\s+(?=\S)/gim, "$1:\n")
    .split("\n")
    // One bullet is one duty. Only a long paragraph is cut into sentences.
    .flatMap((line) => (line.length > 200 ? line.split(/(?<=[a-z)]\.)\s+(?=[A-Z])/) : [line]))
    .map((line) => line.replace(BULLET, "").replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

/** Sentences that praise the role instead of listing work. */
const INTRO = /\b((this|the) (role|position|job|incumbent)|(ideal|successful) candidate|(plays?|playing) an? (\w+ )?role|you will be (responsible|part)|sits at the heart|behind every|end to end, )\b|\b(is|be) responsible for\b/i;

const ROLE =
  /\b((senior|junior|assistant|associate|deputy|lead|sr\.?|jr\.?) )?((accounts?|finance|purchase|billing|commercial|payables?|AP|accounting|product|back office)( (payable|builder|& finance|and finance))?) (executive|assistant|officer|associate|analyst|manager|specialist|intern|coordinator|clerk|lead)\b|\b(senior |junior |assistant )?accountant\b/i;

const isHeading = (line: string) => line.length <= 70 && line.split(" ").length <= 9 && !/[a-z]\.$/.test(line);

/** Read a job post with plain rules: no AI, no cost, same answer every time. */
export function readPost(text: string, hints: { title?: string; company?: string } = {}): Post {
  const lines = toLines(text.slice(0, MAX_POST));
  const hasDutySection = lines.some((line) => isHeading(line) && DUTY_HEADING.test(line) && !OTHER_HEADING.test(line));

  const duties: string[] = [];
  let inDuties = !hasDutySection;
  for (const raw of lines) {
    // Some posts mark headings with a star: "Vendor Reconciliation*"
    if (/\*$/.test(raw) && isHeading(raw) && !DUTY_HEADING.test(raw) && !OTHER_HEADING.test(raw)) continue;
    const line = raw.replace(/\*/g, "").trim();
    if (isHeading(line)) {
      if (DUTY_HEADING.test(line)) {
        inDuties = true;
        continue;
      }
      // "Location: Pune" is a fact about the job, not the start of a new section.
      if (/^[^:]{2,40}:\s*\S/.test(line) && OTHER_HEADING.test(line)) continue;
      if (OTHER_HEADING.test(line) && (!WORK_VERB.test(line) || line.endsWith(":"))) {
        inDuties = false;
        continue;
      }
    }
    if (!inDuties) continue;
    const words = line.split(" ").length;
    if (words < 3 || NOT_WORK.test(line) || INTRO.test(line) || !WORK_VERB.test(line)) continue;
    if (isHeading(line) && line.endsWith(":")) continue;
    if (!duties.some((seen) => seen.toLowerCase() === line.toLowerCase())) duties.push(line);
  }

  const first = lines[0] ?? "";
  // A whole copied page starts with menus, so the job title can be further down.
  const role = lines.slice(0, 6).join(" \n").match(ROLE)?.[0] ?? lines.find((line) => line.length <= 60 && ROLE.test(line));
  const named = lines.find((line) => /^(job title|role|position|designation)\s*:/i.test(line))?.split(":")[1]?.trim();
  const headline = first.replace(/\s*\b(job (title|description)|(key )?responsibilities)\b.*$/i, "").replace(/^hiring\s*:\s*/i, "");
  return {
    title: hints.title?.trim() || (headline.length <= 60 && ROLE.test(headline) ? headline : named || role) || NO_TITLE,
    company: hints.company?.trim() || lines.find((line) => /^company( name)?\s*:/i.test(line))?.split(":")[1]?.trim(),
    city: text.match(CITIES)?.[0],
    tools: TOOLS.filter(([, pattern]) => pattern.test(text)).map(([name]) => name),
    duties: duties.slice(0, 30),
  };
}
