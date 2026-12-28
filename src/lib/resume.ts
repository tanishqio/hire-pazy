import { applicant } from "./applicant";
import { matchPost } from "./matcher";
import { pazy } from "./pazy";
import { PAZY_TOOLS, readPost } from "./reader";
import type { Match, Post } from "./types";

/** Pazy must score below LOW, and Tanishq at least HIGH, before the page suggests him. */
const LOW = 25;
const HIGH = 40;
/** With fewer duties than this, the score says little. */
export const FEW_DUTIES = 4;

export interface Resume {
  post: Post;
  match: Match;
  /** Tools named in the post, and if Pazy lists a connection to them. */
  tools: { name: string; listed: boolean }[];
  /** "pazy": a normal resume. "tanishq": the job is not for Pazy, but fits him. "nobody": fits neither. */
  best: "pazy" | "tanishq" | "nobody";
  /** Tanishq's own match, only when he is the better fit. */
  other?: Match;
  readBy: "rules" | "ai";
}

export function resumeFor(post: Post, readBy: Resume["readBy"] = "rules"): Resume {
  const match = matchPost(post.duties, pazy);
  const tools = post.tools.map((name) => ({ name, listed: PAZY_TOOLS.includes(name) }));
  if (match.score >= LOW) return { post, match, tools, best: "pazy", readBy };
  const other = matchPost(post.duties, applicant);
  return other.score >= HIGH
    ? { post, match, tools, best: "tanishq", other, readBy }
    : { post, match, tools, best: "nobody", readBy };
}

/** Paste in, resume out. Returns null when the text has no job duties in it. */
export function resumeFromText(text: string, hints: { title?: string; company?: string } = {}): Resume | null {
  const post = readPost(text, hints);
  return post.duties.length > 0 ? resumeFor(post) : null;
}
