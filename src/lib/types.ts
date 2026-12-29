/** How much of one duty a candidate can take over. */
export type Verdict = "yes" | "partly" | "no";

export type Area =
  | "bills"
  | "payments"
  | "vendors"
  | "tax"
  | "claims"
  | "reports"
  | "books"
  | "people"
  | "product";

export interface Proof {
  url: string;
  /** Exact words on that page. `npm run check:proof` confirms they are still there. */
  quote: string;
  /** The page is a scanned letter, so a program cannot read the words. Check it by eye. */
  scan?: boolean;
}

/** Something a candidate can do. A "yes" needs a proof link, or a person who can be asked about it. */
export interface Skill {
  id: string;
  area: Area;
  name: string;
  /** One line in the first person, used on the resume. */
  says: string;
  level: "yes" | "partly";
  /** A small helping skill. It does not count when the rest of the duty belongs to a person. */
  minor?: boolean;
  /** Fits many duties, so a more exact skill is shown before it. */
  broad?: boolean;
  /** A general skill. It drops out when a full skill from one of these areas covers the duty. */
  yieldsTo?: Area[];
  proof?: Proof;
  /** Only for a person: no public link, but you can ask them. Software always needs a link. */
  askMe?: boolean;
  match: RegExp[];
}

/** Work that stays with a person, because it is not on the candidate's public pages. */
export interface Gap {
  id: string;
  area: Area;
  name: string;
  match: RegExp[];
}

export interface Candidate {
  name: string;
  skills: Skill[];
  gaps: Gap[];
  /** Phrases that look like a skill but mean something else. Removed before matching skills. */
  ignore?: RegExp[];
}

export interface Post {
  title: string;
  company?: string;
  city?: string;
  tools: string[];
  duties: string[];
}

export interface Duty {
  text: string;
  verdict: Verdict;
  skills: { id: string; name: string; says: string; proof?: Proof }[];
  gaps: { id: string; name: string }[];
}

export interface Match {
  duties: Duty[];
  counts: Record<Verdict, number>;
  /** 0 to 100. A yes is 1 point, a partly is half a point. */
  score: number;
}
