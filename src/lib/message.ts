import type { Resume } from "./resume";

export interface Message {
  subject: string;
  body: string;
}

/** "URGENT HIRING | Junior Accountant - Mumbai | Immediate Joining" is a Junior Accountant. */
export function plainRole(title: string) {
  const parts = title.split(/\s*[|]\s*/).filter((part) => part && !/\b(urgent|hiring|immediate|walk[- ]?in)\b/i.test(part));
  return (parts[0] ?? title).replace(/\s*\(.*?\)\s*/g, " ").trim();
}

const MOST = 95;

/** Their words, without a label in front, cut at a natural stop when the line is long. */
function quote(text: string): string {
  const line = text.replace(/^[^:]{3,40}:\s+/, "").replace(/[\s.;,:]+$/, "");
  if (line.length <= MOST) return line;
  const start = line.slice(0, MOST);
  const stop = Math.max(start.lastIndexOf(", "), start.lastIndexOf("; "), start.lastIndexOf(" and "), start.lastIndexOf(" ("));
  return stop >= 25 ? start.slice(0, stop) : `${start.slice(0, start.lastIndexOf(" "))}...`;
}

/** Two duties in the company's own words, about different kinds of work when there are enough. */
export function ownWords({ match }: Resume, most = 2): string[] {
  const usable = match.duties
    .filter((duty) => duty.verdict === "yes")
    .map((duty) => ({ words: quote(duty.text), skill: duty.skills[0]?.id }))
    .filter(({ words }) => words.length >= 18 && !/[—"“”]/.test(words))
    .sort((a, b) => Math.abs(a.words.length - 55) - Math.abs(b.words.length - 55));
  const different = usable.filter((item, index) => usable.findIndex((other) => other.skill === item.skill) === index);
  return [...new Set([...different, ...usable].map((item) => item.words))].slice(0, most);
}

const count = (value: number, one: string, many: string) => (value === 1 ? one : many.replace("#", String(value)));

/**
 * The first message to go with the resume. A person reads it, changes it and sends it.
 * It never says that the company should not hire, because Pazy's own customers still do.
 */
export function firstMessage(resume: Resume): Message {
  const { post, match, tools } = resume;
  const { yes, partly, no } = match.counts;
  const role = plainRole(post.title);
  const company = post.company ?? "your company";
  const words = ownWords(resume);
  const tool = tools.find((item) => item.listed)?.name;

  const asks = words.length > 0 ? [`Your post asks for work that Pazy does every day:\n${words.map((line) => `- "${line}"`).join("\n")}`] : [];
  const parts = [yes > 0 && `do ${yes} from start to end`, partly > 0 && `help with ${partly}`].filter(Boolean).join(" and ");
  const rest = no > 0 ? ` ${count(no, "The last one stays", "The other # stay")} with your new hire.` : "";
  const software = tool ? ` It also connects to ${tool}, which your post names.` : "";

  return {
    subject: `Your ${role} post`,
    body: [
      "Hi,",
      `I saw that ${company} is hiring for: ${role}.`,
      ...asks,
      `I checked all ${match.duties.length} duties in your post. Pazy can ${parts}.${rest}${software}`,
      "I wrote the answers like a resume, with proof for each Yes. Can I send it to you?",
    ].join("\n\n"),
  };
}
